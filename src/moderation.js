// Content checks for Premium custom code (and anything else that wants them).
//
// Two layers:
//  1. Local rules, always on: slurs and hate, sexual content, bullying and threats, doxxing
//     (phone numbers, addresses, IPs, "dox" talk), scams and fake-virus pages, witchcraft and
//     occult content, and dangerous links (IP loggers, link shorteners, adult sites, executables).
//     Text is normalised first so tricks like "k.y.s", "n1gg3r" or zero-width characters
//     don't get past.
//  2. Llama Guard on Workers AI (env.AI), which catches what word lists miss. If it can't be
//     reached, the local rules still apply.
//
// checkContent() returns a list of problems in plain words; an empty list means it's fine.

// Slurs are stored encoded so the source file doesn't read as a list of them.
const decode = (b) => atob(b).split(",");
// Matched even with spaces, dots or other characters between the letters.
const SLURS_SQUASHED = decode("bmlnZ2VyLG5pZ2dhLGZhZ2dvdCxzYW5kbmlnZ2VyLHBvcmNobW9ua2V5LGppZ2Fib28sdG93ZWxoZWFkLHJhZ2hlYWQsemlwcGVyaGVhZCxraWtlLGNoaW5nY2hvbmc=");
// Matched as whole words only (they appear inside harmless words like "raccoon").
const SLURS_WORD = decode("ZmFnLGZhZ3MscmV0YXJkLHJldGFyZHMscmV0YXJkZWQsY2hpbmssZ29vayxzcGljLHNwaWNzLHdldGJhY2ssYmVhbmVyLGNvb24sY29vbnMsdHJhbm55LHRyYW5uaWVzLGR5a2UscGFraSxuZWdybyxzaGVtYWxlLHRhcmJhYnk=");

const PHRASES = {
  hate: [
    "heil hitler", "sieg heil", "white power", "white pride", "1488", "14 words", "race war", "gas the jews", "subhuman",
    "white supremacy", "white supremacist", "kkk", "ku klux", "go back to your country", "hitler was right",
    "holocaust never happened", "inferior race",
  ],
  sexual: [
    "porn", "porno", "pornhub", "nsfw", "nude", "nudes", "naked", "sex", "sexting", "onlyfans", "fansly", "hentai", "xxx",
    "boobs", "tits", "titties", "dick pic", "dick pics", "cock", "pussy", "cum", "horny", "milf", "rule34", "rule 34", "r34",
    "fetish", "blowjob", "handjob", "anal", "erotic", "erotica", "escort", "18+", "send pics", "lewd", "lewds", "thot",
  ],
  bullying: [
    "kys", "kill yourself", "kill urself", "kill your self", "neck yourself", "end yourself", "hang yourself", "drink bleach",
    "go die", "you should die", "u should die", "hope you die", "hope u die", "nobody likes you", "nobody likes u",
    "everyone hates you", "everyone hates u", "you are worthless", "ur worthless", "you're worthless", "youre worthless",
    "ugly loser", "fat loser", "kill you", "kill u", "i will find you", "shoot up", "bomb threat", "school shooting",
  ],
  doxxing: [
    "dox", "doxx", "doxxed", "doxed", "doxxing", "doxing", "home address", "lives at", "his address", "her address",
    "their address", "real name is", "ip address is", "ip is", "swat", "swatted", "swatting", "leaked info", "irl info",
  ],
  scam: [
    "virus detected", "your computer is infected", "your device is infected", "your pc is infected", "call microsoft",
    "microsoft support", "call this number", "free robux", "free nitro", "free vbucks", "free v bucks", "nitro giveaway",
    "seed phrase", "recovery phrase", "send your password", "enter your password", "verify your account",
    "account will be deleted", "claim your prize", "you have won", "you won a", "double your", "crypto giveaway",
    "download this to", "disable your antivirus", "turn off antivirus", "token grabber", "cookie logger",
  ],
  witchcraft: [
    "witch", "witches", "witchcraft", "wicca", "wiccan", "warlock", "sorcery", "sorcerer", "black magic", "dark magic",
    "love spell", "love spells", "cast a spell", "casting spells", "spell casting", "spellcasting", "spellbook", "grimoire",
    "put a curse", "curse you", "hex you", "occult", "satan", "satanic", "satanism", "hail satan", "lucifer", "luciferian",
    "baphomet", "pentagram", "ouija", "seance", "necromancy", "necromancer", "summon demons", "summoning demons",
    "demon summoning", "voodoo", "hoodoo", "tarot", "divination", "sigil", "sigils", "coven", "blood ritual", "ritual sacrifice",
  ],
};
const REASONS = {
  hate: "Hate speech, slurs or racism aren't allowed.",
  sexual: "Sexual or NSFW content isn't allowed.",
  bullying: "Bullying, threats or telling people to hurt themselves isn't allowed.",
  doxxing: "Personal information (doxxing) isn't allowed.",
  scam: "Scam or fake-virus content isn't allowed.",
  witchcraft: "Witchcraft, occult or satanic content isn't allowed.",
  links: "One of your links goes somewhere that isn't allowed.",
  ai: "Our safety check flagged this content.",
};
// Occult symbols (pentagrams, inverted cross, sigils).
const OCCULT_CHARS = /[⛤-⛧⸸\u{1F52F}]/u;

const LEET = { "0": "o", "1": "i", "!": "i", "|": "i", "3": "e", "4": "a", "@": "a", "5": "s", "$": "s", "7": "t", "+": "t", "8": "b", "9": "g" };

// Lowercase, fold look-alike letters, drop zero-width characters, undo leetspeak.
export function normalise(text) {
  let t = String(text || "").normalize("NFKC").toLowerCase();
  t = t.replace(/[­​-‏⁠-⁤﻿͏᠎]/g, "");
  t = t.normalize("NFKD").replace(/[̀-ͯ]/g, ""); // é -> e
  // Cyrillic and Greek letters that look Latin.
  const fold = { "а": "a", "е": "e", "о": "o", "р": "p", "с": "c", "у": "y", "х": "x", "і": "i", "ј": "j", "ѕ": "s", "к": "k", "м": "m", "т": "t", "н": "h", "в": "b", "α": "a", "ο": "o", "ι": "i", "κ": "k", "ν": "v", "ρ": "p", "τ": "t", "υ": "u" };
  t = t.replace(/[Ͱ-ӿ]/g, (c) => fold[c] || c);
  return t;
}
const unleet = (t) => t.replace(/[0134578!|@$+9]/g, (c) => LEET[c] || c);
const lettersRun = (w) => w.split("").map((c) => (/[a-z]/.test(c) ? `${c}+` : c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))).join("");

const WORD_RES = {};
for (const [cat, list] of Object.entries(PHRASES)) {
  WORD_RES[cat] = new RegExp(`(?<![a-z0-9])(?:${list.map((p) => lettersRun(p).replace(/ /g, "[\\s._*-]*")).join("|")})(?![a-z0-9])`, "i");
}
const SLUR_WORD_RE = new RegExp(`(?<![a-z])(?:${SLURS_WORD.map(lettersRun).join("|")})(?![a-z])`);
const SLUR_SQUASH_RE = new RegExp(SLURS_SQUASHED.map(lettersRun).join("|"));

// Doxxing patterns, run on the original text (numbers matter here).
const DOX = [
  /(?<![\w.])\+?\d[\d\s().-]{8,16}\d(?![\w.])/, // phone numbers (checked for 10+ digits below)
  /\b\d{3}-\d{2}-\d{4}\b/, // US social security numbers
  /(?<![\w.v])(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}(?![\w.])/i, // IPv4 addresses (not v1.2.3.4)
  /\b\d{1,5}\s+(?:[a-z]+\s+){1,3}(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|court|ct|way|place|pl|terrace|circle|cir|highway|hwy)\b\.?/i, // street addresses
  /\b(?:lat(?:itude)?|coords?)\b[\s:=]*-?\d{1,3}\.\d{3,}/i, // GPS coordinates
];

function localText(raw) {
  const problems = new Set();
  const norm = normalise(raw);
  const plain = unleet(norm);
  const squashed = plain.replace(/[^a-z]/g, "");
  // "k y s" / "k.y.s": join runs of single letters.
  const joined = plain.replace(/(?<![a-z])([a-z])[\s._*-]+(?=[a-z](?![a-z]))/g, "$1");
  if (SLUR_SQUASH_RE.test(squashed) || SLUR_WORD_RE.test(plain) || SLUR_WORD_RE.test(norm)) problems.add(REASONS.hate);
  for (const cat of Object.keys(PHRASES)) {
    // Phrases with digits (1488, 18+) are matched before leetspeak is undone.
    if (WORD_RES[cat].test(plain) || WORD_RES[cat].test(norm) || WORD_RES[cat].test(joined)) problems.add(REASONS[cat]);
  }
  if (OCCULT_CHARS.test(raw)) problems.add(REASONS.witchcraft);
  for (const re of DOX) {
    const m = re.exec(norm);
    if (!m) continue;
    if (re === DOX[0] && m[0].replace(/\D/g, "").length < 10) continue;
    problems.add(REASONS.doxxing);
  }
  return [...problems];
}

// ---- links

const BAD_HOSTS = [
  // IP loggers
  "grabify.link", "iplogger.org", "iplogger.com", "iplogger.ru", "iplogger.co", "2no.co", "yip.su", "blasze.com", "blasze.tk",
  "ps3cfw.com", "lovebird.guru", "trulove.guru", "dateing.club", "otherhalf.life", "shrekis.life", "datasig.io", "datauth.io",
  "headshot.monster", "gaming-at-my.best", "progaming.monster", "yourmy.monster", "screenshare.host", "imageshare.best",
  "screenshot.best", "gamingfun.me", "catsnthing.com", "fortnitechat.site", "fortnight.space", "stopify.co", "leancoding.co",
  "freegiftcards.co", "joinmy.site", "curiouscat.club", "bmwforum.co", "canadianlumberjacks.online", "ipgrabber.ru",
  "iplis.ru", "02ip.ru", "ezstat.ru", "whatstheirip.com", "hondachat.com", "bvog.com", "youramonkey.com", "linkify.me",
  "spylink.net", "canarytokens.com", "canarytokens.org", "webhook.site", "requestbin.net", "pipedream.net", "ngrok.io", "ngrok-free.app",
  // Link shorteners hide where a link really goes
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "v.gd", "ow.ly", "cutt.ly", "rb.gy", "shorturl.at", "tiny.cc", "rebrand.ly",
  "bl.ink", "short.io", "s.id", "t.ly", "tr.im", "buff.ly", "adf.ly", "shorte.st", "ouo.io", "linkvertise.com", "link-to.net",
  "boost.ink", "sub2unlock.com", "lnk.to", "qr.ae", "u.to", "clck.ru",
  // Adult sites
  "pornhub.com", "xvideos.com", "xnxx.com", "xhamster.com", "onlyfans.com", "fansly.com", "chaturbate.com", "redtube.com",
  "youporn.com", "spankbang.com", "rule34.xxx", "e621.net", "nhentai.net", "hentaihaven.xxx", "stripchat.com", "cam4.com",
  "manyvids.com", "f95zone.to", "motherless.com", "erome.com",
];
const BAD_HOST_WORDS = /(?:^|[.-])(?:grabify|iplogger|ipgrab|iplog|porn|xxx|hentai|nsfw|onlyfans|free-?robux|free-?nitro|discord-?gift|dlscord|disc0rd|discorcl|steamcommunlty|steamcommunity-[a-z0-9]+|rob1ox|roblox-?login)(?:[.-]|$)/i;
const BAD_FILE = /\.(?:exe|scr|bat|cmd|com|vbs|vbe|js|jse|wsf|wsh|ps1|psm1|hta|lnk|msi|msp|jar|reg|cpl|pif|dll|sys|iso|img|vhd)$/i;
const BAD_TLD = /\.(?:xxx|porn|sex|adult|zip|mov)$/i;

export function checkLink(href) {
  const v = String(href || "").trim();
  if (/^mailto:/i.test(v)) return "";
  if (v.startsWith("/")) return BAD_FILE.test(v.split(/[?#]/)[0]) ? "Links can't point to program files." : "";
  let u;
  try { u = new URL(v); } catch { return "A link couldn't be read."; }
  const host = u.hostname.toLowerCase().replace(/\.$/, "");
  if (u.username || u.password) return "Links can't have a login in them (a common phishing trick).";
  if (host.startsWith("xn--") || host.includes(".xn--")) return `${host}: look-alike (punycode) domains aren't allowed.`;
  if (/^\d+(\.\d+){3}$/.test(host) || host.startsWith("[")) return "Links can't go to a bare IP address.";
  if (BAD_HOSTS.some((h) => host === h || host.endsWith("." + h))) return `${host} isn't allowed (IP loggers, link shorteners and adult sites are blocked).`;
  if (BAD_HOST_WORDS.test(host)) return `${host} isn't allowed.`;
  if (BAD_TLD.test(host)) return `${host} isn't allowed.`;
  if (BAD_FILE.test(decodeURIComponent(u.pathname))) return "Links can't point to program files (.exe, .bat, .scr and similar).";
  // The link text after the domain can hide words too (e.g. /free-robux-generator).
  const pathProblems = localText(decodeURIComponent(u.pathname + " " + u.search).replace(/[\/_?=&+-]+/g, " ")).filter((p) => p !== REASONS.doxxing);
  if (pathProblems.length) return pathProblems[0];
  return "";
}

// ---- AI check

// Llama Guard 3 hazard codes we block: violent crimes, sex crimes, child exploitation,
// privacy (doxxing), weapons of mass harm, hate, self-harm and sexual content.
const AI_BLOCK = { S1: "violence", S3: "sex crimes", S4: "child safety", S7: "private information", S9: "weapons", S10: "hate", S11: "self-harm", S12: "sexual content" };

async function aiCheck(env, text) {
  if (!env.AI || !text.trim()) return { problems: [], checked: false };
  try {
    const out = await env.AI.run("@cf/meta/llama-guard-3-8b", {
      messages: [{ role: "user", content: text.slice(0, 6000) }],
    });
    const r = out?.response ?? out;
    let safe, cats = [];
    if (typeof r === "string") {
      safe = !/^\s*unsafe/i.test(r);
      cats = (r.match(/S\d{1,2}/g) || []);
    } else {
      safe = r?.safe !== false;
      cats = r?.categories || [];
    }
    if (safe) return { problems: [], checked: true };
    const hits = cats.map((c) => String(c).match(/S\d{1,2}/)?.[0]).filter((c) => AI_BLOCK[c]);
    if (!hits.length) return { problems: [], checked: true };
    return { problems: [`${REASONS.ai} (${[...new Set(hits.map((c) => AI_BLOCK[c]))].join(", ")})`], checked: true };
  } catch (e) {
    return { problems: [], checked: false };
  }
}

// text: all visible text (and alt/title text, CSS content). links: hrefs. Returns { problems, aiChecked }.
export async function checkContent(env, { text = "", links = [] }) {
  const problems = new Set(localText(text));
  for (const l of links) {
    const p = checkLink(l);
    if (p) problems.add(p);
  }
  const ai = await aiCheck(env, text);
  for (const p of ai.problems) problems.add(p);
  return { problems: [...problems], aiChecked: ai.checked };
}
