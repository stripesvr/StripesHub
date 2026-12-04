// Checks in-place navigation: profile sub pages (hub-nav.js) and site pages (site-nav.js).
// node tools/test-nav.mjs [base]
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = process.argv[2] || "http://localhost:8790";
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const port = 9800 + Math.floor(Math.random() * 100);
const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${port}`, "--user-data-dir=" + join(tmpdir(), "nav-" + Date.now()), "--mute-audio", "about:blank"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));
const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ev = async (expr) => (await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true })).result.result.value;

// ---- profile sub pages
await send("Page.navigate", { url: base + "/stripes" });
await wait(3000);
await ev(`localStorage.setItem("stripes_sub_stripes","1"); 1`);
await send("Page.reload");
await wait(3000);
await ev(`document.getElementById("overlay-screen").click(); document.querySelector("audio").muted = true; 1`);
await wait(600);
await ev(`document.querySelector('a.row[href="/stripesadb.html"]').click(); 1`);
await wait(1500);
console.log("sub page:", await ev(`JSON.stringify({ url: location.pathname, inSub: document.querySelector(".page").classList.contains("in-sub"), title: document.querySelector(".subview .title")?.textContent, rows: document.querySelectorAll(".subview .row").length, music: !!document.querySelector("audio") })`));
await ev(`history.back(); 1`);
await wait(1200);
console.log("after back:", await ev(`JSON.stringify({ url: location.pathname, inSub: document.querySelector(".page").classList.contains("in-sub"), links: document.querySelectorAll("#menu-links .row").length })`));

// ---- site pages
await send("Page.navigate", { url: base + "/" });
await wait(3000);
await ev(`document.querySelector('.nav a[href="/leaderboard"]').click(); 1`);
await wait(1800);
console.log("leaderboard in place:", await ev(`JSON.stringify({ url: location.pathname, title: document.title, h1: document.querySelector("h1")?.textContent })`));
await ev(`document.querySelector('.nav a[href="/pricing"]').click(); 1`);
await wait(1800);
console.log("pricing in place:", await ev(`JSON.stringify({ url: location.pathname, title: document.title, navScripts: document.querySelectorAll('script[src*="site-nav"]').length })`));
await ev(`history.back(); 1`);
await wait(1800);
console.log("back:", await ev(`JSON.stringify({ url: location.pathname, title: document.title })`));
await ev(`document.querySelector('.nav a[href="/login"]')?.click(); 1`);
await wait(1800);
console.log("login in place:", await ev(`JSON.stringify({ title: document.title, form: !!document.getElementById("auth-form") })`));

ws.close();
edge.kill();
