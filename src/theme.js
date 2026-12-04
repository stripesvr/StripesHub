// What a page can look like, and which parts need premium. Everything a user sends is
// checked here, so the page renderer can trust what it gets.
//
// Most customisation is free: uploads, a banner, open or card layout, 7 fonts, 6 name effects,
// 5 intros, snow/stars particles, a sparkle trail, a glow ring, tilt, typewriter lines, an info
// line, a custom enter screen, a badge, an animated tab title and the starting volume.
// Premium adds custom HTML/CSS, the cinematic and glitch intros, the rest of the effects and
// fonts, more songs and links, a badge icon, neon rows, hiding the tag, click stats and the
// Premium badge.

export const FONTS = {
  Comfortaa: false, // false = free, true = premium
  Inter: false,
  Quicksand: false,
  Poppins: false,
  Montserrat: false,
  "Space Grotesk": false,
  "JetBrains Mono": true,
  Pacifico: false,
  VT323: true,
  "Press Start 2P": true,
};

export const EFFECTS = { none: false, glow: false, rainbow: false, shimmer: false, sparkle: false, neon: true, glitch: true, gradient: false, wave: true,
  outline: false, ice: false, fire: true, chrome: true, holo: true, rgb: true };

// Premium page effects. The first value of each list is the free default.
export const PREMIUM_FX = {
  particles: ["none", "snow", "rain", "stars", "fireflies", "matrix", "embers", "sakura", "hearts", "leaves", "confetti", "bubbles", "aurora", "warp", "network", "fog", "glitter"],
  trail: ["none", "sparkle", "comet", "bubbles", "pixels", "hearts", "ripple", "fire", "rainbow", "stardust", "confetti"],
  ring: ["none", "glow", "spin", "pulse", "dash", "rainbow", "orbit", "heartbeat"],
};
export const PREMIUM_ROWS = ["neon"];
// Effect values free users can use too.
export const FREE_FX = { particles: ["none", "snow", "stars", "sakura", "hearts", "leaves"], trail: ["none", "sparkle", "hearts", "ripple"], ring: ["none", "glow", "dash"] };
export const TYPEWRITER_FREE = 2;
export const TYPEWRITER_PREMIUM = 4;

export const BACKGROUNDS = {
  none: { video: null },
  rain: { video: "/assets/video/rain.mp4", poster: "/assets/video/rain.jpg" },
};

export const ICONS = {
  link: { label: "Website" },
  download: { label: "Download" },
  youtube: { label: "YouTube", slug: "youtube" },
  discord: { label: "Discord", slug: "discord" },
  spotify: { label: "Spotify", slug: "spotify" },
  instagram: { label: "Instagram", slug: "instagram" },
  x: { label: "X", slug: "x" },
  tiktok: { label: "TikTok", slug: "tiktok" },
  telegram: { label: "Telegram", slug: "telegram" },
  soundcloud: { label: "SoundCloud", slug: "soundcloud" },
  paypal: { label: "PayPal", slug: "paypal" },
  github: { label: "GitHub", slug: "github" },
  roblox: { label: "Roblox", slug: "roblox" },
  cashapp: { label: "Cash App", slug: "cashapp" },
  venmo: { label: "Venmo", slug: "venmo" },
  playstation: { label: "PlayStation", slug: "playstation" },
  applemusic: { label: "Apple Music", slug: "applemusic" },
  gitlab: { label: "GitLab", slug: "gitlab" },
  twitch: { label: "Twitch", slug: "twitch" },
  reddit: { label: "Reddit", slug: "reddit" },
  bluesky: { label: "Bluesky", slug: "bluesky" },
  kick: { label: "Kick", slug: "kick" },
  linkedin: { label: "LinkedIn", slug: "linkedin" },
  steam: { label: "Steam", slug: "steam" },
  pinterest: { label: "Pinterest", slug: "pinterest" },
  kofi: { label: "Ko-fi", slug: "kofi" },
  facebook: { label: "Facebook", slug: "facebook" },
  threads: { label: "Threads", slug: "threads" },
  patreon: { label: "Patreon", slug: "patreon" },
  signal: { label: "Signal", slug: "signal" },
  whatsapp: { label: "WhatsApp", slug: "whatsapp" },
  snapchat: { label: "Snapchat", slug: "snapchat" },
  meta: { label: "Meta", slug: "meta" },
  bitcoin: { label: "Bitcoin", slug: "bitcoin" },
  ethereum: { label: "Ethereum", slug: "ethereum" },
  litecoin: { label: "Litecoin", slug: "litecoin" },
  email: { label: "Email" },
};

export const SONGS_FREE = 3;
export const SONGS_PREMIUM = 10;

// What plays after a visitor clicks to enter. true = Premium (free users can try it in their preview).
export const INTROS = { none: false, fade: false, rise: false, title: false, zoom: false, cinematic: true, glitch: true };

export const DEFAULT_SUB = {
  enabled: false,
  url: "",
  title: "Attention",
  text: "Please Subscribe to my channel before continuing to my site.",
  button: "Subscribe on YouTube",
};

export const DEFAULT_THEME = {
  accent: "#ef4444",
  text: "#f4f4f5",
  bg: "#0b0b0d",
  card: 58, // row/card opacity, %
  blur: 16, // row/card blur, px
  font: "Comfortaa",
  effect: "none",
  background: "none", // "none" (colour only) or "upload"; "rain" is the owner's own video
  dim: 35, // how much the background image/video is darkened, %
  bgFile: null,
  musicFiles: [], // uploaded songs, shuffled
  music: [], // site paths (owner only)
  cursorFile: null,
  badgeFile: null, // uploaded icon for the custom badge (premium)
  fontFile: null, // uploaded font, used when font = "custom"
  lightning: true, // amber lightning on the beat
  glow: true, // glowing cursor ring and trail
  search: true,
  enterText: "Click to Enter...",
  typewriter: [],
  badge: "",
  showUid: true,
  hideTag: false, // premium: hide the stripes.lol tag in the corner
  // Layout and look (free)
  showLink: false, // "stripes.lol/<name>" under the name
  showViews: true,
  badgeOwner: true,
  badgePremium: true,
  avatarShape: "circle",
  avatarSize: 100, // %
  nameSize: 100, // %
  align: "center",
  rowStyle: "glass",
  radius: 14, // px, link rows
  socialStyle: "accent",
  enter: true, // "click to enter" screen
  motion: true, // entrance animations
  // Premium effects
  particles: "none",
  trail: "none",
  ring: "none",
  tilt: false,
  accent2: "#f59e0b", // second colour for gradient names and spinning rings
  tabTitle: "",
  tabAnim: "none", // "type" types the tab title out, "scroll" scrolls it like a ticker
  // Card layout, banner and the info line under the bio
  layout: "open", // "open" (no box) or "card" (everything in one glass card)
  bannerFile: null,
  location: "",
  work: "",
  showJoined: false,
  // Intro after "click to enter"
  intro: "fade",
  introText: "", // title card text; empty = the page's name
  introSpeed: "normal",
  volume: 50, // starting music volume, %
  onboarded: false, // finished or skipped the setup steps in the dashboard
  // More look options (free)
  bgOnly: false, // just the background, nothing else on screen
  bgSound: false, // play the background video's own sound after "click to enter"
  bgFit: "cover",
  bgBlur: 0, // px
  bgSpeed: 100, // video playback speed, %
  vignette: 0, // %
  overlay: "none",
  nameWeight: "bold",
  nameCase: "normal",
  textShadow: false,
  width: 100, // page width, %
  gap: 100, // space between links, %
  linkAlign: "left",
  sub: DEFAULT_SUB,
};

export const CHOICES = {
  avatarShape: ["circle", "rounded", "square", "hidden"],
  align: ["center", "left"],
  rowStyle: ["glass", "solid", "outline", "minimal", "neon"],
  socialStyle: ["accent", "brand", "mono"],
  layout: ["open", "card"],
  introSpeed: ["slow", "normal", "fast"],
  tabAnim: ["none", "type", "scroll"],
  bgFit: ["cover", "contain"],
  overlay: ["none", "grain", "scanlines", "dots", "grid"],
  nameWeight: ["light", "normal", "bold", "black"],
  nameCase: ["normal", "upper", "lower"],
  linkAlign: ["left", "center"],
};

const COLOR = /^#[0-9a-f]{6}$/i;

function clampInt(v, lo, hi, dflt) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt;
}

export function text(v, max) {
  return String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}

function cleanUrl(raw) {
  let url = text(raw, 300);
  if (!url) return "";
  // Links to pages on this site, like /mods.html or /someone.
  if (/^\/(?!\/)[\w\-./?=&#%]*$/.test(url)) return url;
  if (!/^[a-z]+:/i.test(url)) url = "https://" + url;
  try {
    const u = new URL(url);
    return ["http:", "https:", "mailto:"].includes(u.protocol) ? u.href : "";
  } catch {
    return "";
  }
}

// owned = { bg: [ids], music: [ids], cursor: [ids] } of the user's uploaded media.
export function cleanTheme(input, premium, owned, isOwner = false) {
  const t = { ...DEFAULT_THEME, sub: { ...DEFAULT_SUB } };
  const locked = [];
  const src = input && typeof input === "object" ? input : {};

  for (const key of ["accent", "text", "bg"]) if (COLOR.test(src[key] || "")) t[key] = src[key].toLowerCase();
  t.card = clampInt(src.card, 0, 100, t.card);
  t.blur = clampInt(src.blur, 0, 40, t.blur);
  if (src.font === "custom" && owned.font.includes(src.fontFile)) {
    t.font = "custom";
    t.fontFile = src.fontFile;
  } else if (src.font in FONTS) {
    if (FONTS[src.font] && !premium) locked.push("font");
    else t.font = src.font;
  }
  if (src.effect in EFFECTS) {
    if (EFFECTS[src.effect] && !premium) locked.push("effect");
    else t.effect = src.effect;
  }

  if (src.background === "upload" && owned.bg.includes(src.bgFile)) {
    t.background = "upload";
    t.bgFile = src.bgFile;
  } else if (src.background === "rain" && isOwner) {
    t.background = "rain";
  } else {
    t.background = "none";
  }
  t.dim = clampInt(src.dim, 0, 90, t.dim);

  const songs = Array.isArray(src.musicFiles) ? src.musicFiles.filter((id) => owned.music.includes(id)) : [];
  t.musicFiles = [...new Set(songs)].slice(0, premium ? SONGS_PREMIUM : SONGS_FREE);
  if (songs.length > t.musicFiles.length) locked.push("music");

  if (owned.cursor.includes(src.cursorFile)) t.cursorFile = src.cursorFile;
  if (owned.badge.includes(src.badgeFile)) t.badgeFile = src.badgeFile;
  if ((owned.banner || []).includes(src.bannerFile)) t.bannerFile = src.bannerFile;
  if (owned.font.includes(src.fontFile)) t.fontFile = src.fontFile;
  t.lightning = src.lightning !== false;
  t.glow = src.glow !== false;
  t.search = src.search !== false;
  t.showUid = src.showUid !== false;

  const enter = text(src.enterText, 40);
  if (enter) t.enterText = enter;
  const lines = Array.isArray(src.typewriter) ? src.typewriter.map((l) => text(l, 60)).filter(Boolean) : [];
  const maxLines = premium ? TYPEWRITER_PREMIUM : TYPEWRITER_FREE;
  if (lines.length > maxLines) locked.push("typewriter");
  t.typewriter = lines.slice(0, maxLines);
  const badge = text(src.badge, 16);
  if (badge) t.badge = badge;

  for (const key of Object.keys(CHOICES)) if (CHOICES[key].includes(src[key])) t[key] = src[key];
  if (PREMIUM_ROWS.includes(t.rowStyle) && !premium) {
    t.rowStyle = DEFAULT_THEME.rowStyle;
    locked.push("rowStyle");
  }
  for (const [key, list] of Object.entries(PREMIUM_FX)) {
    if (!list.includes(src[key]) || src[key] === list[0]) continue;
    if (!premium && !FREE_FX[key].includes(src[key])) locked.push(key);
    else t[key] = src[key];
  }
  if (src.tilt === true) t.tilt = true;
  if (COLOR.test(src.accent2 || "")) t.accent2 = src.accent2.toLowerCase();
  const tab = text(src.tabTitle, 60);
  if (tab) t.tabTitle = tab;
  t.showLink = src.showLink === true;
  for (const key of ["showViews", "badgeOwner", "badgePremium", "enter", "motion"]) t[key] = src[key] !== false;
  if (src.intro in INTROS) {
    if (INTROS[src.intro] && !premium) locked.push("intro");
    else t.intro = src.intro;
  }
  t.introText = text(src.introText, 40);
  t.location = text(src.location, 32);
  t.work = text(src.work, 32);
  t.showJoined = src.showJoined === true;
  t.onboarded = src.onboarded === true;
  t.volume = clampInt(src.volume, 0, 100, t.volume);
  t.avatarSize = clampInt(src.avatarSize, 60, 160, t.avatarSize);
  t.nameSize = clampInt(src.nameSize, 70, 160, t.nameSize);
  t.radius = clampInt(src.radius, 0, 28, t.radius);
  for (const key of ["bgOnly", "bgSound", "textShadow"]) t[key] = src[key] === true;
  t.bgBlur = clampInt(src.bgBlur, 0, 20, t.bgBlur);
  t.bgSpeed = clampInt(src.bgSpeed, 25, 200, t.bgSpeed);
  t.vignette = clampInt(src.vignette, 0, 100, t.vignette);
  t.width = clampInt(src.width, 70, 140, t.width);
  t.gap = clampInt(src.gap, 50, 250, t.gap);

  if (src.hideTag) {
    if (!premium) locked.push("hideTag");
    else t.hideTag = true;
  }

  // Sub blocker: free for everyone.
  const s = src.sub && typeof src.sub === "object" ? src.sub : {};
  const subUrl = cleanUrl(s.url);
  t.sub = {
    enabled: !!s.enabled && !!subUrl,
    url: subUrl,
    title: text(s.title, 40) || DEFAULT_SUB.title,
    text: text(s.text, 160) || DEFAULT_SUB.text,
    button: text(s.button, 40) || DEFAULT_SUB.button,
  };
  return { theme: t, locked };
}

export function cleanLinks(input, max) {
  const out = [];
  for (const item of Array.isArray(input) ? input : []) {
    if (out.length >= max) break;
    const icon = item?.icon in ICONS ? item.icon : "link";
    let raw = text(item?.url, 300);
    if (icon === "email" && raw && !raw.startsWith("mailto:")) raw = "mailto:" + raw;
    const url = cleanUrl(raw);
    if (!url) continue;
    out.push({ url, icon, label: text(item?.label, 60) || ICONS[icon].label, desc: text(item?.desc, 100) });
  }
  return out;
}

// Owner-only extras (the stripes page keeps its site-hosted playlist).
export function mergeOwnerTheme(theme, raw) {
  if (Array.isArray(raw?.music)) theme.music = raw.music.filter((p) => typeof p === "string" && p.startsWith("/assets/")).slice(0, 40);
  return theme;
}
