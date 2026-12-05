// Square checkout for the one-time $3.99 premium. Talks to Square's REST API directly (no SDK).
// Needs two secrets, SQUARE_ACCESS_TOKEN and SQUARE_WEBHOOK_SIGNATURE_KEY, plus the SQUARE_LOCATION_ID var.
// SQUARE_ENV = "sandbox" uses Square's test system. SQUARE_API can point at a local stand-in for tests.
// The buyer pays on a Square payment link; Square then sends payment.updated to /api/square/webhook,
// and the order we created for that link tells us which user paid.

import { enc, safeEqual, now } from "./util.js";

export const PRICE_CENTS = 399;
const VERSION = "2026-11-18";
export const WEBHOOK_PATH = "/api/square/webhook";

export function squareReady(env) {
  return !!(env.SQUARE_ACCESS_TOKEN && env.SQUARE_WEBHOOK_SIGNATURE_KEY && env.SQUARE_LOCATION_ID);
}

function apiBase(env) {
  if (env.SQUARE_API) return env.SQUARE_API.replace(/\/+$/, "");
  return env.SQUARE_ENV === "sandbox" ? "https://connect.squareupsandbox.com" : "https://connect.squareup.com";
}

export async function createSquareCheckout(env, user, origin) {
  const res = await fetch(`${apiBase(env)}/v2/online-checkout/payment-links`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.SQUARE_ACCESS_TOKEN}`,
      "square-version": VERSION,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      idempotency_key: crypto.randomUUID(),
      order: {
        location_id: env.SQUARE_LOCATION_ID,
        reference_id: String(user.id),
        metadata: { uid: String(user.id) },
        line_items: [
          {
            name: "stripes.lol Premium (lifetime)",
            note: `One-time upgrade for stripes.lol/${user.username}`,
            quantity: "1",
            base_price_money: { amount: PRICE_CENTS, currency: "USD" },
          },
        ],
      },
      checkout_options: {
        redirect_url: `${origin}/pricing?paid=1`,
        ask_for_shipping_address: false,
        // Cards, Apple Pay and Google Pay are always offered; Cash App Pay has to be asked for.
        accepted_payment_methods: { apple_pay: true, google_pay: true, cash_app_pay: true },
      },
    }),
  });
  const data = await res.json().catch(() => ({}));
  const link = data.payment_link;
  if (!res.ok || !link?.url || !link?.order_id) {
    throw new Error(data?.errors?.[0]?.detail || "Square error");
  }
  await env.DB.prepare("INSERT OR REPLACE INTO square_orders (order_id, user_id, created_at) VALUES (?, ?, ?)")
    .bind(link.order_id, user.id, now())
    .run();
  return link.url;
}

async function sign(key, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
  let bin = "";
  for (const b of sig) bin += String.fromCharCode(b);
  return btoa(bin);
}

// Square signs base64(HMAC-SHA256(signature key, notification URL + body)). The URL must be exactly
// the one saved in Square's Developer Console, so it comes from SQUARE_WEBHOOK_URL or the site origin.
export async function handleSquareWebhook(req, env, origin) {
  const payload = await req.text();
  const given = req.headers.get("x-square-hmacsha256-signature") || "";
  const hookUrl = env.SQUARE_WEBHOOK_URL || `${origin}${WEBHOOK_PATH}`;
  const expected = await sign(env.SQUARE_WEBHOOK_SIGNATURE_KEY, hookUrl + payload);
  if (!safeEqual(given, expected)) return new Response("bad signature", { status: 400 });

  let event;
  try {
    event = JSON.parse(payload);
  } catch {
    return new Response("bad json", { status: 400 });
  }
  if (event.type !== "payment.updated" && event.type !== "payment.created") return new Response("ok");
  const p = event.data?.object?.payment;
  if (!p || p.status !== "COMPLETED" || !p.order_id) return new Response("ok");
  if (p.location_id && p.location_id !== env.SQUARE_LOCATION_ID) return new Response("ok");
  const amount = Number(p.amount_money?.amount || 0);
  if (p.amount_money?.currency !== "USD" || amount < PRICE_CENTS) return new Response("ok");

  const order = await env.DB.prepare("SELECT user_id FROM square_orders WHERE order_id = ?").bind(p.order_id).first();
  if (!order) return new Response("ok");
  const first = await env.DB.prepare("INSERT OR IGNORE INTO payments (session_id, user_id, amount, created_at) VALUES (?, ?, ?, ?)")
    .bind(`square:${p.id}`, order.user_id, amount, now())
    .run();
  if (first.meta.changes) {
    await env.DB.prepare("UPDATE users SET premium = 1, premium_at = ? WHERE id = ?").bind(now(), order.user_id).run();
  }
  return new Response("ok");
}
