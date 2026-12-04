// Sign-up spam protection, no third-party captcha needed.
//
// 1. Proof of work: the sign-up page asks for a signed challenge, and the browser has to find a
//    number that makes sha256(challenge:number) start with BITS zero bits. That's a second of
//    work for one person, but makes thousands of accounts expensive for a script.
// 2. The challenge is tied to the visitor's network, only lives 20 minutes, can be used once,
//    and has to be at least 3 seconds old (a person has to type a name and password).
// 3. A hidden form field that only bots fill in.
// 4. No sign-ups from hosting / VPN / proxy networks (where bots run).
// 5. Per-network limits (3 an hour, 5 a day) and a site-wide limit (120 an hour).
// 6. Turnstile on top, when TURNSTILE_SECRET is set.

import { hmac, safeEqual, networkOf, clientIp, now, allow, randomId, enc } from "./util.js";
import { looksLikeHosting } from "./views.js";

export const BITS = 18;
const MIN_AGE = 3;
const MAX_AGE = 20 * 60;

export async function challenge(req, env) {
  const t = now();
  const r = randomId(12);
  const sig = (await hmac(env.VIEW_SECRET, `pow|${t}|${r}|${networkOf(clientIp(req))}`)).slice(0, 32);
  return { challenge: `${t}.${r}.${sig}`, bits: BITS };
}

function zeroBits(bytes) {
  let n = 0;
  for (const b of bytes) {
    if (b === 0) { n += 8; continue; }
    return n + Math.clz32(b) - 24;
  }
  return n;
}

// Returns an error message, or "" when the sign-up may go ahead.
export async function checkSignup(req, env, body) {
  const ip = clientIp(req);
  const net = networkOf(ip);

  if (body.website) return "Sign-up failed. Try again.";
  if (looksLikeHosting(req)) return "Sign-ups from VPNs, proxies and servers are blocked. Turn your VPN off and try again.";

  const parts = String(body.pow || "").split(".");
  const nonce = String(body.nonce || "");
  if (parts.length !== 3 || !/^\d{1,12}$/.test(nonce)) return "Your browser didn't finish the sign-up check. Press the button again.";
  const [t, r, sig] = parts;
  const expected = (await hmac(env.VIEW_SECRET, `pow|${t}|${r}|${net}`)).slice(0, 32);
  if (!safeEqual(sig, expected)) return "The sign-up check expired. Press the button again.";
  const age = now() - Number(t);
  if (age < MIN_AGE) return "That was fast. Wait a second and try again.";
  if (age > MAX_AGE) return "The sign-up check expired. Press the button again.";
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(`${body.pow}:${nonce}`)));
  if (zeroBits(digest) < BITS) return "The sign-up check failed. Press the button again.";

  // Single use: a second sign-up with the same challenge is refused (before counting it).
  if (!(await allow(env, `pow:${r}`, 1, MAX_AGE * 2))) return "The sign-up check was already used. Press the button again.";
  if (!(await allow(env, `signup-all`, 120, 3600))) return "Sign-ups are busy right now. Try again in a bit.";
  if (!(await allow(env, `signup:${net}`, 3, 3600))) return "Too many accounts from your network. Try again in an hour.";
  if (!(await allow(env, `signup-day:${net}`, 5, 86400))) return "Too many accounts from your network. Try again tomorrow.";

  if (env.TURNSTILE_SECRET) {
    const form = new FormData();
    form.append("secret", env.TURNSTILE_SECRET);
    form.append("response", String(body.turnstile || ""));
    form.append("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    if (!(await res.json()).success) return "The human check failed. Try again.";
  }
  return "";
}

