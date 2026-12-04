// Screenshots one page in headless Edge at a given size, at one or more scroll positions.
// Usage: node tools/snap.mjs <url> <width> <height> <outPrefix> [scrollY ...]
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [url, w = "1440", h = "900", out = "snap", ...ys] = process.argv.slice(2);
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const port = 9400 + Math.floor(Math.random() * 400);
const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${port}`, "--user-data-dir=" + join(tmpdir(), "snap-" + Date.now()), "--mute-audio", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));
const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

await send("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 700 });
await send("Page.navigate", { url });
await wait(3500);
for (const [i, y] of (ys.length ? ys : ["0"]).entries()) {
  await send("Runtime.evaluate", { expression: `window.scrollTo(0, ${y}); document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')); var o = document.getElementById('overlay-screen'); if (o && !o.classList.contains('hidden')) o.click(); var a = document.querySelector('audio'); if (a) a.muted = true;` });
  await wait(1500);
  const { result } = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
  writeFileSync(`${out}-${i}.jpg`, Buffer.from(result.data, "base64"));
}
ws.close();
edge.kill();
console.log("saved", ys.length || 1, "shots");
