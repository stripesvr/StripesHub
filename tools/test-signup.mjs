// Checks the sign-up spam protection against a running worker: node tools/test-signup.mjs [base]
import { createHash } from "node:crypto";

const base = process.argv[2] || "http://127.0.0.1:8790";
const H = { origin: base, "content-type": "application/json" };
const post = async (body) => {
  const r = await fetch(base + "/api/signup", { method: "POST", headers: H, body: JSON.stringify(body) });
  return `${r.status} ${(await r.json()).error || "ok"}`;
};
const solve = async () => {
  const ch = await (await fetch(base + "/api/signup/challenge")).json();
  const shift = 32 - ch.bits;
  for (let i = 0; ; i++) {
    const h = createHash("sha256").update(`${ch.challenge}:${i}`).digest();
    if (h.readUInt32BE(0) >>> shift === 0) return { pow: ch.challenge, nonce: String(i) };
  }
};
const name = () => "t" + Math.random().toString(36).slice(2, 10);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

console.log("no check      ", await post({ username: name(), password: "password123" }));
let s = await solve();
console.log("too fast      ", await post({ username: name(), password: "password123", ...s }));
s = await solve();
await wait(3200);
console.log("wrong nonce   ", await post({ username: name(), password: "password123", pow: s.pow, nonce: "1" }));
console.log("honeypot      ", await post({ username: name(), password: "password123", ...s, website: "http://spam" }));
console.log("valid         ", await post({ username: name(), password: "password123", ...s }));
console.log("reused check  ", await post({ username: name(), password: "password123", ...s }));
for (let i = 0; i < 3; i++) {
  const t = await solve();
  await wait(3100);
  console.log("again " + (i + 2) + "       ", await post({ username: name(), password: "password123", ...t }));
}
