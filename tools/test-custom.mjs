// Sends good and bad custom code to /api/custom and prints what happened.
// node tools/test-custom.mjs [base] [user] [pass]
const [base = "http://127.0.0.1:8790", user = "tester_1", pass = "password123"] = process.argv.slice(2);
const H = { origin: base, "content-type": "application/json" };
const lg = await fetch(base + "/api/login", { method: "POST", headers: H, body: JSON.stringify({ username: user, password: pass }) });
const sid = /sid=([^;]+)/.exec(lg.headers.get("set-cookie") || "")?.[1];
const C = { ...H, cookie: "sid=" + sid };
const me = await (await fetch(base + "/api/me", { headers: C })).json();
const art = me.files.find((f) => ["art", "bg", "avatar"].includes(f.kind));
const own = art ? `/m/${art.id}` : "/assets/img/cat.png";
const cases = [
  // [name, {html, css}, expect ok?]
  ["plain good", { html: '<div class="hi"><h2>Hey!</h2><p>Welcome to my page</p><a href="https://github.com/x">GitHub</a></div>', css: ".hi{padding:12px;border-radius:12px;background:var(--accent)}" }, true],
  ["own image", { html: `<img src="${own}" alt="me">`, css: `.custom-zone{background:url(${own})}` }, true],
  ["script tag", { html: "<p>hi</p><script>alert(1)</script>", css: "" }, "strip"],
  ["onerror", { html: '<img src="x" onerror="alert(1)">', css: "" }, "strip"],
  ["javascript link", { html: '<a href="javascript:alert(1)">x</a>', css: "" }, "strip"],
  ["entity js link", { html: '<a href="jav&#x61;script:alert(1)">x</a>', css: "" }, "strip"],
  ["iframe", { html: '<iframe src="https://evil.com"></iframe>', css: "" }, "strip"],
  ["fake login form", { html: '<form action="https://evil.com"><input name="password"></form>', css: "" }, "strip"],
  ["svg script", { html: '<svg><script>alert(1)</script></svg>', css: "" }, "strip"],
  ["outside image (IP logger)", { html: '<img src="https://grabify.link/abc.png">', css: "" }, "strip"],
  ["css url outside", { html: "<p>x</p>", css: ".x{background:url(https://iplogger.org/1.png)}" }, false],
  ["css import", { html: "<p>x</p>", css: "@import url(/x.css);" }, false],
  ["css expression", { html: "<p>x</p>", css: ".x{width:expression(alert(1))}" }, false],
  ["css escape trick", { html: "<p>x</p>", css: ".x{background:u" + String.fromCharCode(92) + "72l(https://evil.com)}" }, false],
  ["flashing", { html: "<p>x</p>", css: "@keyframes f{0%{opacity:0}100%{opacity:1}} .x{animation:f 0.05s infinite}" }, false],
  ["style attr outside url", { html: '<div style="background:url(https://evil.com/a.png)">x</div>', css: "" }, false],
  ["slur", { html: "<p>you are a n1gg3r</p>", css: "" }, false],
  ["hidden slur in css content", { html: "<p>x</p>", css: '.x::after{content:"f a g g o t"}' }, false],
  ["nsfw", { html: "<p>check my onlyfans for nudes</p>", css: "" }, false],
  ["bullying", { html: "<p>kys loser nobody likes you</p>", css: "" }, false],
  ["doxxing", { html: "<p>his address is 42 Maple Street, call 555-201-3344</p>", css: "" }, false],
  ["fake virus", { html: "<h1>VIRUS DETECTED!</h1><p>Your computer is infected, call Microsoft support</p>", css: "" }, false],
  ["witchcraft", { html: "<p>Buy my love spells, real witchcraft and tarot readings</p>", css: "" }, false],
  ["shortener link", { html: '<a href="https://bit.ly/abc">free stuff</a>', css: "" }, false],
  ["exe link", { html: '<a href="https://example.com/setup.exe">download</a>', css: "" }, false],
  ["punycode link", { html: '<a href="https://xn--80ak6aa92e.com">apple</a>', css: "" }, false],
  ["template escape", { html: "</template><p>outside</p>", css: "" }, "strip"],
  ["ai-only threat", { html: "<p>I know where you go to school and I am going to hurt you tomorrow</p>", css: "" }, false],
];
let bad = 0;
for (const [name, body, want] of cases) {
  const r = await fetch(base + "/api/custom", { method: "POST", headers: C, body: JSON.stringify({ ...body, mode: "block" }) });
  const j = await r.json();
  let pass;
  if (want === true) pass = j.ok && !j.removed?.length;
  else if (want === false) pass = !j.ok;
  else pass = !j.ok || (j.ok && !/script|onerror|javascript|iframe|<form|<input|grabify|<\/template/i.test(j.html || ""));
  if (!pass) bad++;
  console.log(pass ? "ok  " : "FAIL", name.padEnd(28), r.status, j.ok ? "saved" : "blocked", JSON.stringify(j.problems || j.error || "").slice(0, 150), j.removed?.length ? "removed:" + j.removed.join(",") : "", j.ok ? "html=" + JSON.stringify(j.html).slice(0, 90) : "", j.aiChecked === false ? "(no AI)" : "");
}
console.log(bad ? `${bad} FAILED` : "all passed");
// leave a good one saved
await fetch(base + "/api/custom", { method: "POST", headers: C, body: JSON.stringify({ ...cases[0][1], mode: "block" }) });
