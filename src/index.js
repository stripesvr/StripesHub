// stripes.lol: profiles, file sharing, leaderboard and premium, on one Cloudflare Worker.
// Everything that isn't handled here (the mod hub pages, downloads, music, images) is served
// straight from the static files in the repo.

import { json, fail, htmlResponse, randomId, now, clientIp, networkOf, allow, sameOrigin, parseJson, safeEqual, sha256 } from "./util.js";
import { hashPassword, newSalt, createSession, sessionCookie, currentUser, endSession, readCookie } from "./auth.js";
import { discordReady, botReady, authorizeUrl, discordIdentity, sendDm, startCode, checkCode, startPending, readPending, endPending } from "./discord.js";
import { cleanTheme, cleanLinks, mergeOwnerTheme, DEFAULT_THEME, DEFAULT_SUB, SONGS_FREE, SONGS_PREMIUM } from "./theme.js";
import { viewTicket, countView, leaderboard, countClick } from "./views.js";
import { cleanHtml, checkCss, cssText, MAX_HTML, MAX_CSS } from "./sanitize.js";
import { checkContent } from "./moderation.js";
import { limits, put, get, remove, usingR2, readFile, readRange, removeFile, removeChunks, CHUNK, checkR2 } from "./storage.js";
import { libraryReady, searchVideos, fetchVideo } from "./videos.js";
import { challenge, checkSignup } from "./antispam.js";
import { checkoutReady, createCheckout, handleWebhook } from "./stripe.js";
import { squareReady, createSquareCheckout, handleSquareWebhook, WEBHOOK_PATH as SQUARE_HOOK } from "./square.js";

// Square is the payment processor once its settings are in; Stripe stays as a fallback so
// purchases that started on Stripe still finish.
const payWith = (env) => (squareReady(env) ? "Square" : checkoutReady(env) ? "Stripe" : null);
import * as P from "./pages.js";

const NAME = /^[a-z0-9_]{1,20}$/;
// The owner (stripes) is UID 0; everyone else counts up from 1 (migrate-uid0.sql).
const OWNER_ID = 0;
const RESERVED = new Set(
  ("api f m dashboard login signup logout leaderboard premium admin mods terms rules settings assets downloads old tools " +
    "src static www help support about root null undefined index home explore search upload files file user users u p me " +
    "builder works test idk delta frida n5 iistupid moonlitv2 rootbp singularity standy stripesadb unreleased driftrinth " +
    "favicon robots sitemap stripeshub staff mod moderator official guns auth discord oauth compare").split(" ")
);
const MEDIA_TYPES = {
  avatar: /^image\/(png|jpeg|gif|webp)$/,
  bg: /^(image\/(png|jpeg|gif|webp)|video\/(mp4|webm|quicktime))$/,
  music: /^audio\/(mpeg|mp4|x-m4a|aac|ogg|wav|webm)$/,
  cursor: /^image\/(png|gif|webp)$/,
  badge: /^image\/(png|jpeg|gif|webp)$/,
  font: /^font\/(woff2|woff|ttf|otf)$/,
  art: /^(image\/(png|jpeg|gif|webp)|video\/(mp4|webm))$/, // pictures for Premium custom code
  banner: /^image\/(png|jpeg|gif|webp)$/,
};
const ART_MAX = 40;
const FONT_EXT = { woff2: "font/woff2", woff: "font/woff", ttf: "font/ttf", otf: "font/otf" };

// Stored theme merged over the defaults (older rows may miss newer fields).
function themeOf(row) {
  const raw = parseJson(row.theme, {});
  return { ...DEFAULT_THEME, ...raw, sub: { ...DEFAULT_SUB, ...(raw.sub || {}) } };
}

export default {
  // Daily cleanup (cron in wrangler.jsonc): expired sessions, old view records and rate-limit counters.
  async scheduled(event, env) {
    const t = now();
    const { results: stale } = await env.DB.prepare("SELECT id, next FROM uploads WHERE created_at < ?").bind(t - 86400).all();
    for (const up of stale) {
      await removeChunks(env, up.id, up.next);
      await env.DB.prepare("DELETE FROM uploads WHERE id = ?").bind(up.id).run();
    }
    await env.DB.batch([
      env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(t),
      env.DB.prepare("DELETE FROM login_codes WHERE expires_at < ?").bind(t),
      env.DB.prepare("DELETE FROM oauth_pending WHERE expires_at < ?").bind(t),
      env.DB.prepare("DELETE FROM counters WHERE window < ?").bind(t - 3 * 86400),
      env.DB.prepare("DELETE FROM link_clicks WHERE day < ?").bind(new Date((t - 40 * 86400) * 1000).toISOString().slice(0, 10)),
      env.DB.prepare("DELETE FROM view_log WHERE day < ?").bind(new Date((t - 40 * 86400) * 1000).toISOString().slice(0, 10)), // keeps the 14-day chart
    ]);
  },

  async fetch(req, env, ctx) {
    try {
      return await route(req, env, ctx);
    } catch (e) {
      console.error(e && e.stack ? e.stack : e);
      return new URL(req.url).pathname.startsWith("/api/") ? fail(500, "Something went wrong on our side. Try again in a minute.") : new Response("Something went wrong.", { status: 500 });
    }
  },
};

async function route(req, env, ctx) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = req.method;

  if (path.startsWith("/api/")) return api(req, env, url, path, method);

  if (method !== "GET" && method !== "HEAD") return new Response("Method not allowed", { status: 405 });

  // Browsers and bots ask for this even when the page names another icon.
  if (path === "/favicon.ico") return Response.redirect(url.origin + "/assets/app/logo.svg", 302);
  // Typed with capitals (stripes.lol/Login): send people to the real page instead of a 404.
  const lower = path.toLowerCase();
  if (path !== lower && ["/login", "/signup", "/dashboard", "/leaderboard", "/pricing", "/premium", "/terms", "/compare"].includes(lower)) return Response.redirect(url.origin + lower + url.search, 301);

  // Old address of the mod hub home.
  if (path === "/index.html" || path === "/mods.html" || path === "/mods") return Response.redirect(url.origin + "/stripes", 301);

  const user = await currentUser(req, env);

  if (path === "/") {
    const stats = await env.DB.prepare(
      "SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COALESCE(SUM(views),0) FROM users) AS views, (SELECT COUNT(*) FROM files) AS files, (SELECT COUNT(*) FROM users WHERE premium = 1) AS premium"
    ).first();
    const top = await leaderboard(env, "all", 6);
    return htmlResponse(P.landingPage({ user, stats, top }));
  }
  if (path === "/login") return user ? redirect(url, "/dashboard") : htmlResponse(P.authPage({ mode: "login", user, discord: discordReady(env) }));
  if (path === "/signup") {
    if (user) return redirect(url, "/dashboard");
    // back from Discord without a page yet: only a name to pick
    const pending = url.searchParams.has("discord") ? await readPending(env, readCookie(req, "dpend")) : null;
    if (pending) return htmlResponse(P.authPage({ mode: "signup-discord", user, name: (url.searchParams.get("name") || "").slice(0, 20), discordName: pending.discord_name }));
    return htmlResponse(P.authPage({ mode: "signup", user, name: (url.searchParams.get("name") || "").slice(0, 20), turnstileKey: env.TURNSTILE_SITEKEY, discord: discordReady(env) }));
  }
  if (path === "/auth/discord") return discordStart(env, url, user);
  if (path === "/auth/discord/callback") return discordCallback(req, env, url, user);
  if (path === "/dashboard") return user ? htmlResponse(P.dashboardPage({ user })) : redirect(url, "/login");
  if (path === "/admin") return user?.is_admin ? htmlResponse(P.adminPage({ user })) : notFound(user);
  if (path === "/leaderboard") {
    const range = url.searchParams.get("range") === "month" ? "month" : "all";
    return htmlResponse(P.leaderboardPage({ user, rows: await leaderboard(env, range, 50), range }));
  }
  if (path === "/compare") return htmlResponse(P.comparePage({ user }));
  if (path === "/premium") return redirect(url, "/pricing" + url.search);
  if (path === "/pricing") return htmlResponse(P.pricingPage({ user, ready: !!payWith(env), payWith: payWith(env), paid: url.searchParams.has("paid") }));
  if (path === "/terms" || path === "/rules") return htmlResponse(P.termsPage({ user }));

  let m;
  if ((m = path.match(/^\/f\/([A-Za-z0-9]{6,16})(\/dl)?$/))) return filePage(req, env, ctx, user, m[1], !!m[2]);
  if ((m = path.match(/^\/m\/([A-Za-z0-9]{6,16})$/))) return mediaFile(req, env, ctx, m[1]);

  // Static files from the repo (mod hub, downloads, music, images, app scripts).
  const asset = await env.ASSETS.fetch(req);
  if (asset.status !== 404) return asset;

  // Profiles: stripes.lol/<username>
  const name = path.slice(1).toLowerCase();
  if (NAME.test(name)) return profile(req, env, user, name);
  return notFound(user);
}

function redirect(url, to) {
  return Response.redirect(url.origin + to, 302);
}

function notFound(user) {
  return htmlResponse(P.messagePage({ user, status: "404", title: "Nothing here", text: "This page doesn't exist. Check the link and try again." }), 404);
}

// ---------- profiles ----------

function mediaUrl(id) {
  return `/m/${id}`;
}

async function profile(req, env, viewer, name) {
  const row = await env.DB.prepare("SELECT * FROM users WHERE username = ?").bind(name).first();
  if (!row || (!row.pass_hash && row.id !== OWNER_ID)) {
    // A name nobody can take, or a visitor who already has a page: a plain "nothing here".
    if (RESERVED.has(name)) return notFound(viewer);
    if (viewer) return htmlResponse(P.messagePage({ user: viewer, status: "404", title: "Nothing here", text: `Nobody uses <b class="msg-name">stripes.lol/${name}</b> yet.` }), 404);
    return htmlResponse(P.messagePage({ user: viewer, status: "404", title: "This name is free", text: `<b class="msg-name">stripes.lol/${name}</b> isn't taken yet. It can be yours in under a minute.`, action: { href: `/signup?name=${encodeURIComponent(name)}`, label: "Claim this name" } }), 404);
  }
  if (row.banned) return htmlResponse(P.messagePage({ user: viewer, title: "Page unavailable", text: "This page was removed for breaking the rules." }), 410);

  const theme = themeOf(row);
  const { results: media } = await env.DB.prepare("SELECT id, kind, name, type FROM files WHERE user_id = ? AND kind IN ('bg','music','cursor','badge','font','banner')").bind(row.id).all();
  const byId = Object.fromEntries(media.map((f) => [f.id, f]));
  if (theme.background === "upload") {
    const f = byId[theme.bgFile];
    if (!f) theme.background = "none";
    else theme.bgIsVideo = f.type.startsWith("video/");
  }
  if (!byId[theme.cursorFile]) theme.cursorFile = null;
  if (!byId[theme.badgeFile]) theme.badgeFile = null;
  if (!byId[theme.bannerFile]) theme.bannerFile = null;
  if (!byId[theme.fontFile]) theme.fontFile = null;
  if (theme.font === "custom" && !theme.fontFile) theme.font = DEFAULT_THEME.font;
  if (theme.background === "rain" && !row.is_admin) theme.background = "none";
  const songs = theme.musicFiles.filter((id) => byId[id]).map((id) => ({ src: mediaUrl(id), title: byId[id].name.replace(/\.[a-z0-9]{2,4}$/i, "") }));
  for (const path of theme.music) songs.push({ src: path, title: path.split("/").pop().replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").replace(/\b[a-z0-9]/g, (c) => c.toUpperCase()) });
  const links = parseJson(row.links, []);
  const { results: files } = await env.DB.prepare(
    "SELECT id, name, size FROM files WHERE user_id = ? AND kind = 'file' AND public = 1 ORDER BY created_at DESC LIMIT 30"
  ).bind(row.id).all();
  // ?preview=1 is the owner's live preview inside the editor: no enter screen, no view counted.
  const preview = new URL(req.url).searchParams.has("preview") && viewer?.id === row.id;
  // Premium custom code is shown only while the page still has Premium.
  const custom = row.premium ? parseJson(row.custom, null) : null;
  const ticket = preview ? "" : await viewTicket(req, env, row.id);
  return htmlResponse(P.profilePage({ viewer, profile: row, theme, links, files, songs, ticket, preview, custom, turnstileKey: env.TURNSTILE_SITEKEY, mediaUrl }), 200, { "content-security-policy": PROFILE_CSP });
}

// Profile pages may carry Premium custom HTML/CSS, so the browser is told to run only our own
// scripts, load pictures only from here (no IP-logger images), send forms nowhere and stay out of
// other sites' frames.
const PROFILE_CSP = [
  "default-src 'self'",
  "script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com", // Turnstile, Cloudflare Web Analytics
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://cdn.jsdelivr.net",
  "media-src 'self' blob:",
  "connect-src 'self' https://challenges.cloudflare.com https://cloudflareinsights.com",
  "frame-src https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

// ---------- Premium custom code ----------

async function saveCustom(env, user, body) {
  if (!user.premium) return fail(403, "Custom HTML and CSS are a Premium feature.");
  const html = String(body.html ?? "");
  const css = String(body.css ?? "");
  const mode = body.mode === "replace" ? "replace" : "block";
  if (html.length > MAX_HTML) return fail(413, `HTML can be up to ${MAX_HTML.toLocaleString()} characters.`);
  if (css.length > MAX_CSS) return fail(413, `CSS can be up to ${MAX_CSS.toLocaleString()} characters.`);
  if (!(await allow(env, `custom:${user.id}`, 30, 3600))) return fail(429, "That's a lot of saves. Try again in a bit.");
  if (!html.trim() && !css.trim()) {
    await env.DB.prepare("UPDATE users SET custom = NULL WHERE id = ?").bind(user.id).run();
    return json({ ok: true, cleared: true, removed: [], problems: [] });
  }
  const { results } = await env.DB.prepare("SELECT id FROM files WHERE user_id = ? AND kind IN ('art','bg','avatar','badge','cursor','banner')").bind(user.id).all();
  const owned = new Set(results.map((f) => f.id));
  const clean = await cleanHtml(html, owned);
  const style = checkCss(css, owned);
  const problems = [...style.problems];
  if (clean.styleProblem) problems.push("A style=\"…\" attribute: " + clean.styleProblem);
  // Everything a visitor could read: page text, alt/title text, CSS content:"…", and class names
  // (which can carry words onto the page through CSS).
  const classes = [...clean.html.matchAll(/class="([^"]*)"/g)].map((m) => m[1].replace(/[-_]+/g, " ")).join(" ");
  const mod = await checkContent(env, { text: [clean.text, cssText(style.css), classes].join(" \n "), links: clean.links });
  problems.push(...mod.problems);
  if (problems.length) return json({ ok: false, problems: [...new Set(problems)], removed: clean.removed, aiChecked: mod.aiChecked }, 422);
  const saved = { html: clean.html, css: style.css, mode, at: now() };
  await env.DB.prepare("UPDATE users SET custom = ? WHERE id = ?").bind(JSON.stringify(saved), user.id).run();
  return json({ ok: true, removed: clean.removed, html: clean.html, css: style.css, aiChecked: mod.aiChecked });
}

// ---------- files ----------

async function filePage(req, env, ctx, user, id, download) {
  const file = await env.DB.prepare("SELECT * FROM files WHERE id = ? AND kind = 'file'").bind(id).first();
  const owner = file && (await env.DB.prepare("SELECT username, banned FROM users WHERE id = ?").bind(file.user_id).first());
  if (!file || !owner || owner.banned) return notFound(user);
  if (!download) return htmlResponse(P.filePage({ user, file, owner }));

  const body = await readFile(env, ctx, file);
  if (!body) return notFound(user);
  // Count at most one download per network per file per day.
  ctx.waitUntil(
    (async () => {
      const key = await sha256(`${env.VIEW_SECRET}|${networkOf(clientIp(req))}`);
      if (await allow(env, `dl:${file.id}:${key}`, 1, 86400)) {
        await env.DB.prepare("UPDATE files SET downloads = downloads + 1 WHERE id = ?").bind(file.id).run();
      }
    })()
  );
  // Always a download, never shown in the browser, so uploads can't act as pages on stripes.lol.
  return new Response(body, {
    headers: {
      "content-type": "application/octet-stream",
      "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      "content-length": String(file.size),
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; sandbox",
      "cache-control": "private, no-store",
    },
  });
}

async function mediaFile(req, env, ctx, id) {
  const file = await env.DB.prepare("SELECT f.*, u.banned FROM files f JOIN users u ON u.id = f.user_id WHERE f.id = ? AND f.kind != 'file'").bind(id).first();
  if (!file || file.banned || !MEDIA_TYPES[file.kind]?.test(file.type)) return new Response("Not found", { status: 404 });
  const headers = {
    "content-type": file.type,
    "accept-ranges": "bytes",
    "x-content-type-options": "nosniff",
    "content-security-policy": "default-src 'none'; sandbox",
    "cache-control": "public, max-age=86400",
  };
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
  if (range && (range[1] || range[2])) {
    let start, end;
    if (range[1]) { start = Number(range[1]); end = range[2] ? Number(range[2]) : file.size - 1; }
    else { start = Math.max(0, file.size - Number(range[2])); end = file.size - 1; } // last N bytes
    if (start >= file.size || end < start) return new Response(null, { status: 416, headers: { ...headers, "content-range": `bytes */${file.size}` } });
    const part = await readRange(env, file, start, Math.min(end, file.size - 1));
    if (!part) return new Response("Not found", { status: 404 });
    return new Response(part.body, {
      status: 206,
      headers: { ...headers, "content-range": `bytes ${part.start}-${part.end}/${file.size}`, "content-length": String(part.end - part.start + 1) },
    });
  }
  if (req.method === "HEAD") return new Response(null, { headers: { ...headers, "content-length": String(file.size) } });
  const body = await readFile(env, ctx, file);
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(body, { headers: { ...headers, "content-length": String(file.size) } });
}

// ---------- API ----------

async function api(req, env, url, path, method) {
  if (path === "/api/stripe/webhook" && method === "POST") {
    if (!checkoutReady(env)) return fail(503, "Payments are not set up.");
    return handleWebhook(req, env);
  }
  if (path === SQUARE_HOOK && method === "POST") {
    if (!squareReady(env)) return fail(503, "Payments are not set up.");
    return handleSquareWebhook(req, env, siteOrigin(env, url));
  }
  if (method !== "GET" && !sameOrigin(req)) return fail(403, "Bad origin.");

  const user = await currentUser(req, env);
  const rawUpload = method === "PUT" && path.startsWith("/api/upload/");
  const body = method === "POST" && !rawUpload ? await req.json().catch(() => ({})) : {};

  switch (`${method} ${path}`) {
    case "GET /api/signup/challenge":
      return json(await challenge(req, env), 200, { "cache-control": "no-store" });
    case "POST /api/signup":
      return signup(req, env, body);
    case "POST /api/login":
      return login(req, env, body);
    case "POST /api/login/code":
      return loginCode(req, env, body);
    case "POST /api/signup-discord":
      return signupDiscord(req, env, body);
    case "POST /api/logout":
      await endSession(req, env);
      return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0) });
    case "POST /api/click":
      return json(await countClick(req, env, body));
    case "POST /api/view":
      return json(await countView(req, env, user, body));
    case "GET /api/leaderboard":
      return json(await leaderboard(env, url.searchParams.get("range") === "month" ? "month" : "all"));
    case "POST /api/report":
      return report(req, env, body);
  }

  if (!user) return fail(401, "Log in first.");

  switch (`${method} ${path}`) {
    case "GET /api/me":
      return me(env, user);
    case "POST /api/profile":
      return saveProfile(env, user, body);
    case "POST /api/password":
      return changePassword(env, user, body);
    case "POST /api/discord/unlink":
      return unlinkDiscord(env, user);
    case "POST /api/discord/two-step":
      return setTwoStep(env, user, body);
    case "POST /api/account/delete":
      return deleteAccount(env, user, body);
    case "POST /api/upload/start":
      return startUpload(env, user, body);
    case "POST /api/custom":
      return saveCustom(env, user, body);
    case "GET /api/videos":
      return videoSearch(env, user, url);
    case "POST /api/videos/use":
      return useVideo(env, user, body);
    case "POST /api/premium/checkout": {
      if (user.premium) return fail(400, "You already have premium.");
      const via = payWith(env);
      if (!via) return fail(503, "Checkout isn't switched on yet.");
      try {
        return json({ url: via === "Square" ? await createSquareCheckout(env, user, siteOrigin(env, url)) : await createCheckout(env, user, url.origin) });
      } catch (e) {
        console.log("checkout failed", via, e?.message);
        return fail(502, "We couldn't open checkout just now. Nothing has been charged. Try again in a minute.");
      }
    }
  }

  let m;
  if ((m = path.match(/^\/api\/upload\/([A-Za-z0-9]{10})(?:\/(\d+|finish))?$/))) {
    const up = await env.DB.prepare("SELECT * FROM uploads WHERE id = ? AND user_id = ?").bind(m[1], user.id).first();
    if (!up) return fail(404, "That upload expired. Try again.");
    if (method === "PUT" && m[2] && m[2] !== "finish") return putChunk(req, env, up, Number(m[2]));
    if (method === "POST" && m[2] === "finish") return finishUpload(env, user, up);
    if (method === "DELETE" && !m[2]) {
      await removeChunks(env, up.id, up.next);
      await env.DB.prepare("DELETE FROM uploads WHERE id = ?").bind(up.id).run();
      return json({ ok: true });
    }
  }
  if ((m = path.match(/^\/api\/files\/([A-Za-z0-9]{6,16})$/))) {
    const file = await env.DB.prepare("SELECT * FROM files WHERE id = ? AND user_id = ?").bind(m[1], user.id).first();
    if (!file) return fail(404, "File not found.");
    if (method === "DELETE") return deleteFile(env, file);
    if (method === "POST") {
      const name = String(body.name ?? file.name).trim().slice(0, 120) || file.name;
      const pub = body.public === undefined ? file.public : body.public ? 1 : 0;
      await env.DB.prepare("UPDATE files SET name = ?, public = ? WHERE id = ?").bind(name, pub, file.id).run();
      return json({ ok: true });
    }
  }

  if (path.startsWith("/api/admin/")) {
    if (!user.is_admin) return fail(403, "Admins only.");
    return admin(env, user, method, path, url, body);
  }
  return fail(404, "Unknown endpoint.");
}

async function signup(req, env, body) {
  const username = String(body.username || "").toLowerCase().trim();
  const password = String(body.password || "");
  if (!NAME.test(username)) return fail(400, "Names are 1-20 letters, numbers or underscores.");
  if (password.length < 8 || password.length > 200) return fail(400, "Use a password of at least 8 characters.");
  // The owner's reserved name skips the spam checks (it needs the claim code anyway).
  const taken = await env.DB.prepare("SELECT id, pass_hash FROM users WHERE username = ?").bind(username).first();
  const reserved = taken && !taken.pass_hash;
  // Say a name is taken before running the checks, so a taken name doesn't use up a sign-up.
  if ((taken && !reserved) || RESERVED.has(username)) return fail(409, "That name is taken.");
  if (!reserved) {
    const problem = await checkSignup(req, env, body);
    if (problem) return fail(problem.startsWith("Too many") || problem.startsWith("Sign-ups are busy") ? 429 : 400, problem, { retry: true });
  }

  const salt = newSalt();
  const hash = await hashPassword(password, salt);
  const existing = await env.DB.prepare("SELECT id, pass_hash FROM users WHERE username = ?").bind(username).first();

  let id;
  if (existing && !existing.pass_hash) {
    // A reserved name (the owner's). Only the claim code unlocks it.
    if (!env.OWNER_CLAIM || !safeEqual(String(body.claim || ""), env.OWNER_CLAIM)) return fail(409, "That name is reserved for the site owner. If that is you, enter your claim code below.", { needsClaim: true });
    await env.DB.prepare("UPDATE users SET pass_hash = ?, pass_salt = ? WHERE id = ?").bind(hash, salt, existing.id).run();
    id = existing.id;
  } else {
    if (existing || RESERVED.has(username)) return fail(409, "That name is taken.");
    const row = await env.DB.prepare(
      "INSERT INTO users (username, display_name, pass_hash, pass_salt, created_at, links, theme) VALUES (?, ?, ?, ?, ?, '[]', ?) RETURNING id"
    ).bind(username, username, hash, salt, now(), JSON.stringify(DEFAULT_THEME)).first();
    id = row.id;
  }
  const token = await createSession(env, id);
  return json({ ok: true, username }, 200, { "set-cookie": sessionCookie(token) });
}

async function login(req, env, body) {
  const username = String(body.username || "").toLowerCase().trim();
  if (!(await allow(env, `login:${networkOf(clientIp(req))}`, 20, 900)) || !(await allow(env, `login-user:${username}`, 10, 900))) {
    return fail(429, "Too many tries. Wait 15 minutes.");
  }
  const row = await env.DB.prepare("SELECT id, username, pass_hash, pass_salt, banned, discord_id, tfa FROM users WHERE username = ?").bind(username).first();
  const hash = row?.pass_hash ? await hashPassword(String(body.password || ""), row.pass_salt) : await hashPassword("x", "dummy-salt");
  if (!row?.pass_hash || !safeEqual(hash, row.pass_hash)) return fail(401, "Wrong name or password.");
  if (row.banned) return fail(403, "This account is banned.");
  if (row.tfa && row.discord_id) {
    const ticket = await startCode(env, row);
    if (!ticket) return fail(503, "We couldn't DM your code on Discord. Use Continue with Discord to log in instead.");
    return json({ ok: false, twoStep: true, ticket });
  }
  const token = await createSession(env, row.id);
  return json({ ok: true, username }, 200, { "set-cookie": sessionCookie(token) });
}

async function loginCode(req, env, body) {
  if (!(await allow(env, `login-code:${networkOf(clientIp(req))}`, 30, 900))) return fail(429, "Too many tries. Wait 15 minutes.");
  const res = await checkCode(env, body.ticket, body.code);
  if (res.error) return fail(401, res.error, res.restart ? { restart: true } : {});
  const row = await env.DB.prepare("SELECT id, username, banned FROM users WHERE id = ?").bind(res.userId).first();
  if (!row) return fail(401, "Log in again.", { restart: true });
  if (row.banned) return fail(403, "This account is banned.");
  const token = await createSession(env, row.id);
  return json({ ok: true, username: row.username }, 200, { "set-cookie": sessionCookie(token) });
}

// ---------- Continue with Discord ----------

const STATE_COOKIE = "dstate";
// Discord only accepts the exact callback address registered for the app, so it comes from PUBLIC_ORIGIN when set.
const siteOrigin = (env, url) => (env.PUBLIC_ORIGIN || url.origin).replace(/\/+$/, "");
const cookie = (name, value, path, maxAge) => `${name}=${value}; Path=${path}; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

function goTo(url, to, cookies = []) {
  const h = new Headers({ location: url.origin + to, "cache-control": "no-store" });
  for (const c of cookies) h.append("set-cookie", c);
  return new Response(null, { status: 302, headers: h });
}

function discordStart(env, url, user) {
  if (!discordReady(env)) {
    return htmlResponse(P.messagePage({ user, status: "503", title: "Discord sign-in isn't switched on yet", text: "Log in with your name and password for now.", action: { href: user ? "/dashboard#settings" : "/login", label: user ? "Back to settings" : "Log in" } }), 503);
  }
  const mode = url.searchParams.get("mode") === "link" ? "link" : "login";
  if (mode === "link" && !user) return redirect(url, "/login");
  const state = mode + "." + randomId(24);
  return new Response(null, {
    status: 302,
    headers: { location: authorizeUrl(env, siteOrigin(env, url), state), "set-cookie": cookie(STATE_COOKIE, state, "/auth/discord", 600), "cache-control": "no-store" },
  });
}

async function discordCallback(req, env, url, user) {
  const clear = cookie(STATE_COOKIE, "", "/auth/discord", 0);
  const saved = readCookie(req, STATE_COOKIE) || "";
  const state = url.searchParams.get("state") || "";
  const linking = saved.startsWith("link.");
  const back = linking ? "/dashboard#settings" : "/login";
  const oops = (status, title, text) =>
    htmlResponse(P.messagePage({ user, status: String(status), title, text, action: { href: back, label: linking ? "Back to settings" : "Back to log in" } }), status, { "set-cookie": clear });
  if (!discordReady(env)) return redirect(url, "/login");
  // they pressed Cancel on Discord's screen
  if (url.searchParams.get("error")) return goTo(url, back, [clear]);
  if (!saved || !safeEqual(state, saved)) {
    // a second trip back from Discord (an extra click on Authorize) after the first one already worked
    if (user) return goTo(url, user.discord_id ? "/dashboard#settings" : "/dashboard", [clear]);
    return oops(400, "That Discord sign-in ran out", "Start again and it'll work.");
  }
  if (!(await allow(env, `discord:${networkOf(clientIp(req))}`, 30, 900))) return oops(429, "Too many tries", "Wait 15 minutes, then try again.");
  const who = await discordIdentity(env, siteOrigin(env, url), url.searchParams.get("code") || "");
  if (!who) return oops(502, "Discord didn't answer", "Try again in a moment.");
  const owner = await env.DB.prepare("SELECT id, banned FROM users WHERE discord_id = ?").bind(who.id).first();

  if (linking) {
    if (!user) return goTo(url, "/login", [clear]);
    if (owner && owner.id !== user.id) return oops(409, "That Discord is already linked", "It's linked to a different stripes.lol page. Unlink it there first.");
    await env.DB.prepare("UPDATE users SET discord_id = ?, discord_name = ? WHERE id = ?").bind(who.id, who.name, user.id).run();
    return goTo(url, "/dashboard?linked=discord#settings", [clear]);
  }
  if (owner) {
    if (owner.banned) return oops(403, "This account is banned", "It can't be used to log in.");
    const token = await createSession(env, owner.id);
    return goTo(url, "/dashboard", [clear, sessionCookie(token)]);
  }
  // no page yet: pick a name next
  const pend = await startPending(env, who);
  return goTo(url, "/signup?discord=1", [clear, cookie("dpend", pend, "/", 900)]);
}

async function signupDiscord(req, env, body) {
  const pendToken = readCookie(req, "dpend");
  const pending = await readPending(env, pendToken);
  if (!pending) return fail(400, "Your Discord sign-in ran out. Press Continue with Discord again.", { restart: true });
  const username = String(body.username || "").toLowerCase().trim();
  if (!NAME.test(username)) return fail(400, "Names are 1-20 letters, numbers or underscores.");
  if (RESERVED.has(username) || (await env.DB.prepare("SELECT 1 FROM users WHERE username = ?").bind(username).first())) return fail(409, "That name is taken.");
  if (await env.DB.prepare("SELECT 1 FROM users WHERE discord_id = ?").bind(pending.discord_id).first()) {
    await endPending(env, pendToken);
    return fail(409, "That Discord already has a page. Log in with Discord instead.", { restart: true });
  }
  if (!(await allow(env, `signup:${networkOf(clientIp(req))}`, 5, 3600))) return fail(429, "Too many sign-ups from your network. Try again in an hour.");
  // "!" never matches a password hash, so this account can only log in through Discord until it sets a password
  const row = await env.DB.prepare(
    "INSERT INTO users (username, display_name, pass_hash, pass_salt, created_at, links, theme, discord_id, discord_name) VALUES (?, ?, '!', ?, ?, '[]', ?, ?, ?) RETURNING id"
  ).bind(username, username, newSalt(), now(), JSON.stringify(DEFAULT_THEME), pending.discord_id, pending.discord_name).first();
  await endPending(env, pendToken);
  const token = await createSession(env, row.id);
  const h = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  h.append("set-cookie", sessionCookie(token));
  h.append("set-cookie", cookie("dpend", "", "/", 0));
  return new Response(JSON.stringify({ ok: true, username }), { headers: h });
}

const hasPassword = (user) => !!user.pass_hash && user.pass_hash !== "!";

async function unlinkDiscord(env, user) {
  if (!hasPassword(user)) return fail(400, "Set a password first, or you'd have no way to log in.");
  await env.DB.prepare("UPDATE users SET discord_id = NULL, discord_name = NULL, tfa = 0 WHERE id = ?").bind(user.id).run();
  return json({ ok: true });
}

async function setTwoStep(env, user, body) {
  if (!body.on) {
    await env.DB.prepare("UPDATE users SET tfa = 0 WHERE id = ?").bind(user.id).run();
    return json({ ok: true, on: false });
  }
  if (!user.discord_id) return fail(400, "Link your Discord first.");
  if (!hasPassword(user)) return fail(400, "You log in with Discord, so there's no password to protect. Set a password first.");
  if (!botReady(env)) return fail(503, "Two-step login isn't switched on for the site yet.");
  const sent = await sendDm(env, user.discord_id, `Two-step login is now on for **stripes.lol/${user.username}**. From now on, logging in with your password needs a code from this chat.`);
  if (!sent) return fail(400, "We couldn't DM you. Join the stripes.lol Discord and allow DMs from server members, then try again.");
  await env.DB.prepare("UPDATE users SET tfa = 1 WHERE id = ?").bind(user.id).run();
  return json({ ok: true, on: true });
}

async function usage(env, userId) {
  const row = await env.DB.prepare(
    "SELECT (SELECT COALESCE(SUM(size), 0) FROM files WHERE user_id = ?1) + (SELECT COALESCE(SUM(size), 0) FROM uploads WHERE user_id = ?1) AS used"
  ).bind(userId).first();
  return row.used;
}

async function me(env, user) {
  const { results: files } = await env.DB.prepare(
    "SELECT id, kind, name, type, size, created_at, downloads, public FROM files WHERE user_id = ? ORDER BY created_at DESC"
  ).bind(user.id).all();
  const span = user.premium ? 30 : 14;
  const since = new Date(Date.now() - (span - 1) * 86400000).toISOString().slice(0, 10);
  const { results: daily } = await env.DB.prepare("SELECT day, COUNT(*) AS n FROM view_log WHERE profile_id = ? AND day >= ? GROUP BY day").bind(user.id, since).all();
  const { results: clicks } = user.premium
    ? await env.DB.prepare("SELECT url, SUM(n) AS n FROM link_clicks WHERE profile_id = ? AND day >= ? GROUP BY url ORDER BY n DESC LIMIT 25").bind(user.id, since).all()
    : { results: [] };
  const rank = await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE banned = 0 AND (views > ? OR (views = ? AND id < ?))").bind(user.views, user.views, user.id).first(); // same order as the leaderboard page: views, then who joined first
  const total = await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE banned = 0").first();
  return json({
    daily,
    span,
    clicks,
    rank: rank.n + 1,
    totalUsers: total.n,
    user: {
      id: user.id,
      username: user.username,
      display_name: user.display_name,
      bio: user.bio,
      avatar: user.avatar,
      premium: !!user.premium,
      is_admin: !!user.is_admin,
      views: user.views,
      created_at: user.created_at,
      hasPassword: hasPassword(user),
      discord: user.discord_id ? { name: user.discord_name || "" } : null,
      twoStep: !!user.tfa,
    },
    discordReady: discordReady(env),
    twoStepReady: botReady(env),
    theme: themeOf(user),
    custom: parseJson(user.custom, null),
    links: parseJson(user.links, []),
    files,
    used: await usage(env, user.id),
    limits: limits(env, !!user.premium),
    storage: usingR2(env) ? "r2" : "kv",
    videoLibrary: libraryReady(env),
    checkout: !!payWith(env),
    payWith: payWith(env),
  });
}

async function saveProfile(env, user, body) {
  const premium = !!user.premium;
  const { results } = await env.DB.prepare("SELECT id, kind FROM files WHERE user_id = ? AND kind IN ('bg','music','avatar','cursor','badge','font','banner')").bind(user.id).all();
  const owned = { bg: [], music: [], avatar: [], cursor: [], badge: [], font: [], banner: [] };
  for (const f of results) owned[f.kind].push(f.id);

  const { theme, locked } = cleanTheme(body.theme, premium, owned, !!user.is_admin);
  if (user.is_admin) mergeOwnerTheme(theme, body.theme);
  const links = cleanLinks(body.links, limits(env, premium).links);
  const display = String(body.display_name ?? user.display_name).replace(/[\u0000-\u001f]/g, "").trim().slice(0, 32) || user.username;
  const bio = String(body.bio ?? user.bio).replace(/\r/g, "").slice(0, 300);
  let avatar = user.avatar;
  if (body.avatar === null) avatar = null;
  else if (typeof body.avatar === "string" && (owned.avatar.includes(body.avatar) || (user.is_admin && body.avatar.startsWith("/assets/")))) avatar = body.avatar;

  await env.DB.prepare("UPDATE users SET display_name = ?, bio = ?, avatar = ?, links = ?, theme = ? WHERE id = ?")
    .bind(display, bio, avatar, JSON.stringify(links), JSON.stringify(theme), user.id)
    .run();
  return json({ ok: true, locked, theme, links });
}

async function changePassword(env, user, body) {
  if (hasPassword(user)) {
    const old = await hashPassword(String(body.old || ""), user.pass_salt);
    if (!safeEqual(old, user.pass_hash)) return fail(401, "Current password is wrong.");
  }
  const pw = String(body.new || "");
  if (pw.length < 8 || pw.length > 200) return fail(400, "Use a password of 8 to 200 characters.");
  const salt = newSalt();
  await env.DB.prepare("UPDATE users SET pass_hash = ?, pass_salt = ? WHERE id = ?").bind(await hashPassword(pw, salt), salt, user.id).run();
  await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id).run();
  const token = await createSession(env, user.id);
  return json({ ok: true }, 200, { "set-cookie": sessionCookie(token) });
}

async function deleteAccount(env, user, body) {
  if (hasPassword(user)) {
    const hash = await hashPassword(String(body.password || ""), user.pass_salt);
    if (!safeEqual(hash, user.pass_hash)) return fail(401, "Password is wrong.");
  } else if (String(body.password || "").toLowerCase().trim() !== user.username) return fail(401, "Type your username to confirm.");
  if (user.id === OWNER_ID) return fail(400, "The owner account can't be deleted here.");
  const { results } = await env.DB.prepare("SELECT * FROM files WHERE user_id = ?").bind(user.id).all();
  for (const f of results) await removeFile(env, f);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM files WHERE user_id = ?").bind(user.id),
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id),
    env.DB.prepare("DELETE FROM view_log WHERE profile_id = ?").bind(user.id),
    env.DB.prepare("DELETE FROM users WHERE id = ?").bind(user.id),
  ]);
  return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0) });
}

// Uploads come in three steps so files of any size fit: start (checks type and storage, returns
// an id), one PUT per CHUNK-sized piece in order, then finish (records the file).

function cleanName(raw) {
  return String(raw || "file").replace(/[\u0000-\u001f\/\\]/g, "_").trim().slice(0, 120) || "file";
}

async function startUpload(env, user, body) {
  const kind = body.kind || "file";
  if (!["file", "avatar", "bg", "music", "cursor", "badge", "font", "art", "banner"].includes(kind)) return fail(400, "Unknown upload type.");
  if (!(await allow(env, `upload:${user.id}`, 120, 3600))) return fail(429, "Too many uploads. Try again in an hour.");
  const size = Math.floor(Number(body.size) || 0);
  let type = String(body.type || "application/octet-stream").split(";")[0].trim().toLowerCase() || "application/octet-stream";
  if (type === "audio/x-m4a") type = "audio/mp4";
  if (type === "audio/mp3") type = "audio/mpeg"; // some systems report these names for ordinary MP3 and WAV files
  if (type === "audio/x-wav" || type === "audio/wave" || type === "audio/vnd.wave") type = "audio/wav";
  // Browsers rarely know a font's type, so go by the file extension.
  if (kind === "font") type = FONT_EXT[String(body.name || "").toLowerCase().split(".").pop()] || "unknown";
  const lim = limits(env, !!user.premium);
  if (size <= 0) return fail(400, "That file is empty.");
  if (kind !== "file" && !MEDIA_TYPES[kind].test(type)) return fail(415, kind === "music" ? "Use an MP3, M4A, AAC, OGG or WAV file." : kind === "font" ? "Use a .woff2, .woff, .ttf or .otf font." : kind === "bg" || kind === "art" ? "Use a PNG, JPEG, GIF or WebP picture, or an MP4 or WebM video." : kind === "cursor" ? "Use a PNG, GIF or WebP picture." : "Use a PNG, JPEG, GIF or WebP picture.");
  if (kind === "cursor" && size > 512 * 1024) return fail(413, "Cursors can be up to 512 KB.");
  if (kind === "badge" && size > 1024 * 1024) return fail(413, "Badge icons can be up to 1 MB.");
  if (kind === "font" && size > 5 * 1048576) return fail(413, "Fonts can be up to 5 MB.");
  if (kind === "badge" && !user.premium) return fail(403, "Custom badges are a Premium feature.");
  if (kind === "art") {
    if (!user.premium) return fail(403, "Pictures for custom code are a Premium feature.");
    if (size > 25 * 1048576) return fail(413, "Pictures and clips for custom code can be up to 25 MB.");
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM files WHERE user_id = ? AND kind = 'art'").bind(user.id).first();
    if (n.n >= ART_MAX) return fail(413, `You can have up to ${ART_MAX} pictures for custom code. Delete one first.`);
  }
  if (kind === "avatar" && size > 15 * 1048576) return fail(413, "Avatars can be up to 15 MB.");
  if (kind === "banner" && size > 15 * 1048576) return fail(413, "Banners can be up to 15 MB.");
  const used = await usage(env, user.id);
  if (used + size > lim.total) {
    const left = Math.max(0, lim.total - used);
    return fail(413, `Not enough space: you have ${(left / 1048576).toFixed(1)} MB of your ${user.premium ? "5" : "1"} GB left.${user.premium ? "" : " Premium gives you 5 GB."}`);
  }
  if (kind === "music") {
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM files WHERE user_id = ? AND kind = 'music'").bind(user.id).first();
    const max = user.premium ? SONGS_PREMIUM : SONGS_FREE;
    if (n.n >= max) return fail(413, `You can have up to ${max} songs${user.premium ? "" : " (10 with Premium)"}. Delete one first.`);
  }
  const pending = await env.DB.prepare("SELECT COUNT(*) AS n FROM uploads WHERE user_id = ?").bind(user.id).first();
  if (pending.n >= 6) return fail(429, "Too many uploads are still unfinished. They clear within a day, then you can upload again.");
  const id = randomId(10);
  const chunks = Math.ceil(size / CHUNK);
  await env.DB.prepare("INSERT INTO uploads (id, user_id, kind, name, type, size, chunks, next, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)")
    .bind(id, user.id, kind, cleanName(body.name), type, size, chunks, now())
    .run();
  return json({ ok: true, id, chunk: CHUNK, chunks });
}

async function putChunk(req, env, up, n) {
  if (n !== up.next) return fail(409, "That upload got out of step. Choose the file again.", { next: up.next });
  const expected = n === up.chunks - 1 ? up.size - CHUNK * (up.chunks - 1) : CHUNK;
  const data = await req.arrayBuffer();
  if (data.byteLength !== expected) return fail(400, "That part of the file didn't arrive in full. Choose the file again.");
  await put(env, `f/${up.id}/${n}`, data, up.kind === "file" ? "application/octet-stream" : up.type);
  await env.DB.prepare("UPDATE uploads SET next = next + 1 WHERE id = ? AND next = ?").bind(up.id, n).run();
  return json({ ok: true, next: n + 1 });
}

async function finishUpload(env, user, up) {
  if (up.next !== up.chunks) return fail(409, "Upload isn't complete yet.", { next: up.next });
  const id = up.id;
  const kind = up.kind;
  await env.DB.batch([
    env.DB.prepare("INSERT INTO files (id, user_id, kind, name, type, size, created_at, public, chunks) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(id, user.id, kind, up.name, up.type, up.size, now(), kind === "file" ? 1 : 0, up.chunks),
    env.DB.prepare("DELETE FROM uploads WHERE id = ?").bind(id),
  ]);

  // Media replaces the previous one of the same kind (premium keeps up to 10 songs), so
  // storage doesn't fill with old pictures.
  if (kind !== "file") {
    const keepOld = kind === "music" || kind === "art";
    if (!keepOld) {
      const { results } = await env.DB.prepare("SELECT * FROM files WHERE user_id = ? AND kind = ? AND id != ?").bind(user.id, kind, id).all();
      for (const f of results) {
        await removeFile(env, f);
        await env.DB.prepare("DELETE FROM files WHERE id = ?").bind(f.id).run();
      }
    }
    const theme = themeOf(user);
    if (kind === "avatar") await env.DB.prepare("UPDATE users SET avatar = ? WHERE id = ?").bind(id, user.id).run();
    if (kind === "bg") Object.assign(theme, { background: "upload", bgFile: id });
    if (kind === "cursor") theme.cursorFile = id;
    if (kind === "badge") theme.badgeFile = id;
    if (kind === "banner") theme.bannerFile = id;
    if (kind === "font") Object.assign(theme, { font: "custom", fontFile: id });
    if (kind === "music") theme.musicFiles = [...theme.musicFiles, id].slice(-(user.premium ? SONGS_PREMIUM : SONGS_FREE));
    if (kind !== "avatar") await env.DB.prepare("UPDATE users SET theme = ? WHERE id = ?").bind(JSON.stringify(theme), user.id).run();
  }
  return json({ ok: true, id, url: kind === "file" ? `/f/${id}` : `/m/${id}` });
}

// ---------- Premium video library ----------

async function videoSearch(env, user, url) {
  if (!user.premium) return fail(403, "The video library is a Premium feature.");
  if (!libraryReady(env)) return fail(503, "The video library isn't switched on yet.");
  if (!(await allow(env, `vsearch:${user.id}`, 150, 3600))) return fail(429, "That's a lot of searching. Try again in a little while.");
  try {
    return json(await searchVideos(env, url));
  } catch (e) {
    return fail(e.status || 502, e.status ? e.message : "The video library isn't answering right now. Try again soon.");
  }
}

async function useVideo(env, user, body) {
  if (!user.premium) return fail(403, "The video library is a Premium feature.");
  if (!libraryReady(env)) return fail(503, "The video library isn't switched on yet.");
  const vid = Math.floor(Number(body.id) || 0);
  if (vid <= 0) return fail(400, "Pick a video first.");
  if (!(await allow(env, `vuse:${user.id}`, 20, 3600))) return fail(429, "You've switched videos a lot. Try again in an hour.");
  // the old background is replaced, so its space counts as free
  const old = await env.DB.prepare("SELECT COALESCE(SUM(size), 0) AS n FROM files WHERE user_id = ? AND kind = 'bg'").bind(user.id).first();
  const room = limits(env, true).total - (await usage(env, user.id)) + Number(old?.n || 0);
  let got;
  try {
    got = await fetchVideo(env, vid, room, CHUNK, (key, data) => put(env, key, data, "video/mp4"), () => randomId(10));
  } catch (e) {
    if (e.partial) await removeChunks(env, e.partial.fid, e.partial.chunks);
    return fail(e.status || 502, e.status ? e.message : "Couldn't get that video. Try another one.");
  }
  try {
    await env.DB.prepare("INSERT INTO files (id, user_id, kind, name, type, size, created_at, public, chunks) VALUES (?, ?, 'bg', ?, 'video/mp4', ?, ?, 0, ?)")
      .bind(got.id, user.id, got.name, got.size, now(), got.chunks)
      .run();
  } catch (e) {
    await removeChunks(env, got.id, got.chunks);
    return fail(500, "Couldn't save that video. Try again.");
  }
  // Read the theme fresh, so changes saved during the download are kept.
  const fresh = await env.DB.prepare("SELECT theme FROM users WHERE id = ?").bind(user.id).first();
  const theme = themeOf(fresh || user);
  Object.assign(theme, { background: "upload", bgFile: got.id });
  await env.DB.prepare("UPDATE users SET theme = ? WHERE id = ?").bind(JSON.stringify(theme), user.id).run();
  // The new video replaces the old background, like an upload does. Whatever the theme points at
  // now is kept, so two quick picks can't leave the page pointing at a deleted file.
  const now2 = await env.DB.prepare("SELECT theme FROM users WHERE id = ?").bind(user.id).first();
  const keep = themeOf(now2 || user).bgFile || got.id;
  const { results } = await env.DB.prepare("SELECT * FROM files WHERE user_id = ? AND kind = 'bg' AND id != ?").bind(user.id, keep).all();
  for (const f of results) {
    await removeFile(env, f);
    await env.DB.prepare("DELETE FROM files WHERE id = ?").bind(f.id).run();
  }
  return json({ ok: true, id: got.id, url: `/m/${got.id}` });
}

async function deleteFile(env, file) {
  await removeFile(env, file);
  await env.DB.prepare("DELETE FROM files WHERE id = ?").bind(file.id).run();
  if (file.kind !== "file") {
    const user = await env.DB.prepare("SELECT avatar, theme FROM users WHERE id = ?").bind(file.user_id).first();
    const theme = themeOf(user);
    if (theme.bgFile === file.id) Object.assign(theme, { background: "none", bgFile: null });
    if (theme.cursorFile === file.id) theme.cursorFile = null;
    if (theme.badgeFile === file.id) theme.badgeFile = null;
    if (theme.bannerFile === file.id) theme.bannerFile = null;
    if (theme.fontFile === file.id) Object.assign(theme, { fontFile: null, font: theme.font === "custom" ? "Comfortaa" : theme.font });
    theme.musicFiles = theme.musicFiles.filter((m) => m !== file.id);
    await env.DB.prepare("UPDATE users SET theme = ?, avatar = CASE WHEN avatar = ? THEN NULL ELSE avatar END WHERE id = ?")
      .bind(JSON.stringify(theme), file.id, file.user_id)
      .run();
  }
  return json({ ok: true });
}

async function report(req, env, body) {
  const kind = body.kind === "file" ? "file" : "profile";
  const target = String(body.target || "").slice(0, 40);
  const reason = String(body.reason || "").trim().slice(0, 500);
  if (!target || reason.length < 3) return fail(400, "Say what's wrong.");
  const who = await sha256(`${env.VIEW_SECRET}|${networkOf(clientIp(req))}`);
  if (!(await allow(env, `report:${who}`, 10, 86400))) return fail(429, "Too many reports today.");
  await env.DB.prepare("INSERT INTO reports (kind, target, reason, reporter, created_at) VALUES (?, ?, ?, ?, ?)").bind(kind, target, reason, who, now()).run();
  return json({ ok: true });
}

async function admin(env, user, method, path, url, body) {
  if (method === "GET" && path === "/api/admin/users") {
    const q = `%${(url.searchParams.get("q") || "").toLowerCase()}%`;
    const { results } = await env.DB.prepare(
      "SELECT id, username, display_name, premium, is_admin, banned, views, created_at FROM users WHERE username LIKE ? OR CAST(id AS TEXT) = ? ORDER BY id DESC LIMIT 100"
    ).bind(q, url.searchParams.get("q") || "").all();
    return json(results);
  }
  if (method === "POST" && path === "/api/admin/user") {
    const id = Number(body.id);
    if (!id || id === user.id) return fail(400, "Pick another account.");
    if (body.premium !== undefined) await env.DB.prepare("UPDATE users SET premium = ?, premium_at = ? WHERE id = ?").bind(body.premium ? 1 : 0, now(), id).run();
    if (body.banned !== undefined) {
      await env.DB.prepare("UPDATE users SET banned = ? WHERE id = ?").bind(body.banned ? 1 : 0, id).run();
      if (body.banned) await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id).run();
    }
    if (body.resetViews) await env.DB.prepare("UPDATE users SET views = 0, views_month = 0 WHERE id = ?").bind(id).run();
    return json({ ok: true });
  }
  // KV -> R2 file copy (src/storage.js). Copy never changes or deletes anything in KV.
  if (method === "GET" && path === "/api/admin/storage") {
    const all = await env.DB.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(size), 0) AS b FROM files").first();
    const done = usingR2(env)
      ? await env.DB.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(f.size), 0) AS b, COALESCE(SUM(CASE WHEN m.ok = 0 THEN 1 ELSE 0 END), 0) AS broken FROM r2_moved m JOIN files f ON f.id = m.id").first()
      : { n: 0, b: 0, broken: 0 };
    return json({ r2: usingR2(env), kv: !!env.FILES_KV, files: all.n, bytes: all.b, copied: done.n, copiedBytes: done.b, broken: done.broken });
  }
  if (method === "GET" && path === "/api/admin/storage/check") {
    if (!usingR2(env)) return fail(400, "R2 isn't connected yet.");
    return json(await checkR2(env, Math.max(0, Number(url.searchParams.get("offset")) || 0)));
  }
  if (method === "GET" && path === "/api/admin/purchases") {
    // Every Premium purchase a payment webhook recorded (Square ids start with "square:"), newest
    // first, plus people who got Premium from an admin instead of paying. Amounts are in cents, before fees.
    const d = new Date();
    const monthStart = Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 1000);
    const [list, totals, granted] = await env.DB.batch([
      env.DB.prepare(
        "SELECT p.session_id, p.user_id, p.amount, p.created_at, u.username, u.display_name, u.premium, u.banned FROM payments p LEFT JOIN users u ON u.id = p.user_id ORDER BY p.created_at DESC LIMIT 500"
      ),
      env.DB.prepare(
        "SELECT COUNT(*) AS count, COALESCE(SUM(amount), 0) AS total, COALESCE(SUM(CASE WHEN created_at >= ?1 THEN amount ELSE 0 END), 0) AS month, COALESCE(SUM(CASE WHEN created_at >= ?1 THEN 1 ELSE 0 END), 0) AS monthCount FROM payments"
      ).bind(monthStart),
      env.DB.prepare(
        "SELECT id, username, display_name, premium_at FROM users WHERE premium = 1 AND is_admin = 0 AND id NOT IN (SELECT user_id FROM payments) ORDER BY premium_at DESC LIMIT 200"
      ),
    ]);
    return json({ purchases: list.results, totals: totals.results[0], granted: granted.results });
  }
  if (method === "GET" && path === "/api/admin/reports") {
    const { results } = await env.DB.prepare("SELECT * FROM reports WHERE resolved = 0 ORDER BY id DESC LIMIT 200").all();
    return json(results);
  }
  let m;
  if (method === "POST" && (m = path.match(/^\/api\/admin\/reports\/(\d+)$/))) {
    await env.DB.prepare("UPDATE reports SET resolved = 1 WHERE id = ?").bind(Number(m[1])).run();
    return json({ ok: true });
  }
  if (method === "DELETE" && (m = path.match(/^\/api\/admin\/files\/([A-Za-z0-9]{6,16})$/))) {
    const file = await env.DB.prepare("SELECT * FROM files WHERE id = ?").bind(m[1]).first();
    if (!file) return fail(404, "File not found.");
    return deleteFile(env, file);
  }
  return fail(404, "Unknown admin endpoint.");
}
