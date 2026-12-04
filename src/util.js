export const enc = new TextEncoder();

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });
}

export function fail(status, message, extra = {}) {
  return json({ error: message, ...extra }, status);
}

export function htmlResponse(body, status = 200, headers = {}) {
  return new Response(body, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
      ...headers,
    },
  });
}

const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function randomId(n = 10) {
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  let out = "";
  for (const b of bytes) out += ALPHABET[b % 62];
  return out;
}

export function hex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha256(str) {
  return hex(await crypto.subtle.digest("SHA-256", enc.encode(str)));
}

export async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
}

export function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function now() {
  return Math.floor(Date.now() / 1000);
}

export function day() {
  return new Date().toISOString().slice(0, 10);
}

export function month() {
  return new Date().toISOString().slice(0, 7);
}

export function clientIp(req) {
  return req.headers.get("cf-connecting-ip") || "0.0.0.0";
}

// IPv6 users get a new address easily, so they are grouped by their /64 network.
export function networkOf(ip) {
  if (ip.includes(":")) return ip.split(":").slice(0, 4).join(":") + "::/64";
  return ip;
}

export function fmtSize(n) {
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
  if (n < 1024 * 1024 * 1024) return (n / 1024 / 1024).toFixed(1) + " MB";
  return (n / 1024 / 1024 / 1024).toFixed(2) + " GB";
}

export function fmtNum(n) {
  return Number(n || 0).toLocaleString("en-US");
}

export function parseJson(text, fallback) {
  try {
    const v = JSON.parse(text);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

// Fixed-window counter: returns true while the key is under `max` hits per `windowSec`.
export async function allow(env, key, max, windowSec) {
  const w = Math.floor(now() / windowSec) * windowSec; // window start, in seconds
  const row = await env.DB.prepare(
    `INSERT INTO counters (key, window, count) VALUES (?1, ?2, 1)
     ON CONFLICT(key) DO UPDATE SET count = CASE WHEN window = ?2 THEN count + 1 ELSE 1 END, window = ?2
     RETURNING count`
  ).bind(key, w).first();
  return row.count <= max;
}

// Mutating requests must come from our own pages (blocks cross-site form posts).
export function sameOrigin(req) {
  const origin = req.headers.get("origin");
  const url = new URL(req.url);
  if (origin) return origin === url.origin;
  const site = req.headers.get("sec-fetch-site");
  return site === "same-origin" || site === "none";
}
