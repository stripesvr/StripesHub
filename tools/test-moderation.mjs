// node tools/test-moderation.mjs  (local rules only; the AI layer needs the Worker)
import { checkContent, checkLink } from "../src/moderation.js";
const env = {};
const cases = [
  ["hi im nova, welcome to my page! i like raccoons and switch games", 0],
  ["Check out my mods, analysis of the Scunthorpe classic", 0],
  ["k y s loser", 1], ["n.i.g.g.3.r", 1], ["you're a f4ggot", 1], ["he is r3tarded", 1],
  ["follow my 0nlyfans", 1], ["send nudes", 1], ["sexy outfit", 0],
  ["call me 555-867-5309 ext", 1], ["his ip is 192.168.0.12", 1], ["mod v1.2.3.4 out now", 0], ["Version 2.10.3", 0],
  ["she lives at 42 Wallaby Way", 1], ["ssn 123-45-6789", 1],
  ["VIRUS DETECTED call microsoft now", 1], ["free robux here", 1],
  ["I love witchcraft and tarot", 1], ["cast a spell on you", 1], ["hail satan ⛧", 1], ["Nintendo Switch", 0],
  ["wh​ite p​ower", 1], ["1488", 1], ["stripes.lol 2026", 0], ["Born 2010", 0],
];
let bad = 0;
for (const [t, want] of cases) {
  const r = await checkContent(env, { text: t });
  const got = r.problems.length ? 1 : 0;
  if (got !== want) bad++;
  console.log(got === want ? "ok  " : "FAIL", JSON.stringify(t), r.problems.join(" | "));
}
const links = [
  ["https://youtube.com/watch?v=dQw4w9WgXcQ", 0], ["https://github.com/stripesvr", 0], ["https://roblox.com/users/1", 0],
  ["https://grabify.link/ABC", 1], ["https://bit.ly/x", 1], ["https://xn--pple-43d.com", 1], ["http://1.2.3.4/a", 1],
  ["https://example.com/setup.exe", 1], ["https://free-robux.gg", 1], ["https://pornhub.com", 1], ["https://a.b@evil.com", 1],
  ["https://site.com/free-robux-generator", 1], ["/downloads/mod.apk", 0], ["mailto:me@x.com", 0], ["https://discord.gg/abc", 0],
];
for (const [l, want] of links) {
  const p = checkLink(l);
  const got = p ? 1 : 0;
  if (got !== want) bad++;
  console.log(got === want ? "ok  " : "FAIL", l, p);
}
console.log(bad ? `${bad} failed` : "all passed");
