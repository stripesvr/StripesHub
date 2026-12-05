import { esc, fmtSize, fmtNum } from "./util.js";
import { FONTS, ICONS, BACKGROUNDS } from "./theme.js";

// Bump when app CSS/JS changes so browsers fetch the new files.
const V = "20261214h";

const FONT_CSS = "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap";

const svgi = (d, fill = false) =>
  `<svg viewBox="0 0 24 24" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${d}</svg>`;

export const ICON_SVG = {
  link: svgi('<path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/>'),
  email: svgi('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  eye: svgi('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  dl: svgi('<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>'),
  file: svgi('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'),
  flag: svgi('<path d="M4 21V4"/><path d="M4 4h12l-2 4 2 4H4"/>'),
  crown: svgi('<path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z"/>', true),
  gem: svgi('<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21 8 9l4-6 4 6-4 12"/>'),
  users: svgi('<circle cx="9" cy="8" r="4"/><path d="M2 21c1-4 3.5-6 7-6s6 2 7 6"/><path d="M17 4a4 4 0 0 1 0 8"/><path d="M19 15c2 1 3 3 3 6"/>'),
  check: svgi('<path d="M20 6 9 17l-5-5"/>'),
  pin: svgi('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  work: svgi('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>'),
  cal: svgi('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  vol: svgi('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
};

// Default icon for the custom badge when no icon is uploaded.
const BADGE_ICONS = {
  star: svgi('<path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>', true),
  bolt: svgi('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', true),
  heart: svgi('<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>', true),
  flame: svgi('<path d="M12 22c4 0 7-2.8 7-6.8 0-3.7-2.6-6-4-8.7-.6 2-1.6 3-3 3.5.4-3-1-6-3.5-8 .2 3.5-4.5 7-4.5 12.2C4 18.8 7.6 22 12 22z"/>', true),
  music: svgi('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
  code: svgi('<path d="m8 6-6 6 6 6M16 6l6 6-6 6"/>'),
  game: svgi('<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r=".8" fill="currentColor"/><circle cx="18" cy="13.5" r=".8" fill="currentColor"/>'),
  check: svgi('<path d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-.9 2.8.9 2.9-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7.9-2.9-.9-2.8 2.5-1.7.9-2.9 3 .2z" fill="currentColor" stroke="none"/><path d="m8.5 12 2.4 2.4 4.6-4.8" stroke="#000" stroke-opacity=".55"/>'),
  skull: svgi('<path d="M12 2a8 8 0 0 0-8 8c0 3 1.5 5 3 6v3h10v-3c1.5-1 3-3 3-6a8 8 0 0 0-8-8z"/><circle cx="9" cy="11" r="1.6" fill="currentColor"/><circle cx="15" cy="11" r="1.6" fill="currentColor"/><path d="M10 19v2M14 19v2"/>'),
  moon: svgi('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>', true),
};

// Brand colours for the "brand" social icon style.
const BRAND_COLORS = {
  youtube: "#ff0000", discord: "#5865f2", spotify: "#1ed760", instagram: "#e4405f", x: "#ffffff", tiktok: "#ffffff",
  telegram: "#26a5e4", soundcloud: "#ff5500", paypal: "#2a7fff", github: "#ffffff", twitch: "#9146ff", roblox: "#ffffff",
  steam: "#ffffff", snapchat: "#fffc00", reddit: "#ff4500", kick: "#53fc18", meta: "#0081fb", cashapp: "#00d632",
  venmo: "#3d95ce", kofi: "#ff5e5b", patreon: "#ff424d", applemusic: "#fa243c", playstation: "#3c6fe0", bluesky: "#1185fe",
  threads: "#ffffff", facebook: "#1877f2", pinterest: "#e60023", linkedin: "#0a66c2", whatsapp: "#25d366", signal: "#3a76f0",
  gitlab: "#fc6d26", bitcoin: "#f7931a", ethereum: "#a1a1ff", litecoin: "#a6a9aa", email: "#ffffff",
};

// The stripes.lol mark: a bold, tilted candy cane with diagonal red stripes.
export const LOGO = `<svg class="logo-mark" viewBox="0 0 24 24" aria-hidden="true"><defs><pattern id="sls" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><rect width="1.7" height="3.4" fill="#e3122b"/></pattern><linearGradient id="slg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfcfd4"/></linearGradient><mask id="slm"><path d="M7.6 21.4 12.2 8.6a4.2 4.2 0 0 1 8.1 2.5l-.6 1.6" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></mask></defs><path d="M7.6 21.4 12.2 8.6a4.2 4.2 0 0 1 8.1 2.5l-.6 1.6" fill="none" stroke="#120607" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/><g mask="url(#slm)"><rect width="24" height="24" fill="url(#slg)"/><rect width="24" height="24" fill="url(#sls)"/></g><path d="M8.3 19.6 12.4 8.2" stroke="#fff" stroke-opacity=".45" stroke-width=".7" stroke-linecap="round" fill="none"/></svg>`;

export function linkIcon(icon) {
  const def = ICONS[icon] || ICONS.link;
  if (def.slug) {
    return `<span class="brand-icon" style="--icon:url('https://cdn.jsdelivr.net/npm/simple-icons@13/icons/${def.slug}.svg')"></span>`;
  }
  return ICON_SVG[icon] || ICON_SVG.link;
}

export function avatarUrl(avatar) {
  if (!avatar) return null;
  if (avatar.startsWith("/assets/")) return avatar;
  return `/m/${encodeURIComponent(avatar)}`;
}

function avatarTag(user, cls = "av") {
  const url = avatarUrl(user.avatar);
  const name = user.display_name || user.username;
  if (url) return `<img class="${cls}" src="${esc(url)}" alt="" loading="lazy">`;
  return `<span class="${cls} av-letter">${esc(name.slice(0, 1).toUpperCase())}</span>`;
}

const DISCORD = "https://discord.gg/2JjQejAbnU";

function nav(user) {
  const right = user
    ? `<a class="nav-dash" href="/dashboard">${avatarTag(user, "av")}Dashboard</a>`
    : `<a class="nav-dash solo" href="/login">Log in</a>`;
  return `<header class="nav">
  <a class="logo" href="/">${LOGO}stripes.lol</a>
  <nav class="nav-links"><a class="nav-link" href="${DISCORD}" target="_blank" rel="noopener">Discord</a><a class="nav-link" href="/leaderboard">Leaderboard</a><a class="nav-link" href="/pricing">Pricing</a><a class="nav-link" href="/compare">Compare</a>${user?.is_admin ? '<a class="nav-link" href="/admin">Admin</a>' : ""}</nav>
  ${right}
</header>`;
}

function footer() {
  return `<footer class="site-foot"><div class="wrap foot-line"><a class="logo" href="/">${LOGO.replace(/(sls|slg|slm)/g, "$1f")}stripes.lol</a><nav><a href="/leaderboard">Leaderboard</a><a href="/pricing">Pricing</a><a href="/compare">Compare</a><a href="/terms">Rules</a><a href="${DISCORD}" target="_blank" rel="noopener">Discord</a></nav><span>© ${new Date().getUTCFullYear()} stripes.lol</span></div></footer>`;
}

// Link previews are fetched by other sites, so pictures in them need the full address.
const SITE = "https://stripes.lol";
const abs = (u) => (typeof u !== "string" || !u ? SITE + "/assets/img/embed.png" : /^https?:\/\//i.test(u) ? u : SITE + (u.startsWith("/") ? u : "/" + u));

export function shell({ title, body, user, desc = "Feature-rich pages and file sharing on stripes.lol", scripts = [], bodyClass = "", head = "", image = "/assets/img/embed.png", withFooter = true, withNav = true }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#0b0b0c">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(abs(image))}">
<meta property="og:site_name" content="stripes.lol">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/assets/app/logo.svg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONT_CSS}">
<link rel="stylesheet" href="/assets/app/app.css?v=${V}">
${head}
<noscript><style>.reveal { opacity: 1 !important; transform: none !important; }</style></noscript>
</head>
<body class="${bodyClass}">
<div class="backdrop" aria-hidden="true"></div>
${withNav ? nav(user) : ""}
${body}
${withFooter ? footer() : ""}
${scripts.concat(withFooter ? [`/assets/app/fx.js?v=${V}`, `/assets/app/site-nav.js?v=${V}`] : []).map((s) => `<script src="${s}" defer></script>`).join("\n")}
</body>
</html>`;
}

function claimForm() {
  return `<form class="claim" action="/signup" method="get">
  <label class="input-prefix" aria-label="Pick your name"><span>stripes.lol/</span><input name="name" aria-label="Pick your name" placeholder="yourname" maxlength="20" pattern="[A-Za-z0-9_]{1,20}" title="Letters, numbers and underscores" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
  <button class="btn btn-primary" type="submit">Claim your page <span aria-hidden="true">→</span></button>
</form>`;
}

const FREE_PERKS = ["1 GB of file storage", "Up to 12 links", "Image or video background", "3 songs on your page", "7 fonts and 7 name effects", "Real view stats"];
const PREMIUM_PERKS = ["5 GB of file storage", "A built-in video library to search", "Your own HTML & CSS", "Every effect, intro and cursor trail", "25 links, 10 songs and click stats", "A gold name and Premium badge"];
const COMPARE = [
  ["Custom HTML & CSS", "", "yes"],
  ["Storage", "1 GB", "5 GB"],
  ["Picture or video background", "yes", "yes"],
  ["Built-in video library", "", "yes"],
  ["Links", "12", "25"],
  ["Songs on your page", "3", "10, shuffled"],
  ["Fonts", "7 + your own", "10 + your own"],
  ["Name effects", "7", "14"],
  ["Background effects", "5", "16"],
  ["Cursor trails", "3", "10"],
  ["Avatar rings", "2", "7"],
  ["3D tilt", "yes", "yes"],
  ["Typewriter lines", "2", "4"],
  ["Custom badge, enter text & tab title", "yes", "yes"],
  ["Badge icon", "", "yes"],
  ["Neon link buttons", "", "yes"],
  ["Views chart", "14 days", "30 days"],
  ["Link click stats", "", "yes"],
  ["Hide the stripes.lol tag", "", "yes"],
  ["Premium badge & gold leaderboard name", "", "yes"],
];

function plans(user, { ready, purchaseId } = {}) {
  const li = (t) => `<li>${ICON_SVG.check}<span>${t}</span></li>`;
  let premiumBtn;
  if (purchaseId) {
    if (user?.premium) premiumBtn = `<button class="btn btn-primary btn-block" disabled>You have Premium</button>`;
    else if (!user) premiumBtn = `<a class="btn btn-primary btn-block" href="/signup?next=premium">Sign up first</a>`;
    else if (!ready) premiumBtn = `<button class="btn btn-primary btn-block" disabled>Checkout opens soon</button>`;
    else premiumBtn = `<button class="btn btn-primary btn-block" id="${purchaseId}">Get Premium</button>`;
  } else {
    premiumBtn = `<a class="btn btn-primary btn-block" href="/pricing">See Premium</a>`;
  }
  return `<div class="plans">
  <div class="plan"><h3>Free</h3><p class="price">$0</p><p class="once">Free for good. No card needed.</p><p class="about">Everything you need for a great page.</p><p class="plus">Includes</p><ul>${FREE_PERKS.map(li).join("")}</ul><a class="btn btn-block" href="${user ? "/dashboard" : "/signup"}">${user ? "Open dashboard" : "Start for free"}</a></div>
  <div class="plan hot"><span class="tag">One-time</span><h3>${ICON_SVG.gem}Premium</h3><p class="price">$3.99 <small>once</small></p><p class="once">No subscription, ever.</p><p class="about">For when you want your page to go all out.</p><p class="plus">Everything in Free, plus</p><ul>${PREMIUM_PERKS.map(li).join("")}</ul>${premiumBtn}<p class="form-error" role="alert"></p></div>
</div>${purchaseId ? "" : `<p class="plans-more"><a href="/pricing#compare">Compare every feature <span aria-hidden="true">→</span></a></p>`}`;
}

// ---------- landing ----------

export function landingPage({ user, stats, top = [] }) {
  const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const DL = I('<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>');
  const LINK = I('<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>');
  const FEATURES = [
    [I('<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/>'), "Room for your builds", "1 GB free, 5 GB with Premium. Big files go up in chunks and download at full speed."],
    [I('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'), "Sub gate", "Ask visitors to open your channel before your links show."],
    [I('<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>'), "Honest views", "Bots, servers and VPN farms are filtered, so the leaderboard stays fair."],
    [I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'), "Live editor", "Change anything and watch your page update beside you. It saves itself."],
    [I('<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18"/>'), "Made to look like you", "Upload a picture or video background, then pick music, fonts, a cursor and colours. Premium adds a built-in video library."],
    [I('<path d="M12 3 4 7v6c0 4.4 3.4 7.6 8 8 4.6-.4 8-3.6 8-8V7l-8-4Z"/>'), "Badges and UIDs", "Write your own badge, and every account gets a permanent UID."],
  ];
  const facts = [[stats.users, "creators"], [stats.files, "files shared"], [stats.views, "page views"]].filter((f) => Number(f[0]) > 0);
  const people = top.length >= 4
    ? `<section class="home-sec" aria-labelledby="people-h">
    <div class="sec-head hx-rv"><h2 id="people-h">Pages people are sharing</h2><p>The most-viewed pages right now.</p></div>
    <div class="people hx-rv-group">${top.slice(0, 8).map((u) => `<a class="person hx-rv" href="/${esc(u.username)}">${avatarTag(u, "av")}<b class="uid-tip" data-uid="UID ${u.id}">${esc(u.display_name || u.username)}</b><small>${ICON_SVG.eye}${fmtNum(u.score)}</small></a>`).join("")}</div>
  </section>`
    : "";

  const WORDS = ["mods.", "tools.", "builds.", "shaders.", "configs."];
  const TICKER = ["APKs", "Mods", "Zips", "Tools", "Shaders", "Configs", "Texture packs", "Scripts", "Patches", "Builds", "Menus", "Loaders"];
  const tick = (list) => list.map((w) => `<span>${w}</span><i></i>`).join("");
  const body = `<main class="wrap">
  <section class="home-hero hx">
    <div class="hx-bg" aria-hidden="true">
      <div class="hx-grid"></div>
      <i class="hx-orb hx-o1"></i><i class="hx-orb hx-o2"></i><i class="hx-orb hx-o3"></i>
      <canvas class="hx-stars"></canvas>
      <div class="hx-spot"></div>
    </div>
    <div class="hx-copy">
      <a class="eyebrow hx-in" style="--i:0" href="/pricing"><b><i class="hx-dot"></i>New</b>A video library and 5 GB with Premium <span aria-hidden="true">→</span></a>
      <h1 class="hx-title">
        <span class="sr">Ship your mods. Share one link.</span>
        <span class="hx-line hx-in" style="--i:1" aria-hidden="true">Ship your <span class="hx-rot" data-words="${WORDS.join("|")}"><span class="hx-word">${WORDS[0]}</span></span></span>
        <span class="hx-line hx-in hx-shine" style="--i:2" aria-hidden="true">Share one link.</span>
      </h1>
      <p class="lede hx-in" style="--i:3">A page for your builds, links and socials, made for modders and developers.</p>
      <div class="hx-in" style="--i:4">${claimForm()}</div>
      ${facts.length ? `<ul class="home-facts hx-in" style="--i:5">${facts.map((f) => `<li><b data-to="${Number(f[0]) || 0}">${fmtNum(f[0])}</b> ${f[1]}</li>`).join("")}</ul>` : ""}
    </div>
    <div class="hx-stage" aria-hidden="true">
      <div class="mock hx-card">
        <div class="mock-av"><span>N</span></div>
        <b>nova</b><small>Quest mods and tools</small>
        <div class="mock-icons"><i></i><i></i><i></i></div>
        <div class="mock-row"><span>${DL}</span><div><b>Menu v2.4.1</b><small>apk · 48 MB</small><em class="mock-bar"><u></u></em></div></div>
        <div class="mock-row"><span>${DL}</span><div><b>Quest loader</b><small>zip · 312 MB</small></div></div>
        <div class="mock-row"><span>${LINK}</span><div><b>Discord</b><small>Join the server</small></div></div>
        <div class="mock-foot">${ICON_SVG.eye}<b class="hx-views">12,408</b> views</div>
      </div>
      <span class="hx-chip hx-c1">${ICON_SVG.eye}+1 view</span>
      <span class="hx-chip hx-c2">${DL}Menu v2.4.1 downloaded</span>
      <span class="hx-chip hx-c3">${LINK}Link copied</span>
    </div>
  </section>

  <div class="hx-ticker" aria-hidden="true">
    <div class="hx-track">${tick(TICKER)}${tick(TICKER)}</div>
  </div>

  <section class="home-sec" aria-labelledby="how-h">
    <div class="sec-head hx-rv"><h2 id="how-h">Live in under a minute</h2></div>
    <ol class="steps hx-rv-group">
      <li class="hx-rv"><h3>Claim your name</h3><p>It becomes <code>stripes.lol/you</code>, with a UID that never changes.</p></li>
      <li class="hx-rv"><h3>Add your stuff</h3><p>Drop in APKs, zips and tools, then add your links and socials.</p></li>
      <li class="hx-rv"><h3>Share one link</h3><p>Put it in your bio, your Discord or under your videos.</p></li>
    </ol>
  </section>

  <section class="home-sec" aria-labelledby="feat-h">
    <div class="sec-head hx-rv"><h2 id="feat-h">Everything a release needs</h2><p>Nothing it doesn't.</p></div>
    <ul class="features hx-rv-group">${FEATURES.map((f) => `<li class="hx-rv"><span class="f-ico">${f[0]}</span><h3>${f[1]}</h3><p>${f[2]}</p></li>`).join("")}</ul>
  </section>

  ${people}

  <section class="home-sec" id="plans" aria-labelledby="plans-h">
    <div class="sec-head hx-rv"><h2 id="plans-h">Free to start. $3.99 once for everything.</h2><p>No subscription, ever.</p></div>
    <div class="hx-rv">${plans(user)}</div>
  </section>

  <section class="home-final hx-final">
    <div class="hx-final-glow" aria-hidden="true"></div>
    <h2 class="hx-rv">Your next release needs a <span class="hx-grad">home</span></h2>
    <p class="hx-rv">Claim your name before someone else does.</p>
    <div class="hx-rv">${claimForm()}</div>
  </section>
</main>`;
  return shell({ title: "stripes.lol · pages and file hosting for modders & developers", desc: "Profile pages and 1 GB file hosting for modders and developers. Share your builds with one link.", body, user, bodyClass: "home-body", scripts: [`/assets/app/home.js?v=${V}`] });
}

// ---------- pricing ----------

export function pricingPage({ user, ready, payWith, paid }) {
  const cell = (v) => (v === "yes" ? `<span class="cmp-yes" role="img" aria-label="Included">${ICON_SVG.check}</span>` : v ? esc(v) : '<span class="cmp-no" role="img" aria-label="Not included">–</span>');
  const body = `<main class="wrap pr">
  <section class="page-head center">
    <h1>Simple pricing</h1>
    <p>Free for good. Pay $3.99 once to unlock every extra. No subscription.</p>
  </section>
  ${paid && !user?.premium ? '<p class="pill-ok">Payment received. Premium switches on once the payment is confirmed, usually within a minute. Refresh this page.</p>' : ""}
  ${plans(user, { ready, purchaseId: "buy" }).replace('class="plans"', 'class="plans center"')}

  <section class="pr-sec" id="compare" aria-labelledby="cmp-h">
    <h2 id="cmp-h">Compare plans</h2>
    <p class="vs-link"><a href="/compare">How we compare with other sites <span aria-hidden="true">→</span></a></p>
    <div class="cmp" role="table">
      <div class="cmp-row cmp-head" role="row"><span role="columnheader"><span class="sr">Feature</span></span><span role="columnheader">Free</span><span role="columnheader">${ICON_SVG.gem} Premium</span></div>
      ${COMPARE.map((r) => `<div class="cmp-row" role="row"><span role="rowheader">${esc(r[0])}</span><span role="cell">${cell(r[1])}</span><span role="cell">${cell(r[2])}</span></div>`).join("")}
    </div>
  </section>

  <section class="pr-sec pr-faq" aria-labelledby="faq-h">
    <h2 id="faq-h">Questions</h2>
    <details><summary>Is it really only $3.99?</summary><p>Yes. You pay once and keep Premium for as long as stripes.lol exists. There's no subscription and nothing renews.</p></details>
    <details><summary>Can I try the effects first?</summary><p>Yes. Open Effects in your dashboard and pick anything. You'll see it in your preview. It only goes live on your page once you have Premium.</p></details>
    <details><summary>Do I need Premium for a video background?</summary><p>No. Anyone can upload their own picture or video as a background. Premium adds a built-in library of free videos from Pixabay that you can search from Appearance in your dashboard. The one you pick is copied to your page, so it keeps working.</p></details>
    <details><summary>What happens to my files if I get Premium?</summary><p>Nothing moves. Your space just grows from 1 GB to 5 GB, and every file keeps its link.</p></details>
    <details><summary>How fast does it switch on?</summary><p>Usually within a minute of paying. Refresh your dashboard, and if it still isn't on after a few minutes, ask in our Discord.</p></details>
    <details><summary>How do I pay?</summary><p>Checkout is run by ${esc(payWith || "Square")}, so you can use a card, Apple Pay or Google Pay. stripes.lol never sees your card details.</p></details>
  </section>
</main>`;
  return shell({ title: "Pricing · stripes.lol", desc: "Free to start. $3.99 once unlocks everything on stripes.lol, with no subscription.", body, user, scripts: [`/assets/app/premium.js?v=${V}`] });
}
export const premiumPage = pricingPage;

// ---------- compare with other sites ----------
// Only what each site states on its own pricing page (checked December 2026). "" = not listed there.
const RIVALS = [
  ["guns.lol", "https://guns.lol/pricing"],
  ["feds.lol", "https://feds.lol/"],
  ["Linktree", "https://linktr.ee/s/pricing"],
];
const VERSUS = [
  ["Free plan", "yes", "yes", "yes", "yes"],
  ["Paid plan", "$3.99 once", "€7.99 once", "$8 once", "Monthly or yearly"],
  ["File host", "Free, 1 GB (5 GB with Premium)", "€4.99 add-on (images)", "", ""],
  ["Picture or video background", "Free", "", "Premium", ""],
  ["Background video only, nothing else on screen", "Free", "", "", ""],
  ["Music on your page", "Free (3 songs, 10 with Premium)", "", "yes", ""],
  ["Fonts", "7 free + upload your own", "Premium, or upload your own", "29 with Premium", ""],
  ["Background effects", "5 free, 16 with Premium", "yes", "10 with Premium", ""],
  ["Cursor effects", "3 free, 10 with Premium", "yes", "10 with Premium", ""],
  ["Typewriter text", "Free (2 lines, 4 with Premium)", "Premium", "Premium", ""],
  ["Your own HTML & CSS", "Premium", "", "", ""],
  ["Profile analytics", "Free views chart, click stats with Premium", "Free", "yes", "Basic free, more on paid plans"],
  ["Custom badge", "Text free, icon with Premium", "€8.99 add-on", "", ""],
  ["Log in with Discord + two-step codes", "Free", "", "", ""],
  ["Remove the site's branding", "Premium", "", "", "Top paid plan"],
];

export function comparePage({ user }) {
  const cell = (v, ours) =>
    v === "yes"
      ? `<span class="cmp-yes" role="img" aria-label="Yes">${ICON_SVG.check}</span>`
      : v
        ? `<span${ours ? ' class="vs-ours"' : ""}>${esc(v)}</span>`
        : '<span class="cmp-no" role="img" aria-label="Not listed">–</span>';
  const body = `<main class="wrap pr vs">
  <section class="page-head center">
    <h1>stripes.lol vs the rest</h1>
    <p>How we stack up against other link-in-bio sites. Everything here comes from each site's own pricing page.</p>
  </section>
  <div class="vs-scroll" tabindex="0" role="region" aria-label="Comparison table">
    <div class="cmp vs-table" role="table">
      <div class="cmp-row cmp-head" role="row"><span role="columnheader"><span class="sr">Feature</span></span><span role="columnheader" class="vs-us">stripes.lol</span>${RIVALS.map((r) => `<span role="columnheader">${esc(r[0])}</span>`).join("")}</div>
      ${VERSUS.map((r) => `<div class="cmp-row" role="row"><span role="rowheader">${esc(r[0])}</span>${r.slice(1).map((v, i) => `<span role="cell">${cell(v, i === 0)}</span>`).join("")}</div>`).join("")}
    </div>
  </div>
  <p class="vs-note">– means the site doesn't list it on its pricing page. It may still exist, so check with them. Checked December 2026: ${RIVALS.map((r) => `<a href="${r[1]}" target="_blank" rel="noopener nofollow">${esc(r[0])}</a>`).join(", ")}. stripes.lol isn't connected to any of these sites, and their names belong to their owners.</p>
  <div class="vs-cta"><a class="btn btn-primary" href="${user ? "/dashboard" : "/signup"}">${user ? "Open your dashboard" : "Make your page, free"}</a><a class="btn" href="/pricing">See pricing</a></div>
</main>`;
  return shell({ title: "Compare · stripes.lol", desc: "How stripes.lol compares with guns.lol, feds.lol and Linktree.", body, user });
}

// ---------- login / signup ----------

const DISCORD_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.4C.6 9 0 13.6.3 18.1a19.9 19.9 0 0 0 6 3l1.3-2a12.9 12.9 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12 0l.5.4c-.6.4-1.3.7-2 1l1.3 2a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.8-3.6-13.7ZM8.7 15.3c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4Zm6.6 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4Z"/></svg>';

export function authPage({ mode, user, name = "", turnstileKey, discord = false, discordName = "" }) {
  if (mode === "signup-discord") return discordSignupPage({ user, name, discordName });
  const signup = mode === "signup";
  const body = `<main class="narrow">
  <section class="card auth">
    <h1>${signup ? "Claim your name" : "Log in"}</h1>
    <p class="muted">${signup ? "Pick a name. It becomes your link." : "Welcome back."}</p>
    ${discord ? `<a class="btn btn-discord btn-block" href="/auth/discord">${DISCORD_ICON}Continue with Discord</a>
    <p class="auth-or"><span>or ${signup ? "pick a name and password" : "use your password"}</span></p>` : ""}
    <form id="auth-form" data-mode="${mode}" autocomplete="on">
      <label>Username
        <span class="input-prefix"><span>stripes.lol/</span><input name="username" aria-label="Username" value="${esc(name)}" placeholder="yourname" required maxlength="20" pattern="[A-Za-z0-9_]{1,20}" title="Letters, numbers and underscores" autocomplete="username" autocapitalize="none" spellcheck="false"></span>
      </label>
      <label>Password<input name="password" type="password" ${signup ? 'placeholder="At least 8 characters" ' : ""}required minlength="8" maxlength="200" autocomplete="${signup ? "new-password" : "current-password"}"></label>
      ${signup ? `<label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>` : ""}
      ${signup ? `<label class="claim-code" hidden>Owner claim code<input name="claim" autocomplete="off"></label>` : ""}
      ${signup && turnstileKey ? `<div class="cf-turnstile" data-sitekey="${esc(turnstileKey)}" data-theme="dark"></div>` : ""}
      <p class="form-error" role="alert"></p>
      <button class="btn btn-primary btn-block" type="submit">${signup ? "Create page" : "Log in"}</button>
    </form>
    <p class="muted small">${signup ? 'Already have a page? <a class="accent" href="/login">Log in</a>' : 'New here? <a class="accent" href="/signup">Sign up for free</a>'}</p>
    ${signup ? '<p class="muted small">By signing up you agree to the <a class="accent" href="/terms">rules</a>.</p>' : ""}
  </section>
</main>`;
  const head = signup && turnstileKey ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>' : "";
  return shell({ title: signup ? "Sign up · stripes.lol" : "Log in · stripes.lol", body, user, head, scripts: [`/assets/app/auth.js?v=${V}`] });
}

// Back from Discord with no page yet: Discord already proved who they are, so only a name is needed.
function discordSignupPage({ user, name, discordName }) {
  const body = `<main class="narrow">
  <section class="card auth">
    <p class="auth-badge">${DISCORD_ICON}<span>Signed in as <b>${esc(discordName || "your Discord")}</b></span></p>
    <h1>Claim your name</h1>
    <p class="muted">Pick a name. It becomes your link. You'll log in with Discord, and you can add a password later in Settings.</p>
    <form id="auth-form" data-mode="signup-discord" autocomplete="off">
      <label>Username
        <span class="input-prefix"><span>stripes.lol/</span><input name="username" aria-label="Username" value="${esc(name)}" placeholder="yourname" required maxlength="20" pattern="[A-Za-z0-9_]{1,20}" title="Letters, numbers and underscores" autocapitalize="none" spellcheck="false"></span>
      </label>
      <p class="form-error" role="alert"></p>
      <button class="btn btn-primary btn-block" type="submit">Create page</button>
    </form>
    <p class="muted small">Not you? <a class="accent" href="/auth/discord">Use another Discord</a></p>
    <p class="muted small">By signing up you agree to the <a class="accent" href="/terms">rules</a>.</p>
  </section>
</main>`;
  return shell({ title: "Sign up · stripes.lol", body, user, scripts: [`/assets/app/auth.js?v=${V}`] });
}

// ---------- dashboard / admin (filled in by script) ----------

export function dashboardPage({ user }) {
  const body = `<div class="ed" id="dash" data-user="${esc(user.username)}"><div class="ed-loading"><span></span><span></span><span></span></div></div>`;
  return shell({
    title: "Dashboard · stripes.lol",
    body,
    user,
    bodyClass: "ed-body",
    head: `<link rel="stylesheet" href="/assets/app/editor.css?v=${V}"><link rel="stylesheet" href="/assets/app/dash.css?v=${V}"><link rel="stylesheet" href="/assets/app/calm.css?v=${V}"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${Object.keys(FONTS).map((f) => "family=" + encodeURIComponent(f)).join("&")}&display=swap">`,
    scripts: [`/assets/app/editor.js?v=${V}`],
    withFooter: false,
    withNav: false,
  });
}

export function adminPage({ user }) {
  const body = `<main class="wrap" style="margin-top:40px" id="admin"><p class="muted">Loading…</p></main>`;
  return shell({ title: "Admin · stripes.lol", body, user, scripts: [`/assets/app/admin.js?v=${V}`], withFooter: false });
}

// ---------- leaderboard ----------

export function leaderboardPage({ user, rows, range }) {
  const list = rows
    .map(
      (u, i) => `<a class="trow${i < 3 ? " r" + (i + 1) : ""}${u.premium ? " prem" : ""}${user && user.id === u.id ? " me" : ""}" href="/${esc(u.username)}">
      <span class="rank">${i + 1}</span>
      <span class="who">${avatarTag(u, "av")}<span><b class="uid-tip" data-uid="UID ${u.id}">${esc(u.display_name || u.username)}</b>${u.premium ? `<span class="badge" role="img" aria-label="Premium" title="Premium">${ICON_SVG.gem}</span>` : ""}${user && user.id === u.id ? `<em class="you-tag">You</em>` : ""}<span>@${esc(u.username)}</span></span></span>
      <span class="score" data-count="${u.score}">${fmtNum(u.score)}</span></a>`
    )
    .join("");
  const body = `<main class="wrap lb">
  <section class="page-head">
    <h1>Leaderboard</h1>
    <p>The most-viewed pages ${range === "month" ? "this month" : "of all time"}. Only real visits count.</p>
    <div class="tabs"><a class="tab${range === "all" ? " on" : ""}"${range === "all" ? ' aria-current="page"' : ""} href="/leaderboard">All time</a><a class="tab${range === "month" ? " on" : ""}"${range === "month" ? ' aria-current="page"' : ""} href="/leaderboard?range=month">This month</a></div>
  </section>
  <div class="table"><div class="trow head"><span>#</span><span>Profile</span><span>Views</span></div>${list || '<div class="trow"><span></span><span class="muted">No views yet. Share your page to be first.</span><span></span></div>'}</div>
</main>`;
  return shell({ title: "Leaderboard · stripes.lol", desc: "The most viewed pages on stripes.lol.", body, user });
}

// ---------- file page ----------

export function filePage({ user, file, owner }) {
  const body = `<main class="narrow">
  <section class="card file-card">
    <div class="file-icon">${ICON_SVG.file}</div>
    <h1 style="overflow-wrap:anywhere">${esc(file.name)}</h1>
    <p class="muted fmeta-line"><span>${fmtSize(file.size)} · ${fmtNum(file.downloads)} ${file.downloads === 1 ? "download" : "downloads"}</span><span>uploaded by <a class="accent" href="/${esc(owner.username)}">@${esc(owner.username)}</a></span></p>
    <a class="btn btn-primary btn-block" href="/f/${esc(file.id)}/dl" rel="nofollow">${ICON_SVG.dl}Download</a>
    <p class="muted small">Files are uploaded by users. Only open files from people you trust.</p>
    <button type="button" class="link-btn small report" data-kind="file" data-target="${esc(file.id)}">${ICON_SVG.flag}Report this file</button>
  </section>
</main>`;
  return shell({ title: `${file.name} · stripes.lol`, desc: `${fmtSize(file.size)} file shared by @${owner.username} on stripes.lol`, body, user, scripts: [`/assets/app/report.js?v=${V}`] });
}

// ---------- profile ----------
// Every page is a copy of the stripes.lol hub: click to enter, rain (or your own background),
// music with beat lightning, avatar, title, an optional sub blocker, search and link rows.

const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
const EXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';
const SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
const SOCIAL_ICONS = new Set(Object.keys(ICONS).filter((k) => ICONS[k].slug || k === "email"));

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

// Every colour on a person's page is worked out from their three picks (accent, text,
// background), so the hub layout fits any palette. Used by assets/app/hub-base.css.
function themeVars(t) {
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, w) => a.map((v, i) => Math.round(v * (1 - w) + b[i] * w));
  const str = (c) => c.join(", ");
  const hex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
  const lum = (c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
  const white = [255, 255, 255];
  const acc = rgb(t.accent), txt = rgb(t.text), bg = rgb(t.bg);
  const surf = (k) => mix(mix(bg, acc, 0.08 * k), white, 0.03 * k);
  return [
    `--accent:${t.accent}`,
    `--accent-hover:${hex(mix(acc, white, 0.25))}`,
    `--acc-rgb:${str(acc)}`,
    `--on-accent:${lum(acc) > 0.45 ? hex(mix(bg, [0, 0, 0], 0.3)) : "#ffffff"}`,
    `--text:${t.text}`,
    `--text-bright:${hex(mix(txt, white, 0.5))}`,
    `--text-muted:${hex(mix(txt, bg, 0.28))}`,
    `--text-faint:${hex(mix(txt, bg, 0.5))}`,
    `--bg:${t.bg}`,
    `--bg-rgb:${str(bg)}`,
    `--surf-rgb:${str(surf(1))}`,
    `--surf2-rgb:${str(surf(2))}`,
    `--surf3-rgb:${str(surf(3))}`,
    `--surface:rgba(${str(surf(1))}, 0.58)`,
    `--surface-raised:rgba(${str(surf(2))}, 0.72)`,
    `--border:rgba(${str(acc)}, 0.14)`,
    `--border-strong:rgba(${str(acc)}, 0.3)`,
  ].join(";");
}

// ---------- Premium custom code ----------
// The HTML was cleaned and checked when it was saved (src/sanitize.js, src/moderation.js).
// It sits in a <template>, so stray closing tags can't break out into the rest of the page;
// custom.js copies it into place. The safety layer's !important rules beat anything the owner's
// CSS says, so the page can't be hidden from visitors and the report button always shows.
function customHead(c) {
  return `<style id="custom-css">${c.css}</style>
<style>@layer safety{
html,body{display:block!important;visibility:visible!important;opacity:1!important;content-visibility:visible!important;filter:none!important;clip-path:none!important;mask:none!important;-webkit-mask:none!important;transform:none!important;zoom:1!important;}
#sl-safe{all:initial!important;display:block!important;position:fixed!important;inset:auto 14px 14px auto!important;margin:0!important;padding:0!important;border:0!important;background:none!important;overflow:visible!important;opacity:1!important;visibility:visible!important;transform:none!important;filter:none!important;clip-path:none!important;pointer-events:auto!important;width:auto!important;height:auto!important;z-index:2147483647!important;}
.custom-zone{position:relative!important;}
}
.custom-zone{margin:18px 0;}
.custom-replace .hero,.custom-replace .section{display:none;}
</style>`;
}
function customBody(c) {
  return `<section class="custom-zone" aria-label="Custom content"></section>
<template id="custom-html">${String(c.html).replace(/<\/template/gi, "&lt;/template")}</template>`;
}

export function profilePage({ viewer, profile, theme, links, files, songs, ticket, preview = false, custom = null, turnstileKey, mediaUrl }) {
  const name = profile.display_name || profile.username;
  const avatar = avatarUrl(profile.avatar);
  const rgb = hexToRgb(theme.accent);

  let background = "";
  if (theme.background === "upload" && theme.bgFile) {
    const url = esc(mediaUrl(theme.bgFile));
    background = theme.bgIsVideo
      ? `<video class="bg-video" autoplay muted loop playsinline src="${url}" aria-hidden="true"${theme.bgSpeed !== 100 ? ` data-speed="${theme.bgSpeed}"` : ""}></video>`
      : `<img class="bg-video" src="${url}" alt="" aria-hidden="true">`;
  } else if (theme.background !== "rain") {
    background = `<div class="bg-video" aria-hidden="true"></div>`;
  } // "rain" (the owner's page only): site.js adds the rainy-night video itself

  const socials = links.filter((l) => SOCIAL_ICONS.has(l.icon));
  const rows = links.filter((l) => !SOCIAL_ICONS.has(l.icon));
  const internal = (u) => u.startsWith("/");
  const rowHtml = rows
    .map((l, i) => {
      const dl = l.icon === "download";
      const attrs = internal(l.url) ? "" : ' target="_blank" rel="noopener nofollow ugc"';
      return `<a class="row" href="${esc(l.url)}"${attrs} data-search="${esc((l.label + " " + l.desc).toLowerCase())}" style="--i:${i}">
  <span class="row-body"><span class="row-title">${esc(l.label)}</span>${l.desc ? `<span class="row-desc">${esc(l.desc)}</span>` : ""}</span>
  <span class="row-icon">${dl ? ICON_SVG.dl : internal(l.url) ? ARROW : EXT}</span></a>`;
    })
    .join("\n");
  const fileHtml = files
    .map(
      (f, i) => `<a class="row" href="/f/${esc(f.id)}" data-search="${esc(f.name.toLowerCase())}" style="--i:${rows.length + i}">
  <span class="row-body"><span class="row-title">${esc(f.name)}</span><span class="row-desc">${fmtSize(f.size)} file</span></span>
  <span class="row-icon">${ICON_SVG.dl}</span></a>`
    )
    .join("\n");
  const socialHtml = socials
    .map((l) => `<a class="hub-social" href="${esc(l.url)}" target="_blank" rel="noopener nofollow ugc" style="--brand:${BRAND_COLORS[l.icon] || "#fff"}" title="${esc(l.label)}" aria-label="${esc(l.label)}">${linkIcon(l.icon)}</a>`)
    .join("");

  const badges = [];
  if (profile.is_admin && theme.badgeOwner) badges.push(`<span class="hub-badge b-owner" title="stripes.lol owner">${ICON_SVG.crown}<span>Owner</span></span>`);
  if (profile.premium && theme.badgePremium) badges.push(`<span class="hub-badge b-premium" title="Premium member">${ICON_SVG.gem}<span>Premium</span></span>`);
  if (theme.badge) badges.push(`<span class="hub-badge b-custom">${theme.badgeFile ? `<img src="${esc(mediaUrl(theme.badgeFile))}" alt="">` : BADGE_ICONS.star}<span>${esc(theme.badge)}</span></span>`);

  const sub = theme.sub.enabled
    ? `<div class="sub-locker" id="subscription-modal">
    <h3>${esc(theme.sub.title)}</h3>
    <p>${esc(theme.sub.text)}</p>
    <a href="${esc(theme.sub.url)}" target="_blank" rel="noopener nofollow" class="btn btn-primary btn-block" id="subscribe-action-btn">1. ${esc(theme.sub.button)}</a>
    <p class="error-msg" id="locker-error" role="alert">Please complete step 1 before checking status!</p>
    <button class="btn btn-block" type="button" id="verify-action-btn">2. Check Verification</button>
  </div>`
    : "";

  const data = {
    user: profile.username,
    ticket,
    turnstile: turnstileKey || "",
    songs,
    lightning: theme.lightning,
    rgb,
    typewriter: theme.typewriter,
    sub: theme.sub.enabled,
    enter: theme.enter,
    preview,
    fx: { particles: theme.particles, trail: theme.trail, tilt: theme.tilt },
    track: !!profile.premium && !preview,
    intro: { style: theme.intro, text: theme.introText, speed: theme.introSpeed },
    tabAnim: theme.tabAnim,
    volume: theme.volume,
    bgSound: theme.bgSound && !!theme.bgIsVideo,
    bgSpeed: theme.bgSpeed,
    bgOnly: theme.bgOnly,
  };
  const customFont = theme.font === "custom" && theme.fontFile;
  const fontHref = customFont ? "" : `https://fonts.googleapis.com/css2?family=${encodeURIComponent(theme.font)}:wght@400;500;600;700&display=swap`;
  const fontFace = customFont ? `@font-face{font-family:"PageFont";src:url("${esc(mediaUrl(theme.fontFile))}");font-display:swap;}` : "";
  const desc = profile.bio ? profile.bio.slice(0, 150) : `${name} on stripes.lol`;
  const info = [];
  if (theme.location) info.push(`<span class="hub-chip chip-loc">${ICON_SVG.pin}<span>${esc(theme.location)}</span></span>`);
  if (theme.work) info.push(`<span class="hub-chip chip-work">${ICON_SVG.work}<span>${esc(theme.work)}</span></span>`);
  const joined = profile.created_at ? "Joined " + new Date(profile.created_at * 1000).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }) : "";
  if (theme.showJoined && joined) info.push(`<span class="hub-chip chip-joined">${ICON_SVG.cal}<span>${joined}</span></span>`);
  const banner = theme.bannerFile ? `<div class="hub-banner"><img src="${esc(mediaUrl(theme.bannerFile))}" alt="" draggable="false"></div>` : "";
  const cursorCss = theme.cursorFile ? `html,body,a,button,.row{cursor:url("${esc(mediaUrl(theme.cursorFile))}") 4 4, auto !important;}` : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="${theme.bg}">
<title>${theme.tabTitle ? esc(theme.tabTitle) : `${esc(name)} · stripes.lol/${esc(profile.username)}`}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(name)} · stripes.lol/${esc(profile.username)}">
<meta property="og:description" content="${esc(desc)}">
${avatar ? `<meta property="og:image" content="${esc(abs(avatar))}">` : ""}
<meta property="og:url" content="${SITE}/${esc(profile.username)}">
<meta property="og:site_name" content="stripes.lol">
<meta property="og:type" content="profile">
<meta name="twitter:card" content="summary">
<link rel="icon" href="${esc(avatar || "/assets/img/cat.png")}">
<link rel="stylesheet" href="/assets/app/hub-base.css?v=${V}">
${fontHref ? `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${fontHref}">` : ""}
<link rel="preconnect" href="https://cdn.jsdelivr.net">
<link rel="stylesheet" href="/assets/app/hub.css?v=${V}">
${turnstileKey ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" async defer></script>' : ""}
<style>
:root{${themeVars(theme)};--dim:${(theme.dim / 100).toFixed(2)};--card:${(theme.card / 100).toFixed(2)};--blur:${theme.blur}px;--font-sans:"${customFont ? "PageFont" : theme.font}",ui-sans-serif,system-ui,sans-serif;--row-radius:${theme.radius}px;--name-scale:${(theme.nameSize / 100).toFixed(2)};--av-scale:${(theme.avatarSize / 100).toFixed(2)};--accent2:${theme.accent2};--bg-blur:${theme.bgBlur}px;--vignette:${(theme.vignette / 100).toFixed(2)};--page-w:${(theme.width / 100).toFixed(2)};--gap:${(theme.gap / 100).toFixed(2)};}
${cursorCss}
${fontFace}
</style>
${custom ? customHead(custom) : ""}
</head>
<body class="intro hub${preview ? " preview" : ""} bg-${theme.background} fx-${theme.effect} av-${theme.avatarShape} rows-${theme.rowStyle} soc-${theme.socialStyle} align-${theme.align} ring-${theme.ring} layout-${theme.layout} intro-is-${theme.intro} fit-${theme.bgFit} ov-${theme.overlay} nw-${theme.nameWeight} nc-${theme.nameCase} la-${theme.linkAlign}${theme.textShadow ? " tshadow" : ""}${theme.bgOnly ? " bg-only" : ""}${theme.bannerFile ? " has-banner" : ""}${theme.motion ? "" : " no-motion"}${theme.glow && !theme.cursorFile ? "" : " no-glow"}${custom ? " has-custom custom-" + custom.mode : ""}">
${background}
<div class="hub-overlay" aria-hidden="true"></div>
<canvas id="lightning-canvas" aria-hidden="true"></canvas>
<audio id="bg-audio" preload="none"></audio>
${songs.length ? `<div class="dock"><button class="music-toggle" type="button" aria-pressed="false"><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="music-label">Music off</span></button><label class="vol" title="Volume">${ICON_SVG.vol}<input type="range" min="0" max="100" value="${theme.volume}" aria-label="Volume"></label></div>` : ""}
<div id="app">
<div class="intro-overlay" id="overlay-screen"><div class="intro-cta" id="enter-status">${esc(theme.enterText)}</div></div>
<div class="main-content" id="site-content">
<div class="page">
 <div class="hub-card">
  ${banner}
  <header class="hero">
    <div class="avatar-wrap">${avatar ? `<img class="avatar" src="${esc(avatar)}" alt="${esc(name)}">` : `<span class="avatar hub-letter">${esc(name.slice(0, 1).toUpperCase())}</span>`}</div>
    <h1 class="hero-title${theme.showUid ? ' uid" data-uid="UID ' + profile.id + '" tabindex="0' : ""}">${esc(name)}</h1>
    ${badges.length ? `<div class="hub-badges">${badges.join("")}</div>` : ""}
    ${theme.showLink ? `<p class="hub-handle">stripes.lol/${esc(profile.username)}</p>` : ""}
    ${theme.typewriter.length ? '<p class="hub-type"><span id="type"></span><i class="caret"></i></p>' : ""}
    ${profile.bio ? `<p class="hub-bio">${esc(profile.bio)}</p>` : ""}
    <div class="hub-info" data-joined="${esc(joined)}"${info.length ? "" : " hidden"}>${info.join("")}</div>
    ${socialHtml ? `<div class="hub-socials">${socialHtml}</div>` : ""}
  </header>
  ${custom ? customBody(custom) : ""}
  ${sub}
  <main class="section">
    ${theme.search && rows.length + files.length > 3 ? `<div class="search">${SEARCH}<input type="search" placeholder="Search links" aria-label="Search links" data-filter="#menu-links" autocomplete="off" spellcheck="false"><kbd>/</kbd></div><p class="empty" data-empty>Nothing matches that search.</p>` : ""}
    <nav class="list" id="menu-links"${theme.sub.enabled ? ' style="display:none"' : ""}>
${rowHtml}
${fileHtml}
    </nav>
  </main>
 </div>
  <footer class="hub-foot">
    ${theme.showViews ? `<span class="hub-views" title="Profile views">${ICON_SVG.eye}<b id="views">${fmtNum(profile.views)}</b> ${profile.views === 1 ? "view" : "views"}</span>` : "<span></span>"}
    <button class="hub-report report" type="button" data-kind="profile" data-target="${esc(profile.username)}" title="Report this page" aria-label="Report this page">${ICON_SVG.flag}</button>
  </footer>
</div>
</div>
</div>
${theme.hideTag && profile.premium ? "" : '<a class="hub-made" href="/">stripes.lol</a>'}
${viewer?.id === profile.id ? '<a class="hub-edit" href="/dashboard">Edit page</a>' : ""}
<script id="pdata" type="application/json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
<script src="/assets/js/site.js?v=${V}" defer></script>
${theme.glow && !theme.cursorFile ? `<script src="/assets/js/cursor.js?v=${V}" defer></script>` : ""}
<script src="/assets/app/hub-intro.js?v=${V}" defer></script>
<script src="/assets/app/hub-player.js?v=${V}" defer></script>
<script src="/assets/app/hub-nav.js?v=${V}" defer></script>
<script src="/assets/app/hub-fx.js?v=${V}" defer></script>
<script src="/assets/app/report.js?v=${V}" defer></script>
${custom ? `<script src="/assets/app/custom.js?v=${V}" defer></script>` : ""}
</body>
</html>`;
}

// ---------- misc ----------

export function messagePage({ user, title, text, status = "", action = null }) {
  const body = `<main class="narrow"><section class="card file-card">${status ? `<p class="big-status">${esc(status)}</p>` : ""}<h1>${esc(title)}</h1><p class="muted">${text}</p>${action ? `<a class="btn btn-primary" href="${esc(action.href)}">${esc(action.label)}</a><p class="msg-alt"><a class="link-btn" href="/">Back to home</a></p>` : `<a class="btn btn-primary" href="/">Back to home</a>`}</section></main>`;
  return shell({ title: `${title} · stripes.lol`, body, user });
}

export function termsPage({ user }) {
  const body = `<main class="rules wrap"><section class="prose">
<h1>Rules</h1>
<p class="muted">stripes.lol is for your own page and the files you have the right to share. Breaking these gets pages and files removed and accounts banned.</p>
<ul>
<li>No malware, stolen accounts, or anything meant to hurt people's devices or accounts.</li>
<li>No illegal content, no content sexualising minors, no gore, no hate.</li>
<li>No harassment or impersonation, and no posting other people's private info.</li>
<li>Don't bot your views. Fake views are filtered out, and repeat attempts can get you removed from the leaderboard.</li>
<li>Premium is a one-time $3.99 purchase and is tied to your account.</li>
</ul>
<p class="muted">See something that breaks these? Use the Report button (the flag) on the page or file.</p>
</section></main>`;
  return shell({ title: "Rules · stripes.lol", body, user });
}

export { FONTS };
