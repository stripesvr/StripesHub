// Stripe Checkout for the one-time $3.99 premium. Talks to Stripe's REST API directly (no SDK).
// Needs two secrets: STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET. Without them checkout is off.

import { hmac, safeEqual, now } from "./util.js";

export const PRICE_CENTS = 399;

export function checkoutReady(env) {
  return !!(env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET);
}

export async function createCheckout(env, user, origin) {
  const form = new URLSearchParams({
    mode: "payment",
    success_url: `${origin}/pricing?paid=1`,
    cancel_url: `${origin}/pricing`,
    client_reference_id: String(user.id),
    "metadata[uid]": String(user.id),
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(PRICE_CENTS),
    "line_items[0][price_data][product_data][name]": "stripes.lol Premium (lifetime)",
    "line_items[0][price_data][product_data][description]": `One-time upgrade for stripes.lol/${user.username}`,
  });
  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, "content-type": "application/x-www-form-urlencoded" },
    body: form,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || "Stripe error");
  return data.url;
}

// Verifies the Stripe-Signature header, then grants premium for a paid checkout.
export async function handleWebhook(req, env) {
  const payload = await req.text();
  const header = req.headers.get("stripe-signature") || "";
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")).filter((p) => p.length === 2));
  const sigs = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  const t = Number(parts.t);
  if (!t || Math.abs(now() - t) > 300) return new Response("stale", { status: 400 });
  const expected = await hmac(env.STRIPE_WEBHOOK_SECRET, `${t}.${payload}`);
  if (!sigs.some((s) => safeEqual(s, expected))) return new Response("bad signature", { status: 400 });

  const event = JSON.parse(payload);
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object;
    const uid = Number(s.metadata?.uid || s.client_reference_id);
    if (s.payment_status === "paid" && uid && s.amount_total >= PRICE_CENTS) {
      const first = await env.DB.prepare("INSERT OR IGNORE INTO payments (session_id, user_id, amount, created_at) VALUES (?, ?, ?, ?)")
        .bind(s.id, uid, s.amount_total, now())
        .run();
      if (first.meta.changes) {
        await env.DB.prepare("UPDATE users SET premium = 1, premium_at = ? WHERE id = ?").bind(now(), uid).run();
      }
    }
  }
  return new Response("ok");
}
