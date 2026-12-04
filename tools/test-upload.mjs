// Tests chunked uploads against a running worker: node tools/test-upload.mjs <base> <user> <pass> <sizeMB>
import { createHash, randomBytes } from "node:crypto";

const [base = "http://127.0.0.1:8790", user = "tester_1", pass = "password123", mb = "45"] = process.argv.slice(2);
const H = { origin: base };
const login = await fetch(base + "/api/login", { method: "POST", headers: { ...H, "content-type": "application/json" }, body: JSON.stringify({ username: user, password: pass }) });
const sid = /sid=([^;]+)/.exec(login.headers.get("set-cookie") || "")?.[1];
if (!sid) throw new Error("login failed: " + (await login.text()));
const C = { ...H, cookie: "sid=" + sid };
const api = async (method, path, body, raw) => {
  const r = await fetch(base + path, { method, headers: raw ? C : { ...C, "content-type": "application/json" }, body: raw ? body : body && JSON.stringify(body) });
  return { status: r.status, data: await r.json().catch(() => ({})) };
};

const size = Math.round(Number(mb) * 1024 * 1024);
const data = randomBytes(size);
const hash = createHash("sha256").update(data).digest("hex");

const start = await api("POST", "/api/upload/start", { name: "big test.bin", size, type: "application/octet-stream", kind: "file" });
console.log("start", start.status, start.data);
const { id, chunk, chunks } = start.data;
console.log("out of order", (await api("PUT", `/api/upload/${id}/1`, data.subarray(0, 10), true)).data);
for (let n = 0; n < chunks; n++) {
  const r = await api("PUT", `/api/upload/${id}/${n}`, data.subarray(n * chunk, Math.min(size, (n + 1) * chunk)), true);
  console.log("chunk", n, r.status, r.data);
}
console.log("finish", (await api("POST", `/api/upload/${id}/finish`)).data);

const dl = await fetch(`${base}/f/${id}/dl`);
const back = Buffer.from(await dl.arrayBuffer());
console.log("download", dl.status, back.length, "match:", createHash("sha256").update(back).digest("hex") === hash);

const tooBig = await api("POST", "/api/upload/start", { name: "huge.bin", size: 1100 * 1024 * 1024, type: "application/octet-stream", kind: "file" });
console.log("1.1 GB file", tooBig.status, tooBig.data.error);

console.log("delete", (await api("DELETE", `/api/files/${id}`)).data);
const gone = await fetch(`${base}/f/${id}/dl`);
console.log("after delete", gone.status);
