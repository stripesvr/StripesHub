// Uploads a font and a badge icon, then checks the profile page uses them.
// node tools/test-media.mjs <base> <user> <pass> <fontFile> <imageFile>
import { readFileSync } from "node:fs";
import { basename } from "node:path";

const [base, user, pass, fontPath, imgPath] = process.argv.slice(2);
const H = { origin: base };
const login = await fetch(base + "/api/login", { method: "POST", headers: { ...H, "content-type": "application/json" }, body: JSON.stringify({ username: user, password: pass }) });
const sid = /sid=([^;]+)/.exec(login.headers.get("set-cookie") || "")?.[1];
const C = { ...H, cookie: "sid=" + sid };

async function upload(path, kind, type) {
  const data = readFileSync(path);
  const start = await (await fetch(base + "/api/upload/start", { method: "POST", headers: { ...C, "content-type": "application/json" }, body: JSON.stringify({ name: basename(path), size: data.length, type, kind }) })).json();
  if (!start.id) return start;
  for (let n = 0; n < start.chunks; n++) await fetch(`${base}/api/upload/${start.id}/${n}`, { method: "PUT", headers: C, body: data.subarray(n * start.chunk, (n + 1) * start.chunk) });
  return (await fetch(`${base}/api/upload/${start.id}/finish`, { method: "POST", headers: C })).json();
}

const font = await upload(fontPath, "font", "");
console.log("font upload", font);
const badge = await upload(imgPath, "badge", "image/png");
console.log("badge upload", badge);
const bad = await upload(imgPath, "font", "image/png");
console.log("png as font (should fail)", bad.error);

const me = await (await fetch(base + "/api/me", { headers: C })).json();
console.log("theme font:", me.theme.font, "fontFile:", me.theme.fontFile === font.id, "badgeFile:", me.theme.badgeFile === badge.id);
// Give the custom badge some text so it shows.
await fetch(base + "/api/profile", { method: "POST", headers: { ...C, "content-type": "application/json" }, body: JSON.stringify({ display_name: me.user.display_name, bio: me.user.bio, avatar: me.user.avatar, links: me.links, theme: { ...me.theme, badge: "modder" } }) });
const html = await (await fetch(`${base}/${user}`)).text();
console.log("page @font-face:", html.includes(`@font-face{font-family:"PageFont";src:url("/m/${font.id}")`));
console.log("page badge img:", html.includes(`<img src="/m/${badge.id}"`));
console.log("page has no link line:", !html.includes('class="hub-handle"'));
console.log("UID hover on name:", /hero-title uid" data-uid="UID \d+"/.test(html));
const f = await fetch(`${base}/m/${font.id}`);
console.log("font served as", f.status, f.headers.get("content-type"));
