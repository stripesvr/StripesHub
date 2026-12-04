// View counting that is hard to fake.
//
// A view only counts when all of this holds:
//  1. The visitor loaded the real profile page, which hands out a signed ticket tied to their
//     network and browser. Calling the count endpoint directly does nothing.
//  2. The ticket is between 4 seconds and 30 minutes old (the page must stay open a moment).
//  3. The request is not from a datacenter / hosting / VPN network (where viewbots run).
//  4. Cloudflare Turnstile passes, when it is configured (blocks headless browsers).
//  5. It is the first view from that network for that profile today.
//  6. That network has not already been counted on 40 profiles today.
//  7. It is not the owner looking at their own page.

import { hmac, safeEqual, sha256, networkOf, clientIp, day, month, now, allow } from "./util.js";

const HOSTING = new RegExp(
  [
    "amazon", "aws", "google cloud", "google llc", "microsoft", "azure", "digitalocean", "ovh", "hetzner",
    "linode", "akamai", "vultr", "choopa", "oracle", "contabo", "leaseweb", "m247", "datacamp", "cdn77",
    "scaleway", "alibaba", "tencent", "hostinger", "ionos", "colocrossing", "psychz", "quadranet", "zenlayer",
    "cloudflare", "fastly", "kamatera", "hostwinds", "frantech", "g-core", "gcore", "equinix", "hivelocity",
    "clouvider", "worldstream", "serverion", "nforce", "ipxo", "stark industries", "aeza", "pq hosting",
    "datapacket", "hosting", "server", "vps", "cloud", "data center", "datacenter", "proxy", "vpn",
  ].join("|"),
  "i"
);

function visitorParts(req) {
  const net = networkOf(clientIp(req));
  const ua = (req.headers.get("user-agent") || "").slice(0, 200);
  return { net, ua };
}

export async function viewTicket(req, env, profileId) {
  const { net, ua } = visitorParts(req);
  const t = now();
  const sig = await hmac(env.VIEW_SECRET, `${profileId}|${t}|${net}|${ua}`);
  return `${profileId}.${t}.${sig}`;
}

export function looksLikeHosting(req) {
  const org = req.cf?.asOrganization;
  return typeof org === "string" && HOSTING.test(org);
}

async function turnstileOk(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true; // not configured yet
  if (!token || token.length > 2048) return false;
  const body = new FormData();
  body.append("secret", env.TURNSTILE_SECRET);
  body.append("response", token);
  body.append("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  return data.success === true;
}

export async function countView(req, env, viewer, payload) {
  const parts = String(payload?.ticket || "").split(".");
  if (parts.length !== 3) return { counted: false, reason: "ticket" };
  const [pid, ts, sig] = parts;
  const profileId = Number(pid);
  const issued = Number(ts);
  const { net, ua } = visitorParts(req);

  const expected = await hmac(env.VIEW_SECRET, `${profileId}|${issued}|${net}|${ua}`);
  if (!safeEqual(sig, expected)) return { counted: false, reason: "ticket" };
  const age = now() - issued;
  if (age < 4 || age > 1800) return { counted: false, reason: "timing" };
  if (req.headers.get("sec-fetch-site") && req.headers.get("sec-fetch-site") !== "same-origin") return { counted: false, reason: "origin" };
  if (!/mozilla\//i.test(ua) || /bot|crawl|spider|headless|python|curl|wget|httpclient|okhttp|axios|node-fetch|puppeteer|playwright|selenium/i.test(ua)) {
    return { counted: false, reason: "agent" };
  }
  if (looksLikeHosting(req)) return { counted: false, reason: "network" };
  if (viewer && viewer.id === profileId) return { counted: false, reason: "own" };
  if (!(await turnstileOk(env, payload?.turnstile, clientIp(req)))) return { counted: false, reason: "challenge" };

  const visitor = await sha256(`${env.VIEW_SECRET}|${net}`);
  const today = day();
  const inserted = await env.DB.prepare("INSERT OR IGNORE INTO view_log (profile_id, visitor, day) VALUES (?, ?, ?)")
    .bind(profileId, visitor, today)
    .run();
  if (!inserted.meta.changes) return { counted: false, reason: "repeat" };

  if (!(await allow(env, `vcap:${visitor}`, 40, 86400))) return { counted: false, reason: "cap" };

  const m = month();
  const row = await env.DB.prepare(
    `UPDATE users SET views = views + 1,
       views_month = CASE WHEN month = ?2 THEN views_month + 1 ELSE 1 END,
       month = ?2
     WHERE id = ?1 AND banned = 0 RETURNING views`
  )
    .bind(profileId, m)
    .first();
  return { counted: !!row, views: row?.views };
}

export async function leaderboard(env, range, limit = 50) {
  if (range === "month") {
    const { results } = await env.DB.prepare(
      `SELECT id, username, display_name, avatar, premium, is_admin,
         CASE WHEN month = ? THEN views_month ELSE 0 END AS score FROM users
       WHERE banned = 0 ORDER BY score DESC, id ASC LIMIT ?`
    ).bind(month(), limit).all();
    return results;
  }
  const { results } = await env.DB.prepare(
    `SELECT id, username, display_name, avatar, premium, is_admin, views AS score FROM users
     WHERE banned = 0 ORDER BY views DESC, id ASC LIMIT ?`
  ).bind(limit).all();
  return results;
}

// Link clicks on premium pages, for the owner's stats. One count per network per link per day.
export async function countClick(req, env, body) {
  const name = String(body?.u || "").toLowerCase().slice(0, 32);
  const url = String(body?.url || "").slice(0, 300);
  if (!name || !url) return { ok: false };
  const profile = await env.DB.prepare("SELECT id, premium FROM users WHERE username = ? AND banned = 0").bind(name).first();
  if (!profile || !profile.premium) return { ok: false };
  const { net } = visitorParts(req);
  const key = "click:" + (await sha256(`${net}|${profile.id}|${url}`)).slice(0, 24);
  if (!(await allow(env, key, 1, 86400))) return { ok: true };
  if (!(await allow(env, `clicks:${net}`, 300, 86400))) return { ok: true };
  await env.DB.prepare(
    `INSERT INTO link_clicks (profile_id, url, day, n) VALUES (?, ?, ?, 1)
     ON CONFLICT(profile_id, url, day) DO UPDATE SET n = n + 1`
  ).bind(profile.id, url, day()).run();
  return { ok: true };
}
