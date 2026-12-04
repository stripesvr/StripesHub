// Captures the screenshots shown tilted on the home page (assets/app/shots/*.png).
// Needs a running local worker (wrangler dev on :8790) and Microsoft Edge.
// Usage: node tools/shots.mjs <username> <password> <outDir>
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [user, pass, out] = process.argv.slice(2);
const BASE = "http://localhost:8790";
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
mkdirSync(out, { recursive: true });

const login = await fetch(BASE + "/api/login", {
  method: "POST",
  headers: { "content-type": "application/json", origin: BASE },
  body: JSON.stringify({ username: user, password: pass }),
});
const sid = /sid=([^;]+)/.exec(login.headers.get("set-cookie") || "")?.[1];
if (!sid) throw new Error("login failed");

const profile = join(tmpdir(), "stripes-shots-" + Date.now());
const edge = spawn(EDGE, ["--headless=new", "--remote-debugging-port=9333", "--user-data-dir=" + profile, "--mute-audio", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));
const targets = await (await fetch("http://127.0.0.1:9333/json")).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

await send("Network.enable");
await send("Network.setCookie", { name: "sid", value: sid, domain: "localhost", path: "/", secure: true, httpOnly: true });

async function shot(url, w, h, file, prep = "") {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
  await send("Page.navigate", { url });
  await wait(3500);
  if (prep) { await send("Runtime.evaluate", { expression: prep, awaitPromise: true }); await wait(1800); }
  const r = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(out, file), Buffer.from(r.result.data, "base64"));
  console.log("saved", file);
}

const enter = "(async()=>{const a=document.getElementById('bg-audio');if(a)a.muted=true;const o=document.getElementById('overlay-screen');if(o)o.click();await new Promise(r=>setTimeout(r,500));if(a)a.pause();document.querySelectorAll('.hub-edit').forEach(e=>e.remove());})()";
await shot(BASE + "/dashboard#overview", 1360, 860, "dashboard.png");
await shot(BASE + "/stripes", 390, 760, "page-stripes.png", enter + ";localStorage.setItem('stripes_sub_stripes','1')");
await shot(BASE + "/stripes", 390, 760, "page-stripes.png", enter);
ws.close();
edge.kill();
await wait(800);
try { rmSync(profile, { recursive: true, force: true }); } catch {}
