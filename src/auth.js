import { enc, hex, sha256, randomId, now } from "./util.js";

const ITERATIONS = 100000; // the most PBKDF2 rounds Workers allow
const SESSION_DAYS = 30;

export async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: ITERATIONS },
    key,
    256
  );
  return hex(bits);
}

export function newSalt() {
  return randomId(24);
}

export async function createSession(env, userId) {
  const token = randomId(40);
  const t = now();
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .bind(await sha256(token), userId, t, t + SESSION_DAYS * 86400)
    .run();
  return token;
}

export function sessionCookie(token, maxAge = SESSION_DAYS * 86400) {
  return `sid=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function readCookie(req, name) {
  const raw = req.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return null;
}

export async function currentUser(req, env) {
  const token = readCookie(req, "sid");
  if (!token || token.length > 80) return null;
  const row = await env.DB.prepare(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ? AND u.banned = 0`
  )
    .bind(await sha256(token), now())
    .first();
  return row || null;
}

export async function endSession(req, env) {
  const token = readCookie(req, "sid");
  if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
}
