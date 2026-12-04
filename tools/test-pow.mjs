// Checks the sign-up proof-of-work hash in assets/app/auth.js against Node's sha256, and times it.
import fs from "node:fs";
import { createHash } from "node:crypto";

const src = fs.readFileSync(new URL("../assets/app/auth.js", import.meta.url), "utf8");
const m = src.match(/var WORKER = (\[[\s\S]*?\])\.join/);
const code = eval(m[1]).join("\n");
const h0 = new Function(code.replace(/onmessage=[\s\S]*$/, "") + "return h0;")();

for (const s of ["", "abc", "1700000000.abcDEF123456.0123456789abcdef0123456789abcdef:12345", "x".repeat(200)]) {
  const want = parseInt(createHash("sha256").update(s).digest("hex").slice(0, 8), 16);
  if (h0(s) !== want) throw new Error("hash mismatch for length " + s.length);
}
const c = "1700000000.abcDEF123456.0123456789abcdef0123456789abcdef:";
const t = Date.now();
let tries = 0;
for (let k = 0; k < 5; k++) for (let i = 0; ; i++) { tries++; if (h0(c + k + "_" + i) >>> 14 === 0) break; }
console.log("hash ok; 5 solves at 18 bits:", Date.now() - t, "ms,", tries, "hashes");
