// Discord: "Continue with Discord" sign-in (OAuth, identify scope only) and two-step login,
// where the stripes.lol bot DMs a 6-digit code after a correct password.
// Secrets: DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, DISCORD_BOT_TOKEN.
// With DISCORD_GUILD_ID set (and the bot in that server), signing in also adds the person to it.
// DISCORD_API / DISCORD_AUTHORIZE can point at a local stand-in for tests.
import { sha256, randomId, now, safeEqual } from "./util.js";

const API = "https://discord.com/api/v10";
const AUTHORIZE = "https://discord.com/oauth2/authorize";
const CODE_SECONDS = 600;
const CODE_TRIES = 5;

const api = (env) => env.DISCORD_API || API;

export function discordReady(env) {
  return !!(env.DISCORD_CLIENT_ID && env.DISCORD_CLIENT_SECRET);
}

export function botReady(env) {
  return !!env.DISCORD_BOT_TOKEN;
}

const joinsServer = (env) => !!(env.DISCORD_GUILD_ID && env.DISCORD_BOT_TOKEN);

// Discord always shows its screen and waits for Authorize. (prompt=none used to send people
// back on its own while they were still reading it.)
export function authorizeUrl(env, origin, state) {
  const q = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    response_type: "code",
    redirect_uri: origin + "/auth/discord/callback",
    scope: joinsServer(env) ? "identify guilds.join" : "identify",
    state,
  });
  return (env.DISCORD_AUTHORIZE || AUTHORIZE) + "?" + q;
}

// Trades the code Discord sent back for the user's id and name. null if anything fails.
export async function discordIdentity(env, origin, code) {
  if (!code || code.length > 200) return null;
  try {
    const r = await fetch(api(env) + "/oauth2/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri: origin + "/auth/discord/callback",
      }),
    });
    if (!r.ok) return null;
    const tok = await r.json();
    if (!tok.access_token) return null;
    const me = await fetch(api(env) + "/users/@me", { headers: { authorization: "Bearer " + tok.access_token } });
    if (!me.ok) return null;
    const u = await me.json();
    if (!/^\d{5,25}$/.test(String(u.id || ""))) return null;
    await joinServer(env, String(u.id), tok.access_token);
    return { id: String(u.id), name: String(u.global_name || u.username || "").slice(0, 40) };
  } catch {
    return null;
  }
}

// Adds the person to the stripes.lol Discord (does nothing if they're already in it).
// Needs the guilds.join scope and the bot in that server with Create Invite. Never blocks sign-in.
async function joinServer(env, discordId, accessToken) {
  if (!joinsServer(env) || !/^\d{5,25}$/.test(String(env.DISCORD_GUILD_ID))) return false;
  try {
    const r = await fetch(api(env) + `/guilds/${env.DISCORD_GUILD_ID}/members/${discordId}`, {
      method: "PUT",
      headers: { authorization: "Bot " + env.DISCORD_BOT_TOKEN, "content-type": "application/json" },
      body: JSON.stringify({ access_token: accessToken }),
    });
    if (!r.ok) console.log("discord join failed", r.status);
    return r.ok;
  } catch {
    return false;
  }
}

// Sends a DM from the bot. Discord only allows it when the person shares a server with the bot
// and accepts DMs from that server's members, so this can fail for reasons on their side.
export async function sendDm(env, discordId, content) {
  if (!botReady(env)) return false;
  const headers = { authorization: "Bot " + env.DISCORD_BOT_TOKEN, "content-type": "application/json" };
  try {
    const ch = await fetch(api(env) + "/users/@me/channels", { method: "POST", headers, body: JSON.stringify({ recipient_id: discordId }) });
    if (!ch.ok) return false;
    const { id } = await ch.json();
    if (!id) return false;
    const m = await fetch(api(env) + `/channels/${id}/messages`, { method: "POST", headers, body: JSON.stringify({ content, allowed_mentions: { parse: [] } }) });
    return m.ok;
  } catch {
    return false;
  }
}

function sixDigits() {
  return String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0");
}

// Starts a two-step login: stores a hashed code and DMs it. Returns the ticket, or null if the DM failed.
export async function startCode(env, user) {
  const code = sixDigits();
  const ticket = randomId(32);
  const th = await sha256(ticket);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM login_codes WHERE user_id = ?").bind(user.id),
    env.DB.prepare("INSERT INTO login_codes (ticket_hash, user_id, code_hash, expires_at, tries) VALUES (?, ?, ?, ?, 0)")
      .bind(th, user.id, await sha256(ticket + ":" + code), now() + CODE_SECONDS),
  ]);
  const sent = await sendDm(env, user.discord_id,
    `Your stripes.lol login code for **@${user.username}** is **${code}**\nIt works for 10 minutes. If you didn't just log in, change your password.`);
  if (!sent) {
    await env.DB.prepare("DELETE FROM login_codes WHERE ticket_hash = ?").bind(th).run();
    return null;
  }
  return ticket;
}

// Checks a code. Returns { userId } or { error, restart }.
export async function checkCode(env, ticket, code) {
  ticket = String(ticket || "");
  code = String(code || "").replace(/\D/g, "");
  if (!ticket || ticket.length > 64) return { error: "Log in again to get a new code.", restart: true };
  const th = await sha256(ticket);
  const row = await env.DB.prepare("SELECT * FROM login_codes WHERE ticket_hash = ?").bind(th).first();
  if (!row || row.expires_at < now()) return { error: "That code ran out. Log in again to get a new one.", restart: true };
  if (row.tries >= CODE_TRIES) {
    await env.DB.prepare("DELETE FROM login_codes WHERE ticket_hash = ?").bind(th).run();
    return { error: "Too many wrong codes. Log in again to get a new one.", restart: true };
  }
  if (code.length !== 6 || !safeEqual(await sha256(ticket + ":" + code), row.code_hash)) {
    await env.DB.prepare("UPDATE login_codes SET tries = tries + 1 WHERE ticket_hash = ?").bind(th).run();
    const left = CODE_TRIES - row.tries - 1;
    if (left <= 0) {
      await env.DB.prepare("DELETE FROM login_codes WHERE ticket_hash = ?").bind(th).run();
      return { error: "Too many wrong codes. Log in again to get a new one.", restart: true };
    }
    return { error: `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.` };
  }
  await env.DB.prepare("DELETE FROM login_codes WHERE ticket_hash = ?").bind(th).run();
  return { userId: row.user_id };
}

// After Discord sign-in with no page yet: remember who they are while they pick a name.
export async function startPending(env, who) {
  const token = randomId(32);
  await env.DB.prepare("INSERT INTO oauth_pending (token_hash, discord_id, discord_name, expires_at) VALUES (?, ?, ?, ?)")
    .bind(await sha256(token), who.id, who.name, now() + 900).run();
  return token;
}

export async function readPending(env, token) {
  if (!token || token.length > 64) return null;
  return env.DB.prepare("SELECT * FROM oauth_pending WHERE token_hash = ? AND expires_at > ?").bind(await sha256(token), now()).first();
}

export async function endPending(env, token) {
  if (token) await env.DB.prepare("DELETE FROM oauth_pending WHERE token_hash = ?").bind(await sha256(token)).run();
}
