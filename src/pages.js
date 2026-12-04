import { esc, fmtSize, fmtNum } from "./util.js";
import { FONTS, ICONS, BACKGROUNDS } from "./theme.js";

// Bump when app CSS/JS changes so browsers fetch the new files.
const V = "20261206c";

const FONT_CSS = "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap";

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
  <nav class="nav-links"><a class="nav-link" href="${DISCORD}" target="_blank" rel="noopener">Discord</a><a class="nav-link" href="/leaderboard">Leaderboard</a><a class="nav-link" href="/pricing">Pricing</a>${user?.is_admin ? '<a class="nav-link" href="/admin">Admin</a>' : ""}</nav>
  ${right}
</header>`;
}

function footer() {
  return `<footer class="wrap foot-line"><a class="logo" href="/">${LOGO}stripes.lol</a><nav><a href="/leaderboard">Leaderboard</a><a href="/pricing">Pricing</a><a href="/terms">Rules</a><a href="${DISCORD}" target="_blank" rel="noopener">Discord</a></nav><span>© ${new Date().getUTCFullYear()} stripes.lol</span></footer>`;
}

export function shell({ title, body, user, desc = "Feature-rich pages and file sharing on stripes.lol", scripts = [], bodyClass = "", head = "", image = "/assets/img/cat.png", withFooter = true, withNav = true }) {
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
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/assets/app/logo.svg">
<link rel="stylesheet" href="${FONT_CSS}">
<link rel="stylesheet" href="/assets/app/app.css?v=${V}">
${head}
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
  <label class="input-prefix" aria-label="Pick your name"><span>stripes.lol/</span><input name="name" placeholder="username" maxlength="20" pattern="[A-Za-z0-9_]{1,20}" autocomplete="off" spellcheck="false"></label>
  <button class="btn btn-primary btn-shine" type="submit">Claim <span aria-hidden="true">→</span></button>
</form>`;
}

const FREE_PERKS = ["1 GB storage, no file-size limit", "Your own background (image or video), up to 3 songs & a cursor", "7 fonts + your own, 7 name effects", "Snow & stars, sparkle trail, glow ring, 3D tilting buttons", "Typewriter lines, custom badge, enter text & tab title", "Sub gate on downloads", "Real view stats", "Up to 12 links"];
const PREMIUM_PERKS = ["Your own HTML & CSS: design the page any way you like", "Animated Premium badge", "All 6 background effects (rain, matrix, embers…)", "All 4 cursor trails", "Spin & pulse avatar rings", "Neon, glitch & wave name effects", "Neon link rows", "Link click stats + 30-day views", "Gold name on the leaderboard", "Up to 10 songs on shuffle", "Pixel and code fonts", "4 typewriter lines", "Badge with your own icon", "Hide the stripes.lol tag", "25 links"];
const COMPARE = [
  ["Custom HTML & CSS", "", "yes"],
  ["Storage", "1 GB", "1 GB"],
  ["Links", "12", "25"],
  ["Songs on your page", "3", "10, shuffled"],
  ["Fonts", "7 + your own", "10 + your own"],
  ["Name effects", "7", "9"],
  ["Background effects", "2", "6"],
  ["Cursor trails", "1", "4"],
  ["Avatar rings", "1", "3"],
  ["3D tilt", "yes", "yes"],
  ["Typewriter lines", "2", "4"],
  ["Custom badge, enter text & tab title", "yes", "yes"],
  ["Badge icon", "", "yes"],
  ["Neon link rows", "", "yes"],
  ["Views chart", "14 days", "30 days"],
  ["Link click stats", "", "yes"],
  ["Hide the stripes.lol tag", "", "yes"],
  ["Premium badge & gold leaderboard name", "", "yes"],
];

function plans(user, { ready, purchaseId } = {}) {
  const li = (t) => `<li>${ICON_SVG.check}${t}</li>`;
  let premiumBtn;
  if (purchaseId) {
    if (user?.premium) premiumBtn = `<button class="btn btn-primary btn-block" disabled>You have Premium</button>`;
    else if (!user) premiumBtn = `<a class="btn btn-primary btn-block" href="/signup">Sign up first</a>`;
    else if (!ready) premiumBtn = `<button class="btn btn-primary btn-block" disabled>Checkout opens soon</button>`;
    else premiumBtn = `<button class="btn btn-primary btn-block" id="${purchaseId}">Get Premium</button>`;
  } else {
    premiumBtn = `<a class="btn btn-primary btn-block" href="/pricing">See Premium</a>`;
  }
  return `<div class="plans">
  <div class="plan reveal"><h3>Free</h3><p class="price">$0</p><p class="about">Everything you need for a great page.</p><ul>${FREE_PERKS.map(li).join("")}</ul><a class="btn btn-primary btn-block" href="${user ? "/dashboard" : "/signup"}">${user ? "Open Dashboard" : "Start Free"}</a></div>
  <div class="plan hot reveal"><span class="tag">One-time</span><h3>${ICON_SVG.gem}Premium</h3><p class="price">$5 <small>once</small></p><p class="once">No subscription, ever.</p><p class="about">For when you want your page to go all out.</p><ul>${PREMIUM_PERKS.map(li).join("")}</ul>${premiumBtn}<p class="form-error" role="alert"></p></div>
</div>`;
}

// ---------- landing ----------

export function landingPage({ user, stats, top = [] }) {
  const num = (v) => `<b data-count="${Number(v) || 0}">${fmtNum(v)}</b>`;
  const I = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;
  const TAGS = ["Quest mods", "Mod menus", "APK releases", "Unity", "Unreal", "Roblox scripts", "ADB tools", "Discord bots", "Shaders", "Texture packs", "CLI tools", "Lua", "C#", "Rust", "Python", "Firmware tools", "Game servers", "Plugins"];
  const tagRow = TAGS.slice(0, 9).map((t) => `<span>${t}</span>`).join("");
  const tagRow2 = TAGS.slice(9).map((t) => `<span>${t}</span>`).join("");
  const DL = I('<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>');
  const DEMO = [
    { n: "nova", tag: "Quest mods", bg: "linear-gradient(160deg,#3b0d12,#120607 60%)", glow: "#ef4444", views: "12.4k", rows: [["Menu v2.4.1", "apk · 48 MB"], ["Loader", "zip · 312 MB"]], badge: "Premium" },
    { n: "kairo", tag: "Unity tools", bg: "linear-gradient(160deg,#1d1730,#0b0a12 60%)", glow: "#8b5cf6", views: "8.1k", rows: [["Shader pack", "zip · 92 MB"], ["Docs", "link"]], badge: "Dev" },
    { n: "vex", tag: "Roblox scripts", bg: "linear-gradient(160deg,#0f2620,#06100d 60%)", glow: "#22c55e", views: "21.7k", rows: [["Script hub", "lua · 2 MB"], ["Discord", "link"]], badge: "Premium" },
    { n: "rin", tag: "ADB tools", bg: "linear-gradient(160deg,#2a1a08,#100a04 60%)", glow: "#f59e0b", views: "5.3k", rows: [["Sideloader", "exe · 64 MB"], ["Source", "link"]], badge: "Dev" },
  ];
  const fanCard = (d, cls) => `<div class="lx-card ${cls}" style="--cbg:${d.bg};--glow:${d.glow}">
      <div class="lx-banner"></div>
      <div class="lx-av">${d.n[0].toUpperCase()}</div><b>${d.n}</b><small>${d.tag}</small>
      <span class="lp-pill ${d.badge === "Dev" ? "p-owner" : "p-prem"}">${d.badge === "Dev" ? ICON_SVG.crown : ICON_SVG.gem}${d.badge}</span>
      ${d.rows.map((r) => `<div class="lx-row"><span>${DL}</span><div><b>${r[0]}</b><small>${r[1]}</small></div></div>`).join("")}
      <div class="lx-views">${ICON_SVG.eye}${d.views} views</div>
    </div>`;
  const people = top.length >= 4
    ? `<section class="lx-people reveal"><p>Creators already shipping here</p><div class="lp-marquee"><div class="lp-track">${[...top, ...top, ...top, ...top]
        .slice(0, Math.max(8, top.length * 2))
        .map((u) => `<a class="lx-person" href="/${esc(u.username)}">${avatarTag(u, "av")}<b class="uid-tip" data-uid="UID ${u.id}">${esc(u.display_name || u.username)}</b><small>${ICON_SVG.eye}${fmtNum(u.score)}</small></a>`)
        .join("")
        .repeat(2)}</div></div></section>`
    : "";

  const body = `<main class="lp">
  <section class="lx-hero">
    <div class="lx-beams" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    <canvas class="lx-snow" id="snow" aria-hidden="true"></canvas>
    <div class="lx-spot" aria-hidden="true"></div>
    <div class="lx-fan lx-left" aria-hidden="true">${fanCard(DEMO[0], "c1")}${fanCard(DEMO[1], "c2")}</div>
    <div class="lx-fan lx-right" aria-hidden="true">${fanCard(DEMO[2], "c3")}${fanCard(DEMO[3], "c4")}</div>
    <div class="lx-center">
      <a class="lx-pill reveal" href="${DISCORD}" target="_blank" rel="noopener"><b>New</b>1 GB uploads for everyone ${ARROW}</a>
      <h1 class="reveal"><span class="lx-chrome">Ship your mods.</span><br><span class="lp-grad">Share one link.</span></h1>
      <p class="lx-lede reveal">Bio pages and file hosting built for modders and developers. Drop your builds, links and socials on one page that looks like you.</p>
      <div class="lx-claim reveal">${claimForm()}</div>
      <div class="lx-stats reveal">
        <span>${ICON_SVG.users}${num(stats.users)} creators</span>
        <span>${ICON_SVG.eye}${num(stats.views)} profile views</span>
        <span>${ICON_SVG.file}${num(stats.files)} files shared</span>
        <span>${ICON_SVG.gem}${num(stats.premium)} premium</span>
      </div>
    </div>
    <div class="lx-cue" aria-hidden="true"><i></i>scroll</div>
  </section>

  ${people}

  <section class="lx-for">
    <h2 class="reveal">stripes.lol is for <span class="lp-grad">builders</span></h2>
    <div class="lp-marquee"><div class="lp-track">${tagRow}${tagRow}</div></div>
    <div class="lp-marquee rev"><div class="lp-track">${tagRow2}${tagRow2}</div></div>
  </section>

  <section class="lp-section">
    <div class="lp-head reveal"><p class="lp-kicker">// features</p><h2>Everything a release needs.<br><span class="lp-dim">Nothing it doesn't.</span></h2></div>
    <div class="lp-bento">
      <article class="lp-tile t-wide reveal">
        <div class="lp-tile-copy"><h3>1 GB of storage. No file-size cap.</h3><p>Push a 900 MB build in one go. Big files are sent in chunks, resume on a bad connection, and stream back at full speed.</p></div>
        <div class="v-upload">
          <div class="v-file"><span class="v-ext">apk</span><div><b>menu-v2.4.1.apk</b><small>48.2 MB · 3 chunks</small></div><em>${ICON_SVG.check}</em></div>
          <div class="v-file f2"><span class="v-ext">zip</span><div><b>quest-loader.zip</b><small>312 MB · 16 chunks</small></div><div class="v-prog"><i></i></div></div>
          <div class="v-meter"><span>360 MB of 1 GB</span><div><i></i></div></div>
        </div>
      </article>
      <article class="lp-tile reveal">
        <div class="v-gate"><div class="v-lock">${I('<rect x="4" y="10" width="16" height="11" rx="2"/><path class="shackle" d="M8 10V7a4 4 0 0 1 8 0v3"/>')}</div><span class="v-sub">Subscribe to unlock</span></div>
        <div class="lp-tile-copy"><h3>Sub gate</h3><p>Downloads stay hidden until visitors open your channel. Set it up in ten seconds.</p></div>
      </article>
      <article class="lp-tile reveal">
        <div class="v-spark"><svg viewBox="0 0 200 70" preserveAspectRatio="none"><defs><linearGradient id="spk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ef4444" stop-opacity=".45"/><stop offset="1" stop-color="#ef4444" stop-opacity="0"/></linearGradient></defs><path class="area" d="M0 60 L20 52 L40 55 L60 40 L80 44 L100 30 L120 34 L140 20 L160 24 L180 10 L200 14 L200 70 L0 70Z" fill="url(#spk)"/><path class="line" d="M0 60 L20 52 L40 55 L60 40 L80 44 L100 30 L120 34 L140 20 L160 24 L180 10 L200 14" fill="none" stroke="#f87171" stroke-width="2.5"/></svg><span class="v-bot">${I('<path d="M18 6 6 18M6 6l12 12"/>')}bots filtered</span></div>
        <div class="lp-tile-copy"><h3>Views you can trust</h3><p>Signed view tickets, one per network a day, servers and VPN farms ignored. The leaderboard stays honest.</p></div>
      </article>
      <article class="lp-tile reveal">
        <div class="v-editor"><div class="v-side"><i></i><i></i><i></i><i></i></div><div class="v-phone"><span></span><b></b><i></i><i></i><i></i></div></div>
        <div class="lp-tile-copy"><h3>Live editor</h3><p>Change a colour, drag a link, swap the layout. Your page updates beside you and saves itself.</p></div>
      </article>
      <article class="lp-tile reveal">
        <div class="v-theme"><span style="--c:#ef4444"></span><span style="--c:#38bdf8"></span><span style="--c:#34d399"></span><span style="--c:#a78bfa"></span><span style="--c:#facc15"></span><span style="--c:#f472b6"></span></div>
        <div class="lp-tile-copy"><h3>Yours, down to the pixel</h3><p>Background video, music, cursor, fonts, badges, row styles, avatar shapes. Hover a name to see its UID.</p></div>
      </article>
      <article class="lp-tile t-wide t-code reveal">
        <div class="lp-tile-copy"><h3>Every page is its own little site</h3><p>Link rows, download rows and your files on one page. Sub pages open in place, so the music never stops.</p></div>
        <pre class="v-json"><span class="c">// stripes.lol/nova</span>
{
  <span class="k">"name"</span>: <span class="s">"nova"</span>,
  <span class="k">"uid"</span>: <span class="n">1284</span>,
  <span class="k">"badges"</span>: [<span class="s">"dev"</span>, <span class="s">"premium"</span>],
  <span class="k">"releases"</span>: <span class="n">3</span>,
  <span class="k">"theme"</span>: { <span class="k">"accent"</span>: <span class="s">"#ef4444"</span>, <span class="k">"rows"</span>: <span class="s">"glass"</span> }
}</pre>
      </article>
      <article class="lp-tile reveal">
        <div class="v-badges"><span class="lp-pill p-owner">${ICON_SVG.crown}Owner</span><span class="lp-pill p-prem">${ICON_SVG.gem}Premium</span><span class="lp-pill p-custom">${BADGE_ICONS.star}your badge</span><span class="v-uid">UID 1284</span></div>
        <div class="lp-tile-copy"><h3>Badges &amp; UIDs</h3><p>Upload your own badge icon, switch any badge off, and let people hover your name for your UID.</p></div>
      </article>
    </div>
  </section>

  <section class="lp-section">
    <div class="lp-head reveal"><p class="lp-kicker">// how it works</p><h2>Live in under a minute.</h2></div>
    <ol class="lp-steps">
      <li class="reveal"><span class="lp-n">01</span><h3>Claim your name</h3><p>Pick a handle. It becomes <code>stripes.lol/you</code> and gets a permanent UID.</p></li>
      <li class="reveal"><span class="lp-n">02</span><h3>Push your builds</h3><p>Drag in APKs, zips and tools. Add your socials, links and a sub gate.</p></li>
      <li class="reveal"><span class="lp-n">03</span><h3>Share one link</h3><p>Drop it in your bio, your Discord, your video description. Done.</p></li>
    </ol>
  </section>


  <section class="lp-section" id="plans">
    <div class="lp-head reveal"><p class="lp-kicker">// pricing</p><h2>Free to start. <span class="lp-grad">$5 once</span> for everything.</h2></div>
    ${plans(user)}
  </section>

  <section class="lp-final reveal">
    <div class="lp-final-logo" aria-hidden="true"><img src="/assets/app/logo.svg" alt=""></div>
    <h2>Your next release needs a home.</h2>
    <p>Claim your name before someone else does.</p>
    <div class="lx-claim">${claimForm()}</div>
  </section>
</main>`;
  return shell({ title: "stripes.lol · pages and file hosting for modders & developers", desc: "Profile pages and 1 GB file hosting for modders and developers. Share your builds with one link.", body, user, bodyClass: "lp-body", scripts: [`/assets/app/landing.js?v=${V}`] });
}

// ---------- pricing ----------

export function pricingPage({ user, ready, paid }) {
  const cell = (v) => (v === "yes" ? `<span class="cmp-yes">${ICON_SVG.check}</span>` : v ? esc(v) : '<span class="cmp-no">–</span>');
  const body = `<main class="wrap pr">
  <section class="hero">
    <p class="pr-kicker reveal">${ICON_SVG.gem} One payment. Every extra. Forever.</p>
    <h1 class="reveal">Go <span class="glow-text">Premium</span></h1>
    <p class="reveal">$5 once, no subscription. Unlock 15 extras that make your page stand out from everyone else's.</p>
    ${paid && !user?.premium ? '<p class="pill-ok">Payment received. Premium switches on within a minute; refresh this page.</p>' : ""}
    ${plans(user, { ready, purchaseId: "buy" })}
  </section>

  <section class="pr-demo reveal" aria-label="What Premium looks like">
    <div class="pr-demo-copy">
      <h2>This is what $5 gets you.</h2>
      <p>Snow falling behind your page, a spinning ring on your picture, a neon name, glowing rows. Try every effect in your editor before you pay.</p>
      <ul>
        <li>${ICON_SVG.check}Effects use your own colours</li>
        <li>${ICON_SVG.check}Works on phones and computers</li>
        <li>${ICON_SVG.check}Turn any of it off whenever you like</li>
      </ul>
    </div>
    <div class="pr-phone" aria-hidden="true">
      <div class="pr-snow"></div>
      <div class="pr-ring"><span>N</span></div>
      <p class="pr-name">nova</p>
      <span class="pr-badge">${ICON_SVG.gem}Premium</span>
      <p class="pr-type">shipping quest mods<i></i></p>
      <div class="pr-row">Menu v2.4 <small>apk · 48 MB</small></div>
      <div class="pr-row">Discord <small>join the server</small></div>
      <div class="pr-row">Source <small>github</small></div>
    </div>
  </section>

  <section class="pr-compare reveal">
    <h2>Free vs Premium</h2>
    <div class="cmp" role="table">
      <div class="cmp-row cmp-head" role="row"><span role="columnheader"></span><span role="columnheader">Free</span><span role="columnheader">${ICON_SVG.gem} Premium</span></div>
      ${COMPARE.map((r) => `<div class="cmp-row" role="row"><span role="rowheader">${esc(r[0])}</span><span role="cell">${cell(r[1])}</span><span role="cell">${cell(r[2])}</span></div>`).join("")}
    </div>
  </section>

  <section class="pr-faq reveal">
    <h2>Questions</h2>
    <details><summary>Is it really only $5?</summary><p>Yes. You pay once and keep Premium for as long as stripes.lol exists. There's no subscription and nothing renews.</p></details>
    <details><summary>Can I try the effects first?</summary><p>Yes. Open the Effects tab in your editor and click anything. You'll see it in your preview. It only goes live on your page once you have Premium.</p></details>
    <details><summary>How fast does it switch on?</summary><p>Straight after paying. If your page doesn't show it, refresh after a minute.</p></details>
    <details><summary>How do I pay?</summary><p>Checkout is run by Stripe, so you can use a card, Apple Pay or Google Pay. stripes.lol never sees your card details.</p></details>
  </section>
</main>`;
  return shell({ title: "Pricing · stripes.lol", body, user, scripts: [`/assets/app/premium.js?v=${V}`] });
}
export const premiumPage = pricingPage;

// ---------- login / signup ----------

export function authPage({ mode, user, name = "", turnstileKey }) {
  const signup = mode === "signup";
  const body = `<main class="narrow">
  <section class="card auth">
    <h1>${signup ? "Claim your name" : "Log in"}</h1>
    <p class="muted">${signup ? "Pick a name. It becomes stripes.lol/&lt;name&gt;." : "Log in to edit your page and files."}</p>
    <form id="auth-form" data-mode="${mode}" autocomplete="on">
      <label>Username
        <span class="input-prefix"><span>stripes.lol/</span><input name="username" value="${esc(name)}" required maxlength="20" pattern="[A-Za-z0-9_]{1,20}" autocomplete="username" spellcheck="false"></span>
      </label>
      <label>Password<input name="password" type="password" required minlength="8" maxlength="200" autocomplete="${signup ? "new-password" : "current-password"}"></label>
      ${signup ? `<label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>` : ""}
      ${signup ? `<label class="claim-code" hidden>Owner claim code<input name="claim" autocomplete="off"></label>` : ""}
      ${signup && turnstileKey ? `<div class="cf-turnstile" data-sitekey="${esc(turnstileKey)}" data-theme="dark"></div>` : ""}
      <p class="form-error" role="alert"></p>
      <button class="btn btn-primary btn-block" type="submit">${signup ? "Create page" : "Log in"}</button>
    </form>
    <p class="muted small">${signup ? 'Already have an account? <a class="accent" href="/login">Login</a>' : 'New here? <a class="accent" href="/signup">Sign up for free</a>'}</p>
    ${signup ? '<p class="muted small">By signing up you agree to the <a class="accent" href="/terms">rules</a>.</p>' : ""}
  </section>
</main>`;
  const head = signup && turnstileKey ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>' : "";
  return shell({ title: signup ? "Sign Up · stripes.lol" : "Login · stripes.lol", body, user, head, scripts: [`/assets/app/auth.js?v=${V}`] });
}

// ---------- dashboard / admin (filled in by script) ----------

export function dashboardPage({ user }) {
  const body = `<div class="ed" id="dash" data-user="${esc(user.username)}"><div class="ed-loading"><span></span><span></span><span></span></div></div>`;
  return shell({
    title: "Dashboard · stripes.lol",
    body,
    user,
    bodyClass: "ed-body",
    head: `<link rel="stylesheet" href="/assets/app/editor.css?v=${V}"><link rel="stylesheet" href="/assets/app/dash.css?v=${V}"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${Object.keys(FONTS).map((f) => "family=" + encodeURIComponent(f)).join("&")}&display=swap">`,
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
      (u, i) => `<a class="trow reveal${i < 3 ? " r" + (i + 1) : ""}${u.premium ? " prem" : ""}" style="--d:${Math.min(i, 12) * 40}ms" href="/${esc(u.username)}">
      <span class="rank">${i + 1}</span>
      <span class="who">${avatarTag(u, "av")}<span><b class="uid-tip" data-uid="UID ${u.id}">${esc(u.display_name || u.username)}</b>${u.premium ? `<span class="badge" title="Premium">${ICON_SVG.gem}</span>` : ""}<span>@${esc(u.username)}</span></span></span>
      <span class="score" data-count="${u.score}">${fmtNum(u.score)}</span></a>`
    )
    .join("");
  const body = `<main class="wrap" style="max-width:740px">
  <section class="banner">
    <h1>Leaderboard</h1>
    <p>The most-viewed pages ${range === "month" ? "this month" : "of all time"}. Only real visits count.</p>
    <div class="tabs"><a class="tab${range === "all" ? " on" : ""}" href="/leaderboard">All time</a><a class="tab${range === "month" ? " on" : ""}" href="/leaderboard?range=month">This month</a></div>
  </section>
  <div class="table"><div class="trow head"><span>#</span><span>Profile</span><span>Views</span></div>${list || '<div class="trow"><span></span><span class="muted">Nobody has views yet.</span><span></span></div>'}</div>
</main>`;
  return shell({ title: "Leaderboard · stripes.lol", body, user });
}

// ---------- file page ----------

export function filePage({ user, file, owner }) {
  const body = `<main class="narrow">
  <section class="card file-card">
    <div class="file-icon">${ICON_SVG.file}</div>
    <h1 style="overflow-wrap:anywhere">${esc(file.name)}</h1>
    <p class="muted">${fmtSize(file.size)} · ${fmtNum(file.downloads)} downloads · uploaded by <a class="accent" href="/${esc(owner.username)}">@${esc(owner.username)}</a></p>
    <a class="btn btn-primary btn-block" href="/f/${esc(file.id)}/dl" rel="nofollow">${ICON_SVG.dl}Download</a>
    <p class="muted small">Files are uploaded by users. Only open files from people you trust.</p>
    <button class="link-btn small report" data-kind="file" data-target="${esc(file.id)}">${ICON_SVG.flag}Report this file</button>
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
      ? `<video class="bg-video" autoplay muted loop playsinline src="${url}" aria-hidden="true"></video>`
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
    <p class="error-msg" id="locker-error">Please complete step 1 before checking status!</p>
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
${avatar ? `<meta property="og:image" content="${esc(avatar)}">` : ""}
<meta name="twitter:card" content="summary">
<link rel="icon" href="${esc(avatar || "/assets/img/cat.png")}">
<link rel="stylesheet" href="/assets/app/hub-base.css?v=${V}">
${fontHref ? `<link rel="stylesheet" href="${fontHref}">` : ""}
<link rel="stylesheet" href="/assets/app/hub.css?v=${V}">
${turnstileKey ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" async defer></script>' : ""}
<style>
:root{${themeVars(theme)};--dim:${(theme.dim / 100).toFixed(2)};--card:${(theme.card / 100).toFixed(2)};--blur:${theme.blur}px;--font-sans:"${customFont ? "PageFont" : theme.font}",ui-sans-serif,system-ui,sans-serif;--row-radius:${theme.radius}px;--name-scale:${(theme.nameSize / 100).toFixed(2)};--av-scale:${(theme.avatarSize / 100).toFixed(2)};--accent2:${theme.accent2};}
${cursorCss}
${fontFace}
</style>
${custom ? customHead(custom) : ""}
</head>
<body class="intro hub${preview ? " preview" : ""} bg-${theme.background} fx-${theme.effect} av-${theme.avatarShape} rows-${theme.rowStyle} soc-${theme.socialStyle} align-${theme.align} ring-${theme.ring} layout-${theme.layout} intro-is-${theme.intro}${theme.bannerFile ? " has-banner" : ""}${theme.motion ? "" : " no-motion"}${theme.glow && !theme.cursorFile ? "" : " no-glow"}${custom ? " has-custom custom-" + custom.mode : ""}">
${background}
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
    ${theme.showViews ? `<span class="hub-views" title="Profile views">${ICON_SVG.eye}<b id="views">${fmtNum(profile.views)}</b> views</span>` : "<span></span>"}
    <button class="hub-report report" type="button" data-kind="profile" data-target="${esc(profile.username)}" title="Report this page">${ICON_SVG.flag}</button>
  </footer>
</div>
</div>
</div>
${theme.hideTag && profile.premium ? "" : '<a class="hub-made" href="/">stripes.lol</a>'}
${viewer?.id === profile.id ? '<a class="hub-edit" href="/dashboard">Edit page</a>' : ""}
<script id="pdata" type="application/json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
<script src="/assets/js/site.js" defer></script>
${theme.glow && !theme.cursorFile ? '<script src="/assets/js/cursor.js" defer></script>' : ""}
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

export function messagePage({ user, title, text, status = "" }) {
  const body = `<main class="narrow"><section class="card file-card">${status ? `<p class="big-status">${esc(status)}</p>` : ""}<h1>${esc(title)}</h1><p class="muted">${text}</p><a class="btn btn-primary" href="/">Home</a></section></main>`;
  return shell({ title: `${title} · stripes.lol`, body, user });
}

export function termsPage({ user }) {
  const body = `<main class="narrow"><section class="card prose" style="margin-top:70px">
<h1>Rules</h1>
<p class="muted">stripes.lol is for your own page and the files you have the right to share. Breaking these gets pages and files removed and accounts banned.</p>
<ul>
<li>No malware, stolen accounts, or anything meant to hurt people's devices or accounts.</li>
<li>No illegal content, no content sexualising minors, no gore, no hate.</li>
<li>No harassment or impersonation, and no posting other people's private info.</li>
<li>Don't bot your views. Fake views are filtered, and repeat attempts get you removed from the leaderboard.</li>
<li>Premium is a one-time $5 purchase and is tied to your account.</li>
</ul>
<p class="muted">See something that breaks these? Use the flag button on the page or file.</p>
</section></main>`;
  return shell({ title: "Rules · stripes.lol", body, user });
}

export { FONTS };
