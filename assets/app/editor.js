// stripes.lol dashboard: a sidebar with every setting grouped and searchable (Ctrl+K), an overview,
// analytics, a setup walkthrough for new pages, and a live preview of the page beside the settings.
// Every change saves itself and can be undone (Ctrl+Z). The server re-checks every value.
(function () {
  "use strict";
  var root = document.getElementById("dash");
  if (!root) return;

  // ---------- constants ----------

  var DISCORD = "https://discord.gg/2JjQejAbnU";
  // Wording follows the device: you tap a phone, you click a mouse.
  var TOUCH = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  var TAP = TOUCH ? "Tap" : "Click", tapWord = TOUCH ? "tap" : "click";
  var FONTS = { Comfortaa: 0, Inter: 0, Quicksand: 0, Poppins: 0, Montserrat: 0, "Space Grotesk": 0, "JetBrains Mono": 1, Pacifico: 0, VT323: 1, "Press Start 2P": 1 };
  var EFFECTS = [["none", "None", 0], ["glow", "Glow", 0], ["rainbow", "Rainbow", 0], ["shimmer", "Shimmer", 0], ["sparkle", "Sparkle", 0], ["gradient", "Gradient", 0], ["outline", "Outline", 0], ["ice", "Ice", 0], ["neon", "Neon", 1], ["glitch", "Glitch", 1], ["wave", "Wave", 1], ["fire", "Fire", 1], ["chrome", "Chrome", 1], ["holo", "Hologram", 1], ["rgb", "RGB split", 1]];
  var PREMIUM_PERKS = ["5 GB of storage instead of 1 GB", "A built-in video library you can search", "Your own HTML & CSS: design the page any way you like", "Every intro, including 3D and glitch", "All background effects and cursor trails", "Neon, glitch and wave name effects", "An animated badge and a gold name", "Link click stats and 30-day views", "25 links and 10 songs on shuffle", "Hide the stripes.lol tag"];
  // Premium options free users can try in their preview before buying. key -> list of premium values.
  var TRY = { effect: ["neon", "glitch", "wave", "fire", "chrome", "holo", "rgb"], rowStyle: ["neon"], particles: ["rain", "fireflies", "matrix", "embers", "confetti", "bubbles", "aurora", "warp", "network", "fog", "glitter"], trail: ["comet", "bubbles", "pixels", "fire", "rainbow", "stardust", "confetti"], ring: ["spin", "pulse", "rainbow", "orbit", "heartbeat"], intro: ["cinematic", "glitch"] };
  var FREE_DEFAULT = { effect: "none", rowStyle: "glass", particles: "none", trail: "none", ring: "none", intro: "fade" };
  var tried = {}; // key -> the free value saved on the server while a premium one is being tried
  var BRANDS = [
    ["youtube", "YouTube", "#ff0000"], ["discord", "Discord", "#5865f2"], ["tiktok", "TikTok", "#ffffff"], ["instagram", "Instagram", "#e4405f"],
    ["x", "X", "#ffffff"], ["twitch", "Twitch", "#9146ff"], ["spotify", "Spotify", "#1ed760"], ["github", "GitHub", "#ffffff"],
    ["roblox", "Roblox", "#ffffff"], ["steam", "Steam", "#ffffff"], ["soundcloud", "SoundCloud", "#ff5500"], ["telegram", "Telegram", "#26a5e4"],
    ["snapchat", "Snapchat", "#fffc00"], ["reddit", "Reddit", "#ff4500"], ["kick", "Kick", "#53fc18"], ["meta", "Meta", "#0081fb"],
    ["paypal", "PayPal", "#2a7fff"], ["cashapp", "Cash App", "#00d632"], ["venmo", "Venmo", "#3d95ce"], ["kofi", "Ko-fi", "#ff5e5b"],
    ["patreon", "Patreon", "#ff424d"], ["applemusic", "Apple Music", "#fa243c"], ["playstation", "PlayStation", "#3c6fe0"], ["bluesky", "Bluesky", "#1185fe"],
    ["threads", "Threads", "#ffffff"], ["facebook", "Facebook", "#1877f2"], ["pinterest", "Pinterest", "#e60023"], ["linkedin", "LinkedIn", "#0a66c2"],
    ["whatsapp", "WhatsApp", "#25d366"], ["signal", "Signal", "#3a76f0"], ["gitlab", "GitLab", "#fc6d26"], ["bitcoin", "Bitcoin", "#f7931a"],
    ["ethereum", "Ethereum", "#a1a1ff"], ["litecoin", "Litecoin", "#a6a9aa"], ["email", "Email", "#ffffff"],
  ];
  var BRAND = {};
  BRANDS.forEach(function (b) { BRAND[b[0]] = { label: b[1], color: b[2] }; });
  // Pasted links get the right icon from their address.
  var HOSTS = [
    [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"], [/(^|\.)(discord\.gg|discord\.com|discordapp\.com)$/, "discord"], [/(^|\.)tiktok\.com$/, "tiktok"],
    [/(^|\.)instagram\.com$/, "instagram"], [/(^|\.)(x\.com|twitter\.com)$/, "x"], [/(^|\.)twitch\.tv$/, "twitch"], [/(^|\.)spotify\.com$/, "spotify"],
    [/(^|\.)github\.com$/, "github"], [/(^|\.)roblox\.com$/, "roblox"], [/(^|\.)(steamcommunity\.com|steampowered\.com)$/, "steam"],
    [/(^|\.)soundcloud\.com$/, "soundcloud"], [/(^|\.)(t\.me|telegram\.me|telegram\.org)$/, "telegram"], [/(^|\.)snapchat\.com$/, "snapchat"],
    [/(^|\.)reddit\.com$/, "reddit"], [/(^|\.)kick\.com$/, "kick"], [/(^|\.)(paypal\.com|paypal\.me)$/, "paypal"], [/(^|\.)cash\.app$/, "cashapp"],
    [/(^|\.)venmo\.com$/, "venmo"], [/(^|\.)ko-fi\.com$/, "kofi"], [/(^|\.)patreon\.com$/, "patreon"], [/(^|\.)music\.apple\.com$/, "applemusic"],
    [/(^|\.)playstation\.com$/, "playstation"], [/(^|\.)bsky\.app$/, "bluesky"], [/(^|\.)threads\.(net|com)$/, "threads"], [/(^|\.)(facebook\.com|fb\.com)$/, "facebook"],
    [/(^|\.)pinterest\.[a-z.]+$/, "pinterest"], [/(^|\.)linkedin\.com$/, "linkedin"], [/(^|\.)(wa\.me|whatsapp\.com)$/, "whatsapp"], [/(^|\.)signal\.(me|org)$/, "signal"],
    [/(^|\.)gitlab\.com$/, "gitlab"], [/(^|\.)meta\.com$/, "meta"],
  ];
  var SWATCHES = ["#ef4444", "#f97316", "#f59e0b", "#22c55e", "#14b8a6", "#06b6d4", "#3b82f6", "#6366f1", "#8b5cf6", "#ec4899", "#ffffff", "#111111"];

  // Sidebar: [group, [[page, label, icon]]]
  var NAV = [
    ["General", [["overview", "Overview", "home"], ["analytics", "Analytics", "chart"]]],
    ["Customise", [["profile", "Profile", "user"], ["appearance", "Appearance", "palette"], ["intro", "Intro", "film"], ["effects", "Effects", "spark"], ["links", "Links", "link"], ["music", "Music", "music"]]],
    ["Extras", [["code", "Custom code", "code"], ["files", "Files", "file"]]],
    ["Account", [["premium", "Premium", "gem"], ["settings", "Settings", "gear"]]],
  ];
  var PAGES = {
    overview: ["Overview", "Your page at a glance."],
    analytics: ["Analytics", "Who's visiting and what they click."],
    profile: ["Profile", "Your picture, banner, name, bio and badges."],
    appearance: ["Appearance", "Layout, colours, background, fonts and buttons."],
    intro: ["Intro", "What visitors see when they open your page."],
    effects: ["Effects", "Background effects, cursor trails, avatar rings and tilt."],
    links: ["Links", "Social icons, link buttons and the sub gate."],
    music: ["Music", "Songs that play once visitors enter."],
    code: ["Custom code", "Your own HTML and CSS, checked for safety."],
    files: ["Files", "Your storage and share links."],
    premium: ["Premium", "$3.99 once. Everything below, forever."],
    settings: ["Settings", "Password, Discord, session and your account."],
  };
  var WITH_PREVIEW = { profile: 1, appearance: 1, intro: 1, effects: 1, links: 1, music: 1, code: 1 };
  var OLD_TABS = { page: "profile", style: "appearance", layout: "appearance", media: "profile", gate: "links", account: "settings" };

  // Everything the search box can find: [label, page, where, extra words]
  var FIND = [
    ["Profile picture", "profile", "#set-avatar", "avatar pfp photo image upload"],
    ["Avatar shape & size", "profile", "#set-avatar", "circle rounded square hide bigger smaller"],
    ["Banner", "profile", "#set-banner", "header cover image top"],
    ["Display name", "profile", "#set-bio input", "name nickname"],
    ["Bio", "profile", "#set-bio textarea", "description about me"],
    ["Typewriter lines", "profile", "#tw", "typing text animated"],
    ["Location", "profile", "#set-info input", "country city where place"],
    ["What you do", "profile", "#set-info [data-x=work]", "job work occupation role"],
    ["Joined date", "profile", "#set-info", "since member"],
    ["Badges", "profile", "#set-badges", "owner premium uid custom badge icon"],
    ["Layout: open or card", "appearance", "#set-layout", "card box glass floating"],
    ["Alignment", "appearance", "#set-layout", "left centre center"],
    ["Accent colour", "appearance", "#set-colours", "color theme main"],
    ["Text colour", "appearance", "#set-colours", "color font"],
    ["Background colour", "appearance", "#set-colours", "color"],
    ["Second colour", "appearance", "#set-colours", "gradient color accent2"],
    ["Background picture or video", "appearance", "#set-bg", "wallpaper upload mp4 gif image"],
    ["Video library", "appearance", "#vl-open", "pixabay background video stock search free premium library"],
    ["Darken background", "appearance", "#set-bg", "dim brightness"],
    ["Glass opacity & blur", "appearance", "#set-bg", "card transparency blur"],
    ["Font", "appearance", "#set-text", "typeface upload custom font"],
    ["Name effect", "appearance", "#set-text", "glow rainbow neon glitch wave shimmer sparkle gradient"],
    ["Name size", "appearance", "#set-text", "bigger title"],
    ["Link button style", "appearance", "#set-rows", "rows glass solid outline minimal neon"],
    ["Corner roundness", "appearance", "#set-rows", "radius rounded corners"],
    ["Social icon colours", "appearance", "#set-rows", "brand mono accent"],
    ["Search box", "appearance", "#set-show", "search links"],
    ["View counter", "appearance", "#set-show", "views count"],
    ["Show my link under my name", "appearance", "#set-show", "url handle"],
    ["Hide the stripes.lol tag", "appearance", "#set-show", "watermark branding"],
    ["Animations", "appearance", "#set-show", "motion reduce"],
    ["Click to enter screen", "intro", "#set-enter", "enter overlay splash"],
    ["Enter screen text", "intro", "#set-enter [data-x=enterText]", "click to enter"],
    ["Intro animation", "intro", "#set-intro", "cinematic 3d title card zoom rise glitch fade welcome"],
    ["Intro title text", "intro", "#set-introopts input", "caption welcome words"],
    ["Intro speed", "intro", "#set-introopts", "slow fast"],
    ["Browser tab title", "intro", "#set-tab input", "tab name title animated typing scrolling"],
    ["Background effect", "effects", "#set-particles", "particles snow rain stars fireflies matrix embers sakura hearts leaves confetti bubbles aurora warp network fog glitter"],
    ["Cursor trail", "effects", "#set-trail", "mouse hearts ripple fire rainbow stardust confetti comet sparkle"],
    ["Background only", "appearance", "#set-bgopts", "video only nothing else hide everything wallpaper"],
    ["Background video sound", "appearance", "#set-bgopts", "audio unmute video sound"],
    ["Background fit, blur and speed", "appearance", "#set-bgopts", "contain cover zoom blur slow motion speed vignette"],
    ["Texture overlay", "appearance", "#set-bgopts", "grain scanlines dots grid film noise"],
    ["Name weight and capitals", "appearance", "#set-text", "bold thin uppercase lowercase shadow"],
    ["Page width", "appearance", "#set-layout", "wide narrow size"],
    ["Link spacing", "appearance", "#set-rows", "gap space between centre text"],
    ["Avatar ring", "effects", "#set-ring", "glow spin pulse dash rainbow orbit heartbeat"],
    ["3D tilt", "effects", "#set-more", "tilting buttons"],
    ["Glowing cursor", "effects", "#set-more", "mouse glow"],
    ["Custom cursor", "effects", "#set-cursor", "mouse pointer upload"],
    ["Add a link", "links", "#set-add", "social instagram tiktok youtube discord paste"],
    ["Reorder links", "links", "#set-list", "drag sort order move"],
    ["Sub gate", "links", "#set-gate", "subscribe lock youtube"],
    ["Songs", "music", "#set-songs", "music audio mp3 upload playlist"],
    ["Starting volume", "music", "#set-volume", "loud quiet sound"],
    ["Lightning on the beat", "music", "#set-volume", "flash beat"],
    ["Custom HTML & CSS", "code", "", "code html css design"],
    ["Pictures for custom code", "code", "#set-art", "images uploads"],
    ["Files & storage", "files", "", "upload share download storage"],
    ["Views chart", "analytics", "", "stats statistics visitors"],
    ["Link clicks", "analytics", "#set-clicks", "stats clicks"],
    ["Leaderboard rank", "analytics", "#set-rank", "rank top"],
    ["Get Premium", "premium", "", "upgrade buy pay"],
    ["Change password", "settings", "#set-password", "security"],
    ["Discord and two-step login", "settings", "#set-discord", "2fa two factor otp code security link"],
    ["Log out", "settings", "#set-session", "sign out"],
    ["Delete account", "settings", "#set-delete", "remove"],
    ["Setup walkthrough", "settings", "#set-setup", "onboarding start again help"],
  ];
  // Theme keys the preview updates by itself (no reload), and ones the preview can't show at all.
  var LIVE = " accent text bg card blur dim radius nameSize avatarSize avatarShape rowStyle socialStyle align layout motion effect location work showJoined particles trail tilt ring accent2 bgBlur vignette width gap bgFit overlay nameWeight nameCase linkAlign textShadow bgOnly bgSpeed bgSound ";
  var QUIET = " enter enterText intro introText introSpeed tabTitle tabAnim volume lightning onboarded ";
  function structural(key) { return LIVE.indexOf(" " + key + " ") === -1 && QUIET.indexOf(" " + key + " ") === -1; }

  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; }
  var I = {
    ext: svg('<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'),
    copy: svg('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
    upload: svg('<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/>'),
    music: svg('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
    trash: svg('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'),
    grip: svg('<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>'),
    globe: svg('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>'),
    dl: svg('<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>'),
    mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    eye: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    trophy: svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3a3 3 0 0 1-3 4M7 5H4a3 3 0 0 0 3 4"/>'),
    hash: svg('<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>'),
    gem: svg('<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21 8 9l4-6 4 6-4 12"/>'),
    file: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'),
    phone: svg('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'),
    x: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    lock: svg('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
    image: svg('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>'),
    cursor: svg('<path d="m4 4 7 17 2-7 7-2z"/>'),
    home: svg('<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/>'),
    link: svg('<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>'),
    user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    undo: svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'),
    code: svg('<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>'),
    spark: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'),
    chart: svg('<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-6"/>'),
    palette: svg('<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.9 1.4-1.8l-.3-.9c-.3-1 .4-2.1 1.5-2.1H17a4 4 0 0 0 4-4c0-5-4-9.2-9-9.2z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>'),
    film: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    dots: svg('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'),
    chev: svg('<path d="m9 6 6 6-6 6"/>'),
    up: svg('<path d="m6 15 6-6 6 6"/>'),
    down: svg('<path d="m6 9 6 6 6-6"/>'),
    minus: svg('<path d="M5 12h14"/>'),
    back: svg('<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>'),
    play: svg('<path d="M7 4v16l13-8z"/>'),
    expand: svg('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>'),
    share: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>'),
    logout: svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>'),
    rocket: svg('<path d="M5 15c-1.5 1.3-2 4-2 6 2 0 4.7-.5 6-2"/><path d="M12 15 9 12c1-4 4.5-8.5 11-9-.5 6.5-5 10-9 11z"/><path d="M9 12H5l2-4h4M12 15v4l4-2v-4"/>'),
    trend: svg('<path d="m3 17 6-6 4 4 8-8"/><path d="M14 7h7v7"/>'),
    cal: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    pin: svg('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    bag: svg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>'),
    vol: svg('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
    chat: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/>'),
  };
  var LOGO = '<svg class="logo-mark" viewBox="0 0 24 24" aria-hidden="true"><defs><pattern id="sls" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><rect width="1.7" height="3.4" fill="#e3122b"/></pattern><linearGradient id="slg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfcfd4"/></linearGradient><mask id="slm"><path d="M7.6 21.4 12.2 8.6a4.2 4.2 0 0 1 8.1 2.5l-.6 1.6" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></mask></defs><path d="M7.6 21.4 12.2 8.6a4.2 4.2 0 0 1 8.1 2.5l-.6 1.6" fill="none" stroke="#120607" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/><g mask="url(#slm)"><rect width="24" height="24" fill="url(#slg)"/><rect width="24" height="24" fill="url(#sls)"/></g><path d="M8.3 19.6 12.4 8.2" stroke="#fff" stroke-opacity=".45" stroke-width=".7" stroke-linecap="round" fill="none"/></svg>';

  // ---------- state ----------

  var state = null;
  var page = "overview";
  var saveTimer = 0, saving = false, queued = false, needsReload = false;
  var uploads = []; // {name, pct, error}
  var range = 14; // analytics days

  // ---------- helpers ----------

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function size(n) { return n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(1) + " KB" : n < 1073741824 ? (n / 1048576).toFixed(1) + " MB" : (n / 1073741824).toFixed(2) + " GB"; }
  function num(n) { return Number(n || 0).toLocaleString("en-US"); }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function toast(msg, bad) {
    var t = $(".ed-toast");
    if (!t) { t = document.createElement("div"); t.className = "ed-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.toggle("bad", !!bad); t.classList.add("show");
    clearTimeout(t._h); // longer messages and errors stay up long enough to read
    t._h = setTimeout(function () { t.classList.remove("show"); }, Math.min(8000, Math.max(bad ? 4200 : 2800, String(msg).length * 70)));
  }
  function api(method, path, body) {
    return fetch(path, { method: method, headers: body ? { "content-type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined, credentials: "same-origin" })
      .catch(function () { var e = new Error("Can't reach stripes.lol. Check your connection."); e.offline = true; throw e; })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { var e = new Error(r.status === 401 && (!d.error || d.error === "Log in first.") ? "Your session has ended. Log in again to keep editing." : d.error || "Something went wrong on our side. Try again in a moment."); e.status = r.status; throw e; } return d; }); });
  }
  // Would the server keep this as a link? (same rule as cleanUrl in src/theme.js)
  function okLink(v) {
    v = String(v || "").replace(/[\u0000-\u001f\u007f]/g, " ").trim();
    if (!v) return false;
    if (/^[^\s@/:]+@[^\s@/]+$/.test(v)) return false; // an email address needs the Email link type
    if (/^\/(?!\/)[\w\-./?=&#%]*$/.test(v)) return true;
    if (!/^[a-z]+:/i.test(v)) v = "https://" + v;
    try { var u = new URL(v); return ["http:", "https:", "mailto:"].indexOf(u.protocol) !== -1 && (u.protocol === "mailto:" || u.hostname.indexOf(".") !== -1); } catch (e) { return false; }
  }
  function media(kind) { return state.files.filter(function (f) { return f.kind === kind; }); }
  function prem() { return !!state.user.premium; }
  function avatarSrc(a) { return !a ? "" : a.indexOf("/assets/") === 0 ? a : "/m/" + encodeURIComponent(a); }
  function link() { return location.origin + "/" + state.user.username; }
  // Copies text and only says so when it worked; falls back to the old selection trick where the clipboard API is blocked.
  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      if (ok) toast(okMsg); else toast("Couldn't copy. Select the text and copy it.", true);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    else fallback();
  }
  function copyLink() { copyText(link(), "Link copied"); }
  function share() {
    if (navigator.share) navigator.share({ title: state.user.display_name || state.user.username, url: link() }).catch(function () {});
    else copyLink();
  }
  function brandIcon(key) {
    if (key === "email") return I.mail;
    if (key === "link") return I.globe;
    if (key === "download") return I.dl;
    var b = BRAND[key];
    return '<span class="brand-icon" style="--c:' + (b ? b.color : "#fff") + ";--icon:url('https://cdn.jsdelivr.net/npm/simple-icons@13/icons/" + key + ".svg')\"></span>";
  }
  function avatarHtml(cls) {
    var u = state.user;
    return u.avatar ? '<img class="' + (cls || "") + '" src="' + esc(avatarSrc(u.avatar)) + '" alt="">' : '<span class="' + (cls || "") + ' letter">' + esc((u.display_name || u.username).slice(0, 1).toUpperCase()) + "</span>";
  }
  function detect(raw) {
    var v = String(raw || "").trim();
    if (/^mailto:/i.test(v) || /^[^@\s/]+@[^@\s/]+\.[a-z]{2,}$/i.test(v)) return "email";
    try {
      var h = new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : "https://" + v).hostname.replace(/^www\./, "").toLowerCase();
      for (var i = 0; i < HOSTS.length; i++) if (HOSTS[i][0].test(h)) return HOSTS[i][1];
    } catch (e) {}
    return "link";
  }
  function hostLabel(raw) {
    try { return new URL(/^[a-z]+:/i.test(raw) ? raw : "https://" + raw).hostname.replace(/^www\./, ""); } catch (e) { return "My link"; }
  }
  // Sets a theme value. Free users picking a premium value see it in the preview only.
  function setTry(key, v) {
    var isPrem = TRY[key] && TRY[key].indexOf(v) !== -1;
    if (!prem() && isPrem) { if (!(key in tried)) tried[key] = state.theme[key]; }
    else if (key in tried) delete tried[key];
    state.theme[key] = v;
    drawTryBar();
  }
  function drawTryBar() {
    var bar = $("#try-bar");
    if (!bar) return;
    var n = Object.keys(tried).length;
    bar.hidden = !n;
    if (n) $("b", bar).textContent = n === 1 ? "1 Premium feature" : n + " Premium features";
  }
  function premTag() { return prem() ? "" : '<a class="pro-tag" href="#premium" data-page="premium">Premium</a>'; }

  // ---------- saving (automatic) ----------

  function setStatus(text, kind) {
    var el = $("#save-state");
    if (!el) return;
    el.className = "save-state " + (kind || "");
    el.innerHTML = (kind === "ok" ? I.check : "") + "<span>" + text + "</span>";
  }

  // ---------- undo ----------
  // Each burst of changes (until it saves) is one undo step.
  var undoStack = [], stable = null, burst = false;
  function snap() { return JSON.stringify({ theme: Object.assign({}, state.theme), tried: tried, links: state.links, d: state.user.display_name, b: state.user.bio }); }
  function drawUndo() { var b = $("#undo"); if (b) b.disabled = !undoStack.length; }
  function undo() {
    if (!undoStack.length) return;
    clearTimeout(saveTimer);
    var s = JSON.parse(undoStack.pop());
    state.theme = s.theme; tried = s.tried; state.links = s.links; state.user.display_name = s.d; state.user.bio = s.b;
    stable = snap(); burst = false;
    drawPane(); drawTryBar(); drawUndo(); drawSide();
    needsReload = true; save();
    toast("Undone");
  }

  // Call after any change. `reload` = the preview needs a reload to show it.
  function changed(reload) {
    if (!burst && stable) { undoStack.push(stable); if (undoStack.length > 50) undoStack.shift(); burst = true; drawUndo(); }
    if (reload) needsReload = true;
    pushPreview();
    setStatus("Saving…", "wait");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 650);
  }
  function changedKey(key) { changed(structural(key)); }

  function save() {
    clearTimeout(saveTimer); saveTimer = 0;
    if (saving) { queued = true; return; }
    saving = true;
    burst = false; stable = snap();
    setStatus("Saving…", "wait");
    var send = Object.assign({}, state.theme, tried);
    api("POST", "/api/profile", { display_name: state.user.display_name, bio: state.user.bio, avatar: state.user.avatar, links: state.links, theme: send })
      .then(function (res) {
        // Keep what's being typed; only take the server's cleaned values for things it changed.
        var trying = {};
        Object.keys(tried).forEach(function (k) { trying[k] = state.theme[k]; });
        // If something changed while this save was on its way, keep the newer values: the next save sends them.
        if (!queued && !saveTimer) state.theme = Object.assign(state.theme, res.theme, trying);
        if (queued || saveTimer) setStatus("Saving…", "wait"); else setStatus("All changes saved", "ok");
        if (res.locked && res.locked.length) toast("Some settings need Premium, so they weren't saved.", true);
        if (needsReload) { needsReload = false; reloadPreview(); }
        drawSide();
      })
      .then(function () { saveTries = 0; unsaved = false; })
      .catch(function (e) {
        setStatus("Not saved", "bad");
        unsaved = true;
        // No connection: keep the changes and try again by itself, a little later each time.
        if (e.offline && saveTries < 6) {
          if (!saveTries) toast("No connection. Your changes are kept and will save when you're back online.", true);
          setStatus("Waiting for connection…", "bad");
          saveTries++;
          clearTimeout(saveTimer);
          saveTimer = setTimeout(save, 2500 * saveTries);
          return;
        }
        if (!e.offline) saveTries = 0;
        toast(e.message, true);
      })
      .finally(function () { saving = false; if (queued) { queued = false; save(); } });
  }
  var saveTries = 0, unsaved = false; // unsaved: the last save failed, so leaving the page would lose edits
  window.addEventListener("online", function () { if (saveTries) { saveTries = 1; save(); } });
  window.addEventListener("beforeunload", function (e) { if (saving || saveTimer || unsaved) { e.preventDefault(); e.returnValue = ""; } });

  // ---------- preview ----------

  function frames() { return $$("iframe.pv-frame"); }
  function pushPreview() {
    frames().forEach(function (f) {
      if (f.contentWindow) f.contentWindow.postMessage({ type: "stripes-preview", theme: state.theme, user: { display_name: state.user.display_name, bio: state.user.bio } }, location.origin);
    });
  }
  function reloadPreview() {
    frames().forEach(function (f) { f.src = "/" + state.user.username + "?preview=1&t=" + Date.now(); });
  }
  function playIntro() {
    var t = state.theme;
    if (matchMedia("(max-width: 1180px)").matches && !$(".pv-modal")) document.body.classList.add("show-preview");
    frames().forEach(function (f) {
      if (f.contentWindow) f.contentWindow.postMessage({ type: "stripes-intro", style: t.intro, text: t.introText, speed: t.introSpeed }, location.origin);
    });
  }
  window.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data) return;
    if (e.data.type === "stripes-preview-ready") pushPreview();
    // Clicking part of the page in the preview opens the setting for it.
    if (e.data.type === "stripes-jump" && PAGES[e.data.tab]) {
      document.body.classList.remove("show-preview");
      closeBig();
      jump(e.data.tab, e.data.focus);
    }
  });
  function openBig() {
    if ($(".pv-modal")) return;
    var m = document.createElement("div");
    m.className = "pv-modal";
    m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Full-size preview");
    m.innerHTML = '<div class="pv-modal-in"><header><b>Preview</b><span>How visitors see stripes.lol/' + esc(state.user.username) + '</span><button class="ed-btn" id="big-intro">' + I.play + 'Play intro</button><button class="icon-btn" id="big-close" title="Close (Esc)" aria-label="Close preview">' + I.x + '</button></header>' +
      '<iframe class="pv-frame" title="Full-size preview" src="/' + esc(state.user.username) + '?preview=1"></iframe></div>';
    document.body.appendChild(m);
    requestAnimationFrame(function () { m.classList.add("show"); });
    m.addEventListener("click", function (e) { if (e.target === m) closeBig(); });
    $("#big-close", m).addEventListener("click", closeBig);
    $("#big-intro", m).addEventListener("click", playIntro);
    $("#big-close", m).focus({ preventScroll: true });
  }
  function closeBig() {
    var m = $(".pv-modal");
    if (!m) return;
    m.classList.remove("show");
    var opener = $("#pv-big"); if (opener && m.contains(document.activeElement)) opener.focus({ preventScroll: true });
    setTimeout(function () { if (m.parentNode) m.parentNode.removeChild(m); }, 250);
  }

  // Escape backs out of whatever is open on top: big preview, account menu, phone drawer or phone preview.
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    closeBig();
    var menu = $("#me-menu");
    if (menu) menu.hidden = true;
    document.body.classList.remove("side-open", "show-preview");
  });

  // ---------- uploads (chunked, with progress) ----------

  function uploadFile(file, kind) {
    var item = { name: file.name, pct: 0, error: "" };
    uploads.push(item);
    drawUploads();
    function fail(msg) { item.error = msg; drawUploads(); toast(msg, true); setTimeout(function () { uploads.splice(uploads.indexOf(item), 1); drawUploads(); }, 5000); throw new Error(msg); }
    return api("POST", "/api/upload/start", { name: file.name, size: file.size, type: file.type || "application/octet-stream", kind: kind })
      .catch(function (e) { fail(e.message); })
      .then(function (start) {
        var n = 0;
        function next() {
          if (n >= start.chunks) return Promise.resolve();
          var piece = file.slice(n * start.chunk, Math.min(file.size, (n + 1) * start.chunk));
          return sendPiece(start.id, n, piece, function (loaded) {
            item.pct = Math.round(((n * start.chunk + loaded) / file.size) * 100);
            drawUploads();
          }, 0).then(function () { n++; return next(); });
        }
        return next().then(function () { return api("POST", "/api/upload/" + start.id + "/finish"); })
          // a failed upload is thrown away now, so it does not count against storage or block the next one
          .catch(function (e) { api("DELETE", "/api/upload/" + start.id).catch(function () {}); throw e; });
      })
      .then(function (res) {
        item.pct = 100; drawUploads();
        setTimeout(function () { uploads.splice(uploads.indexOf(item), 1); drawUploads(); }, 900);
        return res;
      }, function (e) { if (!item.error) fail(e.message); throw e; });
  }

  // One piece over XHR (so progress can be shown), retried up to 3 times.
  function sendPiece(id, n, blob, onProgress, attempt) {
    return new Promise(function (resolve, reject) {
      var x = new XMLHttpRequest();
      x.open("PUT", "/api/upload/" + id + "/" + n);
      x.upload.onprogress = function (e) { if (e.lengthComputable) onProgress(e.loaded); };
      x.onload = function () {
        if (x.status >= 200 && x.status < 300) return resolve();
        var msg = "Upload failed";
        try { msg = JSON.parse(x.responseText).error || msg; } catch (e) {}
        if (attempt < 3 && x.status >= 500) return setTimeout(function () { sendPiece(id, n, blob, onProgress, attempt + 1).then(resolve, reject); }, 800 * (attempt + 1));
        reject(new Error(msg));
      };
      x.onerror = function () {
        if (attempt < 3) return setTimeout(function () { sendPiece(id, n, blob, onProgress, attempt + 1).then(resolve, reject); }, 800 * (attempt + 1));
        reject(new Error("Connection lost during upload."));
      };
      x.send(blob);
    });
  }

  function drawUploads() {
    var box = $("#uploads");
    if (!box) return;
    box.innerHTML = uploads.map(function (u) {
      return '<div class="up' + (u.error ? " bad" : u.pct >= 100 ? " done" : "") + '"><div class="up-row"><span>' + esc(u.name) + "</span><b>" + (u.error ? "Failed" : u.pct + "%") + '</b></div><div class="up-bar"><i style="width:' + (u.error ? 100 : u.pct) + '%"></i></div>' + (u.error ? '<small>' + esc(u.error) + "</small>" : "") + "</div>";
    }).join("");
  }

  function uploadMany(list, kind) {
    var files = Array.prototype.slice.call(list || []);
    var chain = Promise.resolve();
    files.forEach(function (f) { chain = chain.then(function () { return uploadFile(f, kind).catch(function () {}); }); });
    return chain.then(refresh);
  }

  // After uploads/deletes: fetch fresh data but keep anything not yet saved.
  var FILE_KEYS = ["background", "bgFile", "musicFiles", "cursorFile", "badgeFile", "fontFile", "bannerFile"];
  function refresh() {
    var keep = { d: state.user.display_name, b: state.user.bio, l: state.links, t: state.theme, c: state._code };
    return api("GET", "/api/me").then(function (d) {
      var serverTheme = d.theme;
      state = d;
      state._code = keep.c;
      state.user.display_name = keep.d; state.user.bio = keep.b; state.links = keep.l;
      state.theme = Object.assign({}, keep.t);
      FILE_KEYS.forEach(function (k) { state.theme[k] = serverTheme[k]; });
      if (serverTheme.font === "custom" || keep.t.font === "custom") state.theme.font = serverTheme.font;
      var oldFace = document.getElementById("ed-font-face"); if (oldFace) oldFace.parentNode.removeChild(oldFace);
      drawPane();
      drawSide();
      reloadPreview();
    });
  }

  // ---------- the frame: sidebar, header, page, preview ----------

  function render() {
    var u = state.user;
    root.className = "ed dz";
    root.innerHTML =
      '<aside class="dz-side" id="side" aria-label="Dashboard">' +
      '<a class="dz-logo" href="/">' + LOGO + "<span>stripes.lol</span></a>" +
      '<button class="dz-search" id="open-search" type="button">' + I.search + "<span>Search settings</span><kbd>Ctrl K</kbd></button>" +
      '<nav class="dz-nav">' + NAV.map(function (g) {
        return '<div class="dz-group"><p>' + g[0] + "</p>" + g[1].map(function (it) {
          return '<a href="#' + it[0] + '" class="dz-item" data-page="' + it[0] + '">' + I[it[2]] + "<span>" + it[1] + "</span>" + (it[0] === "code" && !prem() ? '<em class="dz-pro-tag">Pro</em>' : "") + "</a>";
        }).join("") + "</div>";
      }).join("") + "</nav>" +
      '<div class="dz-foot">' +
      '<div class="dz-me"><span class="dz-av">' + avatarHtml() + '</span><span class="dz-me-t"><b>' + esc(u.display_name || u.username) + "</b><small>@" + esc(u.username) + " · UID " + u.id + '</small></span><button class="icon-btn" id="me-btn" type="button" title="More" aria-haspopup="menu">' + I.dots + "</button>" +
      '<div class="dz-menu" id="me-menu" role="menu" hidden>' +
      '<a role="menuitem" href="/' + esc(u.username) + '" target="_blank" rel="noopener">' + I.ext + "Open my page</a>" +
      '<button role="menuitem" type="button" data-act="copy">' + I.copy + "Copy my link</button>" +
      (navigator.share ? '<button role="menuitem" type="button" data-act="share">' + I.share + "Share</button>" : "") +
      '<a role="menuitem" href="' + DISCORD + '" target="_blank" rel="noopener">' + I.chat + "Help on Discord</a>" +
      '<button role="menuitem" type="button" data-act="logout" class="bad">' + I.logout + "Log out</button></div></div>" +
      "</div></aside>" +
      '<div class="dz-scrim" id="scrim"></div>' +
      '<main class="dz-main">' +
      '<header class="dz-head"><button class="icon-btn dz-burger" id="burger" type="button" title="Menu" aria-label="Menu" aria-expanded="false">' + I.menu + "</button>" +
      '<div class="dz-title"><h1 id="pg-title"></h1><p id="pg-sub"></p></div>' +
      '<div class="dz-actions"><span id="save-state" class="save-state ok" role="status">' + I.check + "<span>All changes saved</span></span>" +
      '<button class="icon-btn" id="undo" type="button" title="Undo (Ctrl+Z)" disabled>' + I.undo + "</button>" +
      '<a class="ed-btn" href="/' + esc(u.username) + '" target="_blank" rel="noopener">' + I.ext + "<span>View page</span></a></div></header>" +
      '<div class="try-bar" id="try-bar" hidden>' + I.gem + '<span>You\'re trying <b></b>.<i class="try-note"> Only you can see it.</i></span><button class="ed-btn ghost" type="button" id="try-off">Remove</button><a class="ed-btn primary" href="#premium" data-page="premium">Keep it · $3.99</a></div>' +
      '<div class="dz-body" id="dz-body"><section class="ed-pane dz-pane" id="pane"></section>' +
      '<aside class="ed-preview" id="pv"><div class="pv-bar"><span class="pv-live"><i></i>Live preview</span><button class="pv-btn" id="pv-intro" type="button">' + I.play + 'Play intro</button><button class="pv-btn icon" id="pv-big" type="button" title="Bigger preview">' + I.expand + "</button></div>" +
      '<div class="phone"><div class="phone-notch"></div><iframe class="pv-frame" id="preview" title="Live preview of your page" src="/' + esc(u.username) + '?preview=1"></iframe></div>' +
      '<p class="ed-preview-note">' + TAP + ' anything in the preview to edit it.</p></aside></div>' +
      "</main>" +
      '<button class="ed-fab" id="show-preview" type="button"><span class="fab-open">' + I.phone + 'Preview</span><span class="fab-close">' + I.x + "Close</span></button>" +
      '<div id="uploads" class="ed-uploads"></div>';

    root.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-page]");
      if (a && root.contains(a)) { e.preventDefault(); go(a.dataset.page); }
    });
    $("#open-search").addEventListener("click", openSearch);
    $("#undo").addEventListener("click", undo);
    $("#try-off").addEventListener("click", function () {
      // Put every tried Premium setting back to what it was before the try.
      Object.keys(tried).forEach(function (k) { state.theme[k] = tried[k]; delete tried[k]; });
      drawTryBar(); drawPane(); changed(true);
      toast("Removed the Premium preview");
    });
    $("#burger").addEventListener("click", function () {
      var open = document.body.classList.toggle("side-open");
      // opening the menu from the keyboard lands on the current page's entry
      if (open) setTimeout(function () { var cur = $(".dz-item.on"); if (cur) cur.focus({ preventScroll: true }); }, 60);
    });
    // The menu also closes from the backdrop, Escape and picking a page, so read its state off the body.
    if (window.MutationObserver) new MutationObserver(function () { var b = document.getElementById("burger"); if (!b) return; var isOpen = document.body.classList.contains("side-open"); b.setAttribute("aria-expanded", isOpen ? "true" : "false"); var side = $(".dz-side"); if (!isOpen && side && side.contains(document.activeElement) && b.offsetParent) b.focus({ preventScroll: true }); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    $("#scrim").addEventListener("click", function () { document.body.classList.remove("side-open"); });
    $("#show-preview").addEventListener("click", function () { document.body.classList.toggle("show-preview"); });
    $("#pv").addEventListener("click", function (e) { if (e.target.id === "pv") document.body.classList.remove("show-preview"); });
    $("#pv-intro").addEventListener("click", playIntro);
    $("#pv-big").addEventListener("click", openBig);
    var menu = $("#me-menu");
    $("#me-btn").setAttribute("aria-label", "Account menu");
    $(".dz-me").addEventListener("click", function (e) { if (menu.contains(e.target)) return; e.stopPropagation(); menu.hidden = !menu.hidden; });
    document.addEventListener("click", function (e) { if (!menu.hidden && !menu.contains(e.target)) menu.hidden = true; });
    menu.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]");
      menu.hidden = true;
      if (!b) return;
      if (b.dataset.act === "copy") copyLink();
      if (b.dataset.act === "share") share();
      if (b.dataset.act === "logout") api("POST", "/api/logout", {}).then(function () { location.href = "/"; });
    });
    drawSide();
    go(page, true);
    drawTryBar();
    stable = snap();
  }

  // Sidebar: highlight the page, setup progress.
  function drawSide() {
    $$(".dz-item").forEach(function (a) { var on = a.dataset.page === page; a.classList.toggle("on", on); if (on) { a.setAttribute("aria-current", "page"); var nav = a.closest(".dz-nav"); if (nav && nav.scrollHeight > nav.clientHeight) { var ar = a.getBoundingClientRect(), nr = nav.getBoundingClientRect(); if (ar.top < nr.top) nav.scrollTop -= nr.top - ar.top + 8; else if (ar.bottom > nr.bottom) nav.scrollTop += ar.bottom - nr.bottom + 8; } } else a.removeAttribute("aria-current"); });;
    var s = steps(), done = s.filter(function (x) { return x[1]; }).length;
    var chip = $("#setup-chip");
    if (chip) {
      chip.hidden = done === s.length;
      $("#setup-n").textContent = done + " of " + s.length + " done";
      $("#setup-ring .v").style.strokeDashoffset = String(94.25 * (1 - done / s.length));
    }
    var av = $(".dz-av");
    if (av) av.innerHTML = avatarHtml();
    var nm = $(".dz-me-t b");
    if (nm) nm.textContent = state.user.display_name || state.user.username;
  }

  function go(p, first) {
    if (OLD_TABS[p]) p = OLD_TABS[p];
    if (!PAGES[p]) p = "overview";
    var same = p === page && !first;
    page = p;
    // Each page gets its own history entry, so Back and Forward move between pages.
    if (first || same || location.hash === "#" + p) history.replaceState(null, "", "#" + p);
    else history.pushState(null, "", "#" + p);
    document.body.classList.remove("side-open", "show-preview");
    document.body.classList.toggle("no-preview", !WITH_PREVIEW[p]);
    $("#pg-title").textContent = PAGES[p][0];
    $("#pg-sub").textContent = p === "premium" && state.user && state.user.premium ? "You have Premium. Everything below is yours." : PAGES[p][1];
    document.title = PAGES[p][0] + " · stripes.lol dashboard";
    drawSide();
    if (!same) { drawPane(); window.scrollTo({ top: 0, behavior: first ? "auto" : "smooth" }); }
  }
  function jump(p, focus) {
    go(p);
    if (!focus) return;
    setTimeout(function () {
      var f = $(focus);
      if (!f) return;
      var box = f.closest(".ed-card") || f;
      box.scrollIntoView({ block: "center", behavior: "smooth" });
      box.classList.remove("flash"); void box.offsetWidth; box.classList.add("flash");
      var input = f.matches("input,textarea") ? f : $("input:not([type=checkbox]):not([type=range]):not([type=file]), textarea", f);
      if (input && !input.disabled) setTimeout(function () { input.focus({ preventScroll: true }); }, 350);
      else if (f.matches("button")) setTimeout(function () { f.focus({ preventScroll: true }); }, 350);
    }, 80);
  }

  function drawPane() {
    var el = $("#pane");
    var hadFocus = el.contains(document.activeElement);
    el.classList.remove("in");
    ({ overview: overviewPane, analytics: analyticsPane, profile: profilePane, appearance: appearancePane, intro: introPane, effects: effectsPane, links: linksPane, music: musicPane, code: codePane, files: filesPane, premium: premiumPane, settings: settingsPane })[page](el);
    void el.offsetWidth;
    el.classList.add("in");
    if (hadFocus && !el.contains(document.activeElement)) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
    drawUploads();
  }

  // ---------- shared building blocks ----------

  function card(title, body, note, id, cls) {
    return '<section class="ed-card' + (cls ? " " + cls : "") + '"' + (id ? ' id="' + id + '"' : "") + "><header><h2>" + title + "</h2>" + (note ? "<p>" + note + "</p>" : "") + "</header>" + body + "</section>";
  }
  function seg(key, options) {
    return '<div class="seg" role="group">' + options.map(function (o) {
      var lock = TRY[key] && TRY[key].indexOf(o[0]) !== -1 && !prem();
      return '<button type="button" class="seg-b' + (state.theme[key] === o[0] ? " on" : "") + '" data-seg="' + key + '" data-v="' + o[0] + '">' + o[1] + (lock ? ' <em class="try">Try</em>' : "") + "</button>";
    }).join("") + "</div>";
  }
  function range2(key, label, min, max, unit) {
    var v = state.theme[key];
    return '<div class="ed-field rng-field"><span class="rng-top"><label for="rng-' + key + '">' + label + '</label><span class="rng-val"><b id="' + key + '-v">' + v + "</b>" + unit + "</span></span>" +
      '<span class="rng"><input type="range" id="rng-' + key + '" min="' + min + '" max="' + max + '" data-r="' + key + '" data-unit="' + unit + '" value="' + v + '"><span class="rng-tip" aria-hidden="true">' + v + unit + "</span></span></div>";
  }
  function toggle(key, label, sub, locked) {
    return '<label class="ed-toggle' + (locked ? " locked" : "") + '"><span>' + label + (locked ? premTag() : "") + (sub ? "<small>" + sub + "</small>" : "") + '</span><span class="switch"><input type="checkbox" data-t="' + key + '"' + (state.theme[key] && !locked ? " checked" : "") + (locked ? " disabled" : "") + "><i></i></span></label>";
  }
  function textIn(key, label, max, placeholder, small) {
    return '<label class="ed-field">' + label + (small ? " <small>" + small + "</small>" : "") + '<input data-x="' + key + '" maxlength="' + max + '" value="' + esc(state.theme[key]) + '" placeholder="' + esc(placeholder || "") + '"></label>';
  }
  // Wires the generic controls above inside el.
  function wire(el) {
    var t = state.theme;
    $$("[data-seg]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.dataset.seg;
        setTry(k, b.dataset.v);
        $$('[data-seg="' + k + '"]', el).forEach(function (o) { o.classList.toggle("on", o === b); });
        changedKey(k);
      });
    });
    $$("[data-r]", el).forEach(function (f) {
      f.addEventListener("input", function () { t[f.dataset.r] = Number(f.value); var v = $("#" + f.dataset.r + "-v"); if (v) v.textContent = f.value; changedKey(f.dataset.r); });
    });
    $$("[data-t]", el).forEach(function (f) {
      f.addEventListener("change", function () { t[f.dataset.t] = f.checked; changedKey(f.dataset.t); });
    });
    $$("[data-x]", el).forEach(function (f) {
      f.addEventListener("input", function () { t[f.dataset.x] = f.value; changedKey(f.dataset.x); });
    });
    wireDD(el, function (key, v) {
      if (key === "effect") { setTry("effect", v); changedKey(key); return; }
      t[key] = v;
      if (key === "font" && v === "custom") { var font = media("font")[0]; if (font) t.fontFile = font.id; }
      changedKey(key);
    });
    wireDeletes(el);
  }

  function dropZone(id, label, sub, icon, accept, multiple) {
    return '<label class="drop" id="' + id + '">' + icon + "<b>" + label + "</b><span>" + sub + '</span><input type="file" accept="' + accept + '"' + (multiple ? " multiple" : "") + " hidden></label>";
  }
  function wireDrop(el, id, kind) {
    var zone = $("#" + id, el);
    if (!zone) return;
    var input = $("input", zone);
    input.addEventListener("change", function () { uploadMany(input.files, kind); input.value = ""; });
    ["dragenter", "dragover"].forEach(function (ev) { zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.add("over"); }); });
    ["dragleave", "drop"].forEach(function (ev) { zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.remove("over"); }); });
    zone.addEventListener("drop", function (e) { uploadMany(e.dataTransfer.files, kind); });
  }
  // a button about to be switched off hands the keyboard to the pane, so focus is not lost
  function keepFocus(b) { var el = $("#pane"); if (el && document.activeElement === b) { el.tabIndex = -1; el.focus({ preventScroll: true }); } }
  function wireDeletes(el) {
    $$("[data-del]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        keepFocus(b); b.disabled = true;
        api("DELETE", "/api/files/" + b.dataset.del).then(function () { toast("Removed"); return refresh(); }).catch(function (e) { b.disabled = false; toast(e.message, true); });
      });
    });
  }
  function current(thumb, name, id, sub) {
    return '<div class="current">' + thumb + "<div><b>" + esc(name) + "</b>" + (sub ? "<small>" + sub + "</small>" : "") + '</div><button class="icon-btn danger" type="button" data-del="' + esc(id) + '" title="Remove">' + I.trash + "</button></div>";
  }

  // A dropdown that looks like the rest of the dashboard. options: [value, label, locked, css font, try]
  function dd(key, options, extra) {
    var cur = options.filter(function (o) { return o[0] === state.theme[key]; })[0] || options[0];
    return '<div class="dd" data-dd="' + key + '"><button type="button" class="dd-btn" aria-haspopup="listbox"' + (cur[3] ? ' style="font-family:' + cur[3] + '"' : "") + "><span>" + esc(cur[1]) + '</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button>' +
      '<div class="dd-menu" role="listbox">' + options.map(function (o) {
        return '<button type="button" role="option" class="dd-opt' + (o[0] === cur[0] ? " on" : "") + '" data-v="' + esc(o[0]) + '"' + (o[2] ? " disabled" : "") + (o[3] ? ' style="font-family:' + o[3] + '"' : "") + "><span>" + esc(o[1]) + "</span>" + (o[2] ? "<em>Premium</em>" : o[4] ? '<em class="try">Try</em>' : o[0] === cur[0] ? I.check : "") + "</button>";
      }).join("") + (extra || "") + "</div></div>";
  }
  function wireDD(el, onPick) {
    $$(".dd", el).forEach(function (d) {
      var btn = $(".dd-btn", d);
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = d.classList.contains("open");
        $$(".dd.open").forEach(shutDD);
        if (!open) d.classList.add("open");
        btn.setAttribute("aria-expanded", open ? "false" : "true");
      });
      $$(".dd-opt", d).forEach(function (o) {
        o.addEventListener("click", function () {
          d.classList.remove("open");
          btn.setAttribute("aria-expanded", "false"); btn.focus({ preventScroll: true });
          $$(".dd-opt", d).forEach(function (x) { x.classList.toggle("on", x === o); });
          btn.querySelector("span").textContent = o.querySelector("span").textContent;
          btn.style.fontFamily = o.style.fontFamily;
          onPick(d.dataset.dd, o.dataset.v);
        });
      });
    });
  }
  document.addEventListener("click", function (e) { if (!e.target.closest || !e.target.closest(".dd")) $$(".dd.open").forEach(shutDD); });
  // closing a dropdown always updates what it reports to screen readers
  function shutDD(o) { o.classList.remove("open"); var b = $(".dd-btn", o); if (b) b.setAttribute("aria-expanded", "false"); }
  // Show / Hide on a password box
  document.addEventListener("click", function (e) {
    var eye = e.target.closest && e.target.closest("[data-eye]");
    if (!eye) return;
    var box = document.getElementById(eye.getAttribute("data-eye"));
    if (!box) return;
    var show = box.type === "password";
    box.type = show ? "text" : "password";
    eye.textContent = show ? "Hide" : "Show";
    eye.setAttribute("aria-label", show ? "Hide password" : "Show password");
    eye.setAttribute("aria-pressed", show ? "true" : "false");
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") $$(".dd.open").forEach(function (o) { shutDD(o); var b = $(".dd-btn", o); if (b) b.focus(); }); });

  // Upload buttons are labels around a hidden file input. Make them reachable and usable from the keyboard.
  function uploadLabels() {
    $$("label").forEach(function (l) {
      if (l.hasAttribute("tabindex") || !l.querySelector('input[type="file"]')) return;
      l.setAttribute("tabindex", "0");
      l.setAttribute("role", "button");
    });
  }
  // Sliders fill up to the thumb, so the value reads at a glance.
  function paintRange(r) {
    var min = parseFloat(r.min) || 0, max = parseFloat(r.max || "100"), v = parseFloat(r.value) || 0;
    var pc = max > min ? String(Math.max(0, Math.min(1, (v - min) / (max - min)))) : "0";
    r.style.setProperty("--p", pc);
    var w = r.parentElement;
    if (w && w.classList.contains("rng")) {
      w.style.setProperty("--p", pc);
      var tip = w.querySelector(".rng-tip");
      if (tip) tip.textContent = r.value + (r.dataset.unit || "");
    }
  }
  function paintRanges() { $$('input[type="range"]').forEach(paintRange); }
  document.addEventListener("input", function (e) { if (e.target && e.target.type === "range") paintRange(e.target); }, true);
  // Option buttons show the picked one with a highlight; mirror that as aria-pressed so it is announced too.
  var PICKS = "button.seg-b, button.dd-opt, button.lay, button[data-fx], button[data-intro], button[data-mode], button.sw, button[data-ob-c], button[data-ob-lay]";
  function markPicks(scope) {
    var list = scope.querySelectorAll ? Array.prototype.slice.call(scope.querySelectorAll(PICKS)) : [];
    if (scope.matches && scope.matches(PICKS)) list.push(scope);
    for (var i = 0; i < list.length; i++) {
      var want = list[i].classList.contains("on") ? "true" : "false";
      if (list[i].getAttribute("aria-pressed") !== want) list[i].setAttribute("aria-pressed", want);
    }
  }
  if (window.MutationObserver) {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === "attributes") { if (m.target.matches && m.target.matches(PICKS)) markPicks(m.target.parentNode || document); }
        else for (var j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].nodeType === 1) markPicks(m.addedNodes[j]);
      }
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  }
  var labelTimer = 0;
  new MutationObserver(function () { clearTimeout(labelTimer); labelTimer = setTimeout(function () { uploadLabels(); paintRanges(); }, 60); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var l = e.target;
    if (!l || l.tagName !== "LABEL" || l.getAttribute("role") !== "button") return;
    var input = l.querySelector('input[type="file"]');
    if (input) { e.preventDefault(); input.click(); }
  });

  // ---------- colour picker (saturation/brightness square, hue strip, hex) ----------

  function hexToHsv(h) {
    var r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, hue = 0;
    if (d) hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: (hue * 60 + 360) % 360, s: max ? d / max : 0, v: max };
  }
  function hsvToHex(h, s, v) {
    var f = function (n) { var k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
    return "#" + [f(5), f(3), f(1)].map(function (x) { return Math.round(x * 255).toString(16).padStart(2, "0"); }).join("");
  }
  var picker = null;
  function openPicker(btn, onChange) {
    if (!picker) {
      picker = document.createElement("div");
      picker.className = "cp-pop";
      picker.innerHTML = '<div class="cp-sv"><i></i></div><div class="cp-hue"><i></i></div><div class="cp-row"><span class="cp-prev"></span><span class="cp-hash">#</span><input class="cp-hex" maxlength="6" spellcheck="false" aria-label="Hex colour"></div>' +
        '<div class="swatches">' + SWATCHES.map(function (c) { return '<button type="button" class="sw" data-v="' + c + '" style="--c:' + c + '" title="' + c.toUpperCase() + '" aria-label="' + c.toUpperCase() + '"></button>'; }).join("") + "</div>";
      document.body.appendChild(picker);
      picker.addEventListener("click", function (e) {
        var sw = e.target.closest && e.target.closest(".sw");
        if (sw) { picker._hsv = hexToHsv(sw.dataset.v); picker._sync(true); }
      });
      document.addEventListener("pointerdown", function (e) { if (picker.classList.contains("show") && !picker.contains(e.target) && !e.target.closest(".cp-btn")) picker.classList.remove("show"); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") picker.classList.remove("show"); });
      // It is pinned to the screen, so close it when the page scrolls away underneath.
      window.addEventListener("scroll", function (e) { if (picker.classList.contains("show") && !picker.contains(e.target) && !(picker._hold > Date.now())) picker.classList.remove("show"); }, true);
      window.addEventListener("resize", function () { picker.classList.remove("show"); });
      function drag(area, fn) {
        area.addEventListener("pointerdown", function (e) {
          area.setPointerCapture(e.pointerId);
          var move = function (ev) { var r = area.getBoundingClientRect(); fn(Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height))); };
          move(e);
          area.onpointermove = move;
          area.onpointerup = function () { area.onpointermove = null; };
        });
      }
      drag($(".cp-sv", picker), function (x, y) { picker._hsv.s = x; picker._hsv.v = 1 - y; picker._sync(true); });
      drag($(".cp-hue", picker), function (x) { picker._hsv.h = x * 359.9; picker._sync(true); });
      $(".cp-hex", picker).addEventListener("input", function (e) {
        var v = e.target.value.replace(/[^0-9a-f]/gi, "");
        if (v.length === 6) { picker._hsv = hexToHsv("#" + v); picker._sync(true, true); }
      });
    }
    picker._hsv = hexToHsv(btn.dataset.value);
    picker._sync = function (emit, fromHex) {
      var c = picker._hsv, hex = hsvToHex(c.h, c.s, c.v);
      $(".cp-sv", picker).style.background = "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(" + c.h + ", 100%, 50%))";
      var dot = $(".cp-sv i", picker); dot.style.left = c.s * 100 + "%"; dot.style.top = (1 - c.v) * 100 + "%"; dot.style.background = hex;
      $(".cp-hue i", picker).style.left = (c.h / 360) * 100 + "%";
      $(".cp-prev", picker).style.background = hex;
      if (!fromHex) $(".cp-hex", picker).value = hex.slice(1);
      $$(".sw", picker).forEach(function (s) { s.classList.toggle("on", s.dataset.v === hex); });
      if (emit) onChange(hex);
    };
    picker._sync(false);
    // Open under the button, or above it when there is no room below.
    var r = btn.getBoundingClientRect(), h = picker.offsetHeight, w = picker.offsetWidth;
    var top = r.bottom + 8;
    var over = top + h - (window.innerHeight - 12);
    if (over > 0 && r.top - h - 8 < 76) {
      // No room below, and above it would cover the top bar: scroll the page up just enough instead.
      picker._hold = Date.now() + 400; window.scrollBy({ top: over, left: 0, behavior: "instant" });
      r = btn.getBoundingClientRect();
      top = r.bottom + 8;
    }
    if (top + h > window.innerHeight - 12) top = r.top - h - 8;
    picker.style.left = Math.min(window.innerWidth - w - 12, Math.max(12, r.left)) + "px";
    picker.style.top = Math.max(12, Math.min(window.innerHeight - h - 12, top)) + "px";
    picker.classList.add("show");
  }
  function colorBtn(key, label) {
    var t = state.theme;
    return '<button type="button" class="cp-btn" data-c="' + key + '" data-value="' + esc(t[key]) + '" aria-haspopup="dialog"><i style="background:' + esc(t[key]) + '"></i><span><b>' + label + "</b><code>" + esc(t[key].toUpperCase()) + "</code></span>" + I.down + "</button>";
  }
  function wireColors(el) {
    function setColor(key, hex) {
      state.theme[key] = hex;
      var b = $('.cp-btn[data-c="' + key + '"]', el);
      if (b) { b.dataset.value = hex; b.querySelector("i").style.background = hex; b.querySelector("code").textContent = hex.toUpperCase(); }
      changedKey(key);
    }
    $$(".cp-btn", el).forEach(function (b) { b.addEventListener("click", function () { openPicker(b, function (hex) { setColor(b.dataset.c, hex); }); }); });
  }

  // ---------- Overview ----------

  // The setup checklist: [label, done, page, where]
  function steps() {
    var u = state.user, t = state.theme;
    return [
      ["Add a profile picture", !!u.avatar, "profile", "#set-avatar"],
      ["Write a bio", !!(u.bio && u.bio.trim()), "profile", "#set-bio textarea"],
      ["Add your links", state.links.length > 0, "links", "#set-add"],
      ["Pick your colours", t.accent !== "#ef4444" || t.bg !== "#0b0b0d" || t.text !== "#f4f4f5", "appearance", "#set-colours"],
      ["Set a background", t.background !== "none", "appearance", "#set-bg"],
      ["Choose an intro", t.intro !== "fade" || t.enterText !== "Click to Enter...", "intro", "#set-intro"],
      ["Add a song", media("music").length > 0 || (t.music && t.music.length > 0), "music", "#set-songs"],
      ["Get to 5 views" + ((u.views || 0) < 5 ? " (" + (u.views || 0) + " so far)" : ""), (u.views || 0) >= 5, "overview", ".ov-link [data-ov=copy]"],
    ];
  }
  function lastDays(n, offset) {
    var map = {}, total = 0;
    state.daily.forEach(function (d) { map[d.day] = d.n; });
    for (var i = (offset || 0); i < n + (offset || 0); i++) total += map[new Date(Date.now() - i * 86400000).toISOString().slice(0, 10)] || 0;
    return total;
  }
  function overviewPane(el) {
    var u = state.user, p = prem();
    var s = steps(), done = s.filter(function (x) { return x[1]; }).length;
    var wk = lastDays(7), prevWk = lastDays(7, 7);
    var trend = prevWk ? Math.round(((wk - prevWk) / prevWk) * 100) : wk ? 100 : 0;
    var clicks = (state.clicks || []).reduce(function (a, r) { return a + r.n; }, 0);
    var left = s.filter(function (x) { return !x[1]; });
    el.innerHTML =
      '<section class="ov-link">' +
      '<div><p>Your page</p><h2><span>stripes.lol/</span>' + esc(u.username) + "</h2></div>" +
      '<div class="row-btns"><button class="ed-btn primary" type="button" data-ov="copy">' + I.copy + 'Copy link</button>' + (navigator.share ? '<button class="ed-btn" type="button" data-ov="share">' + I.share + "Share</button>" : "") + '<a class="ed-btn" href="/' + esc(u.username) + '" target="_blank" rel="noopener">' + I.ext + "Open</a></div>" +
      "</section>" +
      '<div class="ov-nums">' +
      num3(num(u.views), "Total views") +
      num3(num(wk), "Views this week", prevWk || wk ? '<i class="' + (trend >= 0 ? "up" : "down") + '">' + (trend >= 0 ? "+" : "") + trend + "%</i>" : "") +
      num3("#" + num(state.rank), "On the leaderboard", '<i class="dim">of ' + num(state.totalUsers) + "</i>") +
      (p ? num3(num(clicks), "Link clicks, " + state.span + " days") : "") +
      "</div>" +
      (left.length
        ? card("Finish your page",
          '<div class="ov-prog" role="progressbar" aria-valuemin="0" aria-valuemax="' + s.length + '" aria-valuenow="' + done + '" aria-label="Setup progress"><i style="width:' + Math.round((done / s.length) * 100) + '%"></i></div><p class="ov-prog-n">' + done + " of " + s.length + " done</p>" +
          '<div class="ov-steps">' + left.map(function (x) { return '<button type="button" class="ov-step" data-jump="' + x[2] + '" data-focus="' + x[3] + '"><span class="tick"></span><span>' + x[0] + "</span>" + I.chev + "</button>"; }).join("") + "</div>",
          "", "set-finish")
        : "") +
      card("Views, last 14 days", chart(14), '<a href="#analytics" data-page="analytics">All stats</a>');
    $$("[data-ov]", el).forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.ov === "copy") copyLink(); else share(); }); });
    $$("[data-jump]", el).forEach(function (b) { b.addEventListener("click", function () { jump(b.dataset.jump, b.dataset.focus); }); });
  }
  function num3(big, label, extra) { return '<div class="ov-num"><b>' + big + "</b>" + (extra || "") + "<span>" + label + "</span></div>"; }
  function stat(icon, big, label, extra) { return '<div class="ed-stat">' + icon + "<b>" + big + (extra || "") + "</b><span>" + label + "</span></div>"; }
  function qa(p, focus, icon, title, sub) { return '<button type="button" class="qa" data-jump="' + p + '" data-focus="' + focus + '"><span class="qa-i">' + icon + "</span><span><b>" + title + "</b><small>" + sub + "</small></span>" + I.chev + "</button>"; }

  function chart(span) {
    var days = [], map = {};
    state.daily.forEach(function (d) { map[d.day] = d.n; });
    for (var i = span - 1; i >= 0; i--) { var d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10); days.push({ d: d, n: map[d] || 0 }); }
    var max = Math.max(1, Math.max.apply(null, days.map(function (x) { return x.n; })));
    var every = span > 14 ? 5 : span > 7 ? 2 : 1;
    var none = !days.some(function (x) { return x.n; });
    return '<div class="chart' + (none ? " none" : "") + '">' + (none ? '<p class="chart-empty">' + I.eye + "<span>No views in this time yet. Share your link and they show up here.</span></p>" : "") +
      '<div class="bars" style="grid-template-columns:repeat(' + span + ',1fr)">' + days.map(function (x, i) {
      var label = new Date(x.d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return '<div class="bar" style="--h:' + Math.max(3, (x.n / max) * 100) + '%;--i:' + i + '" data-tip="' + label + ": " + x.n + (x.n === 1 ? " view" : " views") + '"><i></i><span>' + ((span - 1 - i) % every ? "" : x.d.slice(8)) + "</span></div>";
    }).join("") + "</div></div>";
  }

  // ---------- Analytics ----------

  function analyticsPane(el) {
    var u = state.user, p = prem(), maxSpan = state.span || 14;
    if (range > maxSpan) range = maxSpan;
    var total = lastDays(range), prev = lastDays(range, range);
    var best = { n: 0, d: "" };
    for (var i = 0; i < range; i++) {
      var day = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      var n = (state.daily.filter(function (x) { return x.day === day; })[0] || {}).n || 0;
      if (n > best.n) best = { n: n, d: day };
    }
    var trend = prev ? Math.round(((total - prev) / prev) * 100) : 0;
    el.innerHTML =
      '<div class="an-bar"><div class="seg">' + [7, 14, 30].map(function (d) {
        var lock = d > maxSpan;
        if (lock) return '<a class="seg-b locked" href="#premium" data-page="premium" title="30 days with Premium" aria-label="30 days, with Premium">' + d + " days ◆</a>";
        return '<button type="button" class="seg-b' + (range === d ? " on" : "") + '" data-range="' + d + '">' + d + " days</button>";
      }).join("") + "</div>" + (p ? "" : '<span class="hint">30-day stats and link clicks come with <a href="#premium" data-page="premium">Premium</a>.</span>') + "</div>" +
      '<div class="ov-nums an-stats">' +
      num3(num(total), "Views, last " + range + " days", prev ? '<i class="' + (trend >= 0 ? "up" : "down") + '">' + (trend >= 0 ? "+" : "") + trend + "%</i>" : "") +
      num3(total ? (total / range).toFixed(total / range < 10 ? 1 : 0) : "0", "Average a day") +
      num3(best.n ? num(best.n) : "–", best.n ? "Best day · " + new Date(best.d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "Best day") +
      num3(num(u.views), "All-time views") +
      "</div>" +
      card("Daily views", chart(range), "One view per visitor per day.") +
      '<div class="ov-grid">' + clicksCard() +
      card("Leaderboard", '<div class="an-rank"><b>#' + num(state.rank) + "</b><span>of " + num(state.totalUsers) + ' pages, by views</span></div><a class="ed-btn" href="/leaderboard" target="_blank" rel="noopener">' + I.trophy + "Open the leaderboard</a>", "", "set-rank") +
      "</div>";
    $$("[data-range]", el).forEach(function (b) { b.addEventListener("click", function () { range = Number(b.dataset.range); analyticsPane(el); }); });
  }
  function clicksCard() {
    if (!prem()) {
      return '<section class="ed-card locked-card" id="set-clicks"><header><h2>Link clicks ' + premTag() + "</h2><p>See which links people actually click.</p></header>" +
        '<div class="clicks fake">' + ["Discord", "Download", "YouTube"].map(function (n, i) { return '<div class="click-row"><span>' + n + '</span><div class="click-bar"><i style="width:' + (90 - i * 28) + '%"></i></div><b>' + (120 - i * 41) + "</b></div>"; }).join("") +
        '<div class="locked-over">' + I.lock + '<span>Premium shows clicks for every link</span><a class="ed-btn primary" href="#premium" data-page="premium">Get Premium</a></div></div></section>';
    }
    var rows = state.clicks || [];
    var max = Math.max(1, rows.reduce(function (m, r) { return Math.max(m, r.n); }, 0));
    var label = function (url) {
      var l = state.links.filter(function (x) { return x.url === url; })[0];
      if (l) return l.label;
      if (url.indexOf("/f/") === 0) { var f = state.files.filter(function (x) { return "/f/" + x.id === url; })[0]; if (f) return f.name; }
      return url.replace(/^https?:\/\/(www\.)?/, "").slice(0, 40);
    };
    return card("Link clicks, last " + (state.span || 30) + " days", rows.length ? '<div class="clicks">' + rows.map(function (r) {
      return '<div class="click-row"><span title="' + esc(r.url) + '">' + esc(label(r.url)) + '</span><div class="click-bar"><i style="width:' + Math.max(4, (r.n / max) * 100) + '%"></i></div><b>' + num(r.n) + "</b></div>";
    }).join("") + "</div>" : '<p class="hint">No clicks yet. They show up here as people use your links.</p>', "One click per visitor per link per day.", "set-clicks");
  }

  // ---------- Profile ----------

  function profilePane(el) {
    var u = state.user, t = state.theme, p = prem();
    var av = media("avatar")[0], banner = media("banner")[0], badgeImg = media("badge")[0];
    var maxLines = p ? 4 : 2;
    var badgeToggles = "";
    if (u.is_admin) badgeToggles += toggle("badgeOwner", '<span class="pv-badge owner">♛ Owner</span>');
    badgeToggles += toggle("badgePremium", '<span class="pv-badge premium">◆ Premium</span>', "", !p);
    badgeToggles += toggle("showUid", '<span class="pv-badge uid">UID ' + u.id + "</span>", "Shows when someone hovers or taps your name");
    el.innerHTML =
      '<div class="pf-media">' +
      card("Profile picture",
        '<div class="pf-av">' + (av || u.avatar ? '<img src="' + esc(av ? "/m/" + av.id : avatarSrc(u.avatar)) + '" alt="">' : '<span class="letter">' + esc((u.display_name || u.username).slice(0, 1).toUpperCase()) + "</span>") +
        '<div class="row-btns"><label class="ed-btn">' + I.upload + (av || u.avatar ? "Change" : "Upload") + '<input type="file" id="av-file" accept="image/png,image/jpeg,image/gif,image/webp" hidden></label>' +
        (av ? '<button class="ed-btn ghost" type="button" data-del="' + av.id + '">Remove</button>' : "") + "</div></div>" +
        seg("avatarShape", [["circle", "Circle"], ["rounded", "Rounded"], ["square", "Square"], ["hidden", "Hidden"]]) +
        range2("avatarSize", "Size", 60, 160, "%"),
        "", "set-avatar") +
      card("Banner",
        '<div class="pf-banner' + (banner ? "" : " empty") + '">' + (banner ? '<img src="/m/' + banner.id + '" alt="">' : "<span>" + I.image + "No banner yet</span>") + "</div>" +
        '<div class="row-btns"><label class="ed-btn">' + I.upload + (banner ? "Change banner" : "Upload banner") + '<input type="file" id="banner-file" accept="image/png,image/jpeg,image/gif,image/webp" hidden></label>' +
        (banner ? '<button class="ed-btn ghost" type="button" data-del="' + banner.id + '">Remove</button>' : "") + "</div>" +
        '<p class="hint">A wide picture across the top of your page (about 3:1). Looks best with the Card layout.</p>',
        "", "set-banner") +
      "</div>" +
      card("About you",
        '<div class="ed-grid2"><label class="ed-field">Display name<input data-u="display_name" maxlength="32" placeholder="' + esc(u.username) + '" value="' + esc(u.display_name) + '"></label>' +
        '<label class="ed-field">Username<input value="' + esc(u.username) + '" disabled></label></div>' +
        '<label class="ed-field">Bio <small id="bio-n">' + (u.bio || "").length + "/300</small><textarea data-u=\"bio\" maxlength=\"300\" rows=\"3\" placeholder=\"A line or two about you\">" + esc(u.bio) + "</textarea></label>",
        "", "set-bio") +
      card("Info line",
        '<div class="ed-grid2">' + textIn("location", I.pin + "Location", 32, "e.g. Toronto") + textIn("work", I.bag + "What you do", 32, "e.g. Video editor") + "</div>" +
        '<div class="ed-toggles">' + toggle("showJoined", "Show when you joined", "e.g. Joined Dec 2026") + "</div>",
        "Small details under your bio.", "set-info") +
      card("Typewriter",
        '<label class="ed-field">Lines <small>Up to ' + maxLines + " lines, 60 characters each" + (p ? "" : ". 4 lines with Premium") + '</small><textarea id="tw" rows="3" maxlength="260" placeholder="One line each. They type out under your name.">' + esc((t.typewriter || []).join("\n")) + "</textarea></label>",
        "", "set-type") +
      card("Badges",
        '<div class="ed-toggles">' + badgeToggles + "</div>" +
        '<div class="ed-grid2">' + textIn("badge", "Custom badge", 16, "e.g. creator") +
        '<div class="ed-field">Badge icon ' + premTag() + (badgeImg ? '<div class="current mini"><img class="thumb contain" src="/m/' + badgeImg.id + '" alt=""><div><b>' + esc(badgeImg.name) + '</b></div><button class="icon-btn danger" type="button" data-del="' + badgeImg.id + '" title="Remove">' + I.trash + "</button></div>" : "") +
        (p ? '<label class="drop slim" id="drop-badge">' + I.image + "<b>" + (badgeImg ? "Replace icon" : "Upload an icon") + '</b><span>PNG, JPEG, GIF or WebP, up to 1 MB</span><input type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden></label>' : '<p class="hint">Upload your own badge icon with Premium.</p>') + "</div></div>",
        "Turn any badge on or off.", "set-badges");
    wire(el);
    $$("[data-u]", el).forEach(function (f) {
      f.addEventListener("input", function () {
        state.user[f.dataset.u] = f.value;
        if (f.dataset.u === "bio") $("#bio-n").textContent = f.value.length + "/300";
        changed(false);
        if (f.dataset.u === "display_name") drawSide();
      });
    });
    var avf = $("#av-file", el); avf.addEventListener("change", function () { uploadMany(avf.files, "avatar"); avf.value = ""; });
    var bf = $("#banner-file", el); bf.addEventListener("change", function () { uploadMany(bf.files, "banner"); bf.value = ""; });
    wireDrop(el, "drop-badge", "badge");
    var tw = $("#tw", el);
    tw.addEventListener("input", function () {
      var lines = tw.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      if (lines.length > maxLines) toast("Up to " + maxLines + " lines" + (p ? "." : " (4 with Premium)."), true);
      var long = lines.some(function (s) { return s.length > 60; });
      if (long && !tw._long) toast("A line can be up to 60 characters. The rest is cut off.", true);
      tw._long = long;
      t.typewriter = lines.slice(0, maxLines).map(function (s) { return s.slice(0, 60); }); changed(true);
    });
  }

  // ---------- Appearance ----------

  function appearancePane(el) {
    var t = state.theme, u = state.user, p = prem();
    var bg = media("bg")[0], font = media("font")[0];
    var bgChoices = [["none", "Colour"], ["upload", "My upload"]];
    if (u.is_admin) bgChoices.unshift(["rain", "Rainy night"]);
    var fontOpts = Object.keys(FONTS).map(function (f) { return [f, f, FONTS[f] && !p, '"' + f + '"']; });
    if (font) fontOpts.unshift(["custom", font.name.replace(/\.[a-z0-9]+$/i, "") + " (yours)", false, "EdCustomFont"]);
    var bgThumb = bg ? (bg.type.indexOf("video/") === 0 ? '<video class="thumb" src="/m/' + bg.id + '" muted autoplay loop playsinline preload="metadata"></video>' : '<img class="thumb" src="/m/' + bg.id + '" alt="">') : "";
    function lay(v, title, sub) {
      return '<button type="button" class="lay' + (t.layout === v ? " on" : "") + '" data-seg="layout" data-v="' + v + '"><span class="lay-pic lay-' + v + '"><i class="a"></i><i class="l1"></i><i class="l2"></i><i class="r"></i><i class="r"></i><i class="r"></i></span><b>' + title + "</b><small>" + sub + "</small></button>";
    }
    el.innerHTML =
      card("Layout",
        '<div class="lays">' + lay("open", "Open", "Everything floats on your background") + lay("card", "Card", "Everything sits in one glass card") + "</div>" +
        '<div class="ed-grid2"><div class="ed-field">Alignment' + '<div class="fld">' + seg("align", [["center", "Centred"], ["left", "Left"]]) + "</div></div>" + range2("width", "Page width", 70, 140, "%") + "</div>",
        "", "set-layout") +
      card("Colours", '<div class="ed-grid2 cols4">' + colorBtn("accent", "Accent") + colorBtn("text", "Text") + colorBtn("bg", "Background") + colorBtn("accent2", "Second colour") + "</div>",
        TAP + " a colour to change it.", "set-colours") +
      card("Background",
        '<div class="seg" role="group">' + bgChoices.map(function (c) { return '<button type="button" class="seg-b' + (t.background === c[0] ? " on" : "") + '" data-bg="' + c[0] + '"' + (c[0] === "upload" && !bg ? ' disabled title="Upload one below first"' : "") + ">" + c[1] + "</button>"; }).join("") + "</div>" +
        '<div class="bg-up">' + (bg ? current(bgThumb, bg.name, bg.id, size(bg.size)) : "") +
        dropZone("drop-bg", bg ? "Replace background" : "Upload a picture or video", "PNG, JPG, GIF, WebP, MP4, WebM or MOV", I.image, "image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm,video/quicktime,.mov,.m4v", false) +
        '<button type="button" class="vl-open" id="vl-open">' + I.play + '<span><b>Video library</b><small>' + (p ? "Search thousands of free background videos" : "Pick from thousands of videos with Premium") + "</small></span>" + (p ? I.chev : '<em class="dz-pro-tag">Pro</em>') + "</button>" + "</div>" +
        '<div class="ed-grid3 bg-sliders' + (t.background === "upload" && bg ? "" : " no-dim") + '">' + range2("dim", "Darken", 0, 90, "%") + range2("card", "Glass opacity", 0, 100, "%") + range2("blur", "Glass blur", 0, 40, "px") + "</div>",
        "", "set-bg") +
      card("Background options",
        '<div class="ed-toggles">' +
        toggle("bgOnly", "Background only", "Hide everything else, so visitors just see your video or picture") +
        toggle("bgSound", "Play the video's sound", "Starts when visitors click to enter. Uses the volume from Music.") +
        "</div>" +
        '<div class="ed-field">Fit<div class="fld">' + seg("bgFit", [["cover", "Fill the screen"], ["contain", "Show it all"]]) + "</div></div>" +
        '<div class="ed-grid3">' + range2("bgBlur", "Blur", 0, 20, "px") + range2("bgSpeed", "Video speed", 25, 200, "%") + range2("vignette", "Dark edges", 0, 100, "%") + "</div>" +
        '<div class="ed-field">Texture on top<div class="fld">' + seg("overlay", [["none", "None"], ["grain", "Film grain"], ["scanlines", "Scanlines"], ["dots", "Dots"], ["grid", "Grid"]]) + "</div></div>",
        "", "set-bgopts") +
      card("Text",
        '<div class="ed-grid2"><div class="ed-field">Font' + dd("font", fontOpts, '<label class="dd-upload">' + I.upload + "<span>" + (font ? "Replace your font" : "Upload your own font") + '</span><small>.woff2 .woff .ttf .otf</small><input type="file" id="font-file" accept=".woff2,.woff,.ttf,.otf" hidden></label>') + "</div>" +
        '<div class="ed-field">Name effect' + dd("effect", EFFECTS.map(function (fx) { return [fx[0], fx[1], false, "", fx[2] && !p]; })) + "</div></div>" +
        '<div class="ed-grid2">' + range2("nameSize", "Name size", 70, 160, "%") +
        '<div class="ed-field">Name weight<div class="fld">' + seg("nameWeight", [["light", "Thin"], ["normal", "Regular"], ["bold", "Bold"], ["black", "Heavy"]]) + "</div></div></div>" +
        '<div class="ed-grid2"><div class="ed-field">Capitals<div class="fld">' + seg("nameCase", [["normal", "As typed"], ["upper", "ABC"], ["lower", "abc"]]) + "</div></div><div></div></div>" +
        '<div class="ed-toggles">' + toggle("textShadow", "Text shadow", "Easier to read over busy backgrounds") + "</div>",
        "", "set-text") +
      card("Links & buttons",
        '<div class="ed-field">Link button style<div class="fld">' + seg("rowStyle", [["glass", "Glass"], ["solid", "Solid"], ["outline", "Outline"], ["minimal", "Minimal"], ["neon", "Neon"]]) + "</div></div>" +
        '<div class="ed-grid2">' + range2("radius", "Corner roundness", 0, 28, "px") +
        '<div class="ed-field">Social icons<div class="fld">' + seg("socialStyle", [["accent", "Accent"], ["brand", "Brand"], ["mono", "Plain"]]) + "</div></div></div>" +
        '<div class="ed-grid2">' + range2("gap", "Space between links", 50, 250, "%") +
        '<div class="ed-field">Link text<div class="fld">' + seg("linkAlign", [["left", "Left"], ["center", "Centred"]]) + "</div></div></div>",
        "", "set-rows") +
      card("Show on page",
        '<div class="ed-toggles">' +
        toggle("showViews", "View counter", "At the bottom") +
        toggle("search", "Search box", "When you have 4+ links") +
        toggle("showLink", "Your stripes.lol link", "Under your name") +
        toggle("motion", "Animations", "Links slide in, badges shine") +
        toggle("hideTag", "Hide the stripes.lol tag", "", !p) +
        "</div>", "", "set-show");
    if (font && !document.getElementById("ed-font-face")) {
      var st = document.createElement("style"); st.id = "ed-font-face";
      st.textContent = '@font-face{font-family:"EdCustomFont";src:url("/m/' + font.id + '");}';
      document.head.appendChild(st);
    }
    wire(el);
    wireColors(el);
    $$(".lay", el).forEach(function (b) { b.addEventListener("click", function () { $$(".lay", el).forEach(function (o) { o.classList.toggle("on", o === b); }); }); });
    var ff = $("#font-file", el);
    ff.addEventListener("change", function () { uploadMany(ff.files, "font"); ff.value = ""; });
    wireDrop(el, "drop-bg", "bg");
    $("#vl-open", el).addEventListener("click", function () { if (prem()) openLibrary(this); else go("premium"); });
    $$("[data-bg]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        t.background = b.dataset.bg;
        if (t.background === "upload" && bg) t.bgFile = bg.id;
        $$("[data-bg]", el).forEach(function (o) { o.classList.toggle("on", o === b); });
        var bs = el.querySelector(".bg-sliders");
        if (bs) bs.classList.toggle("no-dim", !(t.background === "upload" && bg)); // Darken only does something over a picture
        changed(true);
      });
    });
  }

  // ---------- Intro ----------

  var INTROS = [
    ["none", "None", "Your page is just there"],
    ["fade", "Fade", "Comes into focus"],
    ["rise", "Rise", "Each part rises in, one by one"],
    ["title", "Title card", "Your name types in big, then opens"],
    ["zoom", "Zoom", "Flies in from far away"],
    ["cinematic", "Cinematic", "A 3D camera sweeps across your page"],
    ["glitch", "Glitch", "Shakes in with an RGB split"],
  ];
  // ---------- Premium video library (Pixabay) ----------
  function openLibrary(opener) {
    if ($(".vl.show")) return;
    $$(".vl").forEach(function (old) { old.remove(); }); // one still fading out
    if (!state.videoLibrary) { toast("The video library isn't switched on yet. Check back soon.", true); return; }
    // [search words, label, Pixabay category]
    var TOPICS = [["", "Backgrounds", "backgrounds"], ["rain", "Rain"], ["space", "Space"], ["city night", "City"], ["", "Nature", "nature"], ["abstract", "Abstract"], ["ocean", "Ocean"], ["neon", "Neon"], ["clouds", "Clouds"], ["", "Everything"]];
    var q = "", cat = "backgrounds", order = "popular", pageNo = 1, busy = false, chosen = null, seq = 0;
    var m = document.createElement("div");
    m.className = "vl";
    m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-labelledby", "vl-title");
    m.innerHTML =
      '<div class="vl-in">' +
      '<header class="vl-head"><h2 id="vl-title">Video library</h2><button class="icon-btn" type="button" id="vl-close" aria-label="Close">' + I.x + "</button></header>" +
      '<form class="vl-search" role="search"><span class="vl-field">' + I.search + '<input type="search" id="vl-q" placeholder="Search, like rain or neon city" aria-label="Search videos" maxlength="90" autocomplete="off"></span>' +
      '<select class="vl-order" id="vl-order" aria-label="Sort videos"><option value="popular">Popular</option><option value="latest">Newest</option></select>' +
      '<button class="ed-btn" type="submit">Search</button></form>' +
      '<div class="vl-topics" role="group" aria-label="Topics">' + TOPICS.map(function (t, i) { return '<button type="button" class="vl-topic' + (i ? "" : " on") + '" data-q="' + esc(t[0]) + '" data-cat="' + (t[2] || "") + '" aria-pressed="' + (i ? "false" : "true") + '">' + t[1] + "</button>"; }).join("") + "</div>" +
      '<div class="vl-body"><p class="vl-count" id="vl-count"></p><p class="vl-status" id="vl-status" role="status"></p><div class="vl-grid" id="vl-grid"></div><button class="ed-btn vl-more" type="button" id="vl-more" hidden>Load more</button></div>' +
      '<footer class="vl-foot"><span class="vl-credit">Videos from <a href="https://pixabay.com/videos/" target="_blank" rel="noopener">Pixabay</a>, free to use.</span>' +
      '<span class="vl-pick" id="vl-pick" hidden><span id="vl-pick-t"></span><button class="ed-btn primary" type="button" id="vl-use">Use as background</button></span></footer>' +
      "</div>";
    document.body.appendChild(m);
    document.body.classList.add("vl-open-body");
    void m.offsetWidth; // start the fade straight away
    m.classList.add("show");
    var grid = $("#vl-grid", m), status = $("#vl-status", m), more = $("#vl-more", m), input = $("#vl-q", m);
    input.focus({ preventScroll: true });

    function close() {
      document.removeEventListener("keydown", onKey, true);
      m.classList.remove("show");
      document.body.classList.remove("vl-open-body");
      setTimeout(function () { if (m.parentNode) m.parentNode.removeChild(m); }, 200);
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
      else { var o = $("#vl-open"); if (o) o.focus({ preventScroll: true }); }
    }
    function onKey(e) {
      if (e.key === "Escape") { e.stopPropagation(); close(); return; }
      if (e.key !== "Tab") return;
      var f = $$("button:not([disabled]):not([hidden]), input, a[href]", m).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
    document.addEventListener("keydown", onKey, true);
    m.addEventListener("click", function (e) { if (e.target === m) close(); });
    $("#vl-close", m).addEventListener("click", close);

    function mmss(n) { n = Math.round(n || 0); return Math.floor(n / 60) + ":" + ("0" + (n % 60)).slice(-2); }
    function load(reset) {
      if (busy && !reset) return;
      busy = true;
      var mine = ++seq;
      if (reset) { pageNo = 1; grid.innerHTML = ""; pick(null); $("#vl-count", m).textContent = ""; }
      status.textContent = "Loading…";
      more.hidden = true;
      api("GET", "/api/videos?q=" + encodeURIComponent(q) + (cat ? "&category=" + cat : "") + "&order=" + order + "&page=" + pageNo).then(function (d) {
        if (mine !== seq) return;
        busy = false;
        status.textContent = !d.videos.length && pageNo === 1 ? "No videos found. Try another word." : "";
        var cnt = $("#vl-count", m);
        if (cnt) cnt.textContent = d.total ? Number(d.total).toLocaleString("en-US") + (d.total === 1 ? " video" : " videos") + (q ? " for “" + q + "”" : "") : "";
        grid.insertAdjacentHTML("beforeend", d.videos.map(function (v) {
          return '<button type="button" class="vl-item" data-id="' + v.id + '" data-prev="' + esc(v.preview) + '" data-user="' + esc(v.user) + '" data-page="' + esc(v.page) + '" aria-label="' + esc((v.tags.split(",")[0] || "Video") + ", " + mmss(v.duration) + (v.user ? ", by " + v.user : "")) + '">' +
            '<img src="' + esc(v.thumb) + '" alt="" loading="lazy"><span class="vl-dur">' + mmss(v.duration) + '</span><span class="vl-tag">' + esc(v.tags.split(",")[0] || "") + "</span></button>";
        }).join(""));
        more.hidden = !d.more;
      }).catch(function (e) {
        if (mine !== seq) return;
        busy = false;
        status.textContent = e.message;
      });
    }
    function pick(btn) {
      if (chosen) { chosen.classList.remove("sel"); chosen.setAttribute("aria-pressed", "false"); if (chosen !== btn && !chosen.matches(":hover")) preview(chosen, false); }
      chosen = btn;
      $("#vl-pick", m).hidden = !btn;
      if (!btn) return;
      btn.classList.add("sel"); btn.setAttribute("aria-pressed", "true");
      preview(btn, true); // phones have no hover, so the chosen video plays here
      var who = $("#vl-pick-t", m), page = /^https:\/\/pixabay\.com\//.test(btn.dataset.page || "") ? btn.dataset.page : "";
      who.textContent = "";
      if (btn.dataset.user || page) {
        var a = document.createElement(page ? "a" : "span");
        a.textContent = btn.dataset.user ? "By " + btn.dataset.user : "View on Pixabay";
        if (page) { a.href = page; a.target = "_blank"; a.rel = "noopener"; }
        who.appendChild(a);
      }
    }
    // a short preview plays while the pointer or keyboard is on a video
    function preview(btn, on) {
      var v = $("video", btn);
      if (!on) { if (v) v.remove(); return; }
      if (v || !btn.dataset.prev) return;
      v = document.createElement("video");
      v.src = btn.dataset.prev; v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.setAttribute("aria-hidden", "true");
      btn.appendChild(v);
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
    }
    grid.addEventListener("click", function (e) { var b = e.target.closest(".vl-item"); if (b) pick(b === chosen ? null : b); });
    grid.addEventListener("pointerover", function (e) { var b = e.target.closest(".vl-item"); if (b && e.pointerType === "mouse") preview(b, true); });
    grid.addEventListener("pointerout", function (e) { var b = e.target.closest(".vl-item"); if (b && b !== chosen && !b.contains(e.relatedTarget)) preview(b, false); });
    grid.addEventListener("focusin", function (e) { var b = e.target.closest(".vl-item"); if (b) preview(b, true); });
    grid.addEventListener("focusout", function (e) { var b = e.target.closest(".vl-item"); if (b && b !== chosen) preview(b, false); });
    $("#vl-order", m).addEventListener("change", function () { order = this.value === "latest" ? "latest" : "popular"; load(true); });
    more.addEventListener("click", function () { pageNo += 1; load(false); });
    $(".vl-search", m).addEventListener("submit", function (e) {
      e.preventDefault();
      q = input.value.trim();
      cat = ""; // typed words search everything
      $$(".vl-topic", m).forEach(function (t) { var on = t.dataset.q === q && !t.dataset.cat; t.classList.toggle("on", on); t.setAttribute("aria-pressed", on ? "true" : "false"); });
      load(true);
    });
    $$(".vl-topic", m).forEach(function (t) {
      t.addEventListener("click", function () {
        q = t.dataset.q; cat = t.dataset.cat || ""; input.value = q;
        $$(".vl-topic", m).forEach(function (o) { o.classList.toggle("on", o === t); o.setAttribute("aria-pressed", o === t ? "true" : "false"); });
        load(true);
      });
    });
    $("#vl-use", m).addEventListener("click", function () {
      if (!chosen) return;
      var b = this;
      b.disabled = true; b.textContent = "Adding…";
      api("POST", "/api/videos/use", { id: Number(chosen.dataset.id) }).then(function () {
        toast("Background set");
        close();
        return refresh();
      }).catch(function (e) {
        b.disabled = false; b.textContent = "Use as background";
        toast(e.message, true);
      });
    });
    load(true);
  }

  function introPane(el) {
    var t = state.theme, p = prem();
    el.innerHTML =
      card("Click to enter",
        '<div class="ed-toggles one">' + toggle("enter", "Show the enter screen", "Visitors click once before your page opens, so your music can play") + "</div>" +
        '<label class="ed-field">Enter screen text<input data-x="enterText" maxlength="40" value="' + esc(t.enterText) + '" placeholder="Click to Enter..."></label>',
        "", "set-enter") +
      card("Intro",
        '<div class="ix-grid">' + INTROS.map(function (o) {
          var lock = TRY.intro.indexOf(o[0]) !== -1 && !p;
          return '<button type="button" class="ix' + (t.intro === o[0] ? " on" : "") + '" data-intro="' + o[0] + '"><span class="ix-stage ix-' + o[0] + '"><span class="ix-card"><i class="a"></i><i class="l"></i><i class="r"></i><i class="r"></i></span>' + (o[0] === "title" ? '<span class="ix-word">hello</span>' : "") + "</span>" +
            "<b>" + o[1] + (lock ? ' <em class="try">Try</em>' : "") + "</b><small>" + o[2] + "</small></button>";
        }).join("") + "</div>" +
        '<div class="ix-play"><button class="ed-btn primary" type="button" id="ix-play">' + I.play + 'Play it in the preview</button><span class="hint">Plays after visitors click to enter' + (t.enter ? "" : ", or as soon as your page opens") + ".</span></div>",
        "", "set-intro") +
      card("Intro options",
        '<div class="ed-grid2"><label class="ed-field">Title text <small>Used by Title card and Cinematic</small><input data-x="introText" maxlength="40" value="' + esc(t.introText) + '" placeholder="' + esc(state.user.display_name || state.user.username) + '"></label>' +
        '<div class="ed-field">Speed<div class="fld">' + seg("introSpeed", [["slow", "Slow"], ["normal", "Normal"], ["fast", "Fast"]]) + "</div></div></div>",
        "", "set-introopts") +
      card("Browser tab",
        '<div class="ed-grid2"><label class="ed-field">Tab title<input data-x="tabTitle" maxlength="60" placeholder="' + esc((state.user.display_name || state.user.username) + " · stripes.lol/" + state.user.username) + '" value="' + esc(t.tabTitle) + '"></label>' +
        '<div class="ed-field">Animation<div class="fld">' + seg("tabAnim", [["none", "None"], ["type", "Typing"], ["scroll", "Scrolling"]]) + "</div></div></div>",
        "The name on your page's browser tab.", "set-tab");
    wire(el);
    $$("[data-intro]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        setTry("intro", b.dataset.intro);
        $$("[data-intro]", el).forEach(function (o) { o.classList.toggle("on", o === b); });
        changedKey("intro");
        playIntro();
      });
    });
    $("#ix-play", el).addEventListener("click", playIntro);
  }

  // ---------- Effects ----------

  function effectsPane(el) {
    var t = state.theme, p = prem(), cursor = media("cursor")[0];
    function tiles(key, options) {
      return '<div class="fx-tiles">' + options.map(function (o) {
        var premOpt = TRY[key] && TRY[key].indexOf(o[0]) !== -1;
        return '<button type="button" class="fx-tile' + (t[key] === o[0] ? " on" : "") + '" data-fx="' + key + '" data-v="' + o[0] + '"><span class="fx-ico fx-' + key + "-" + o[0] + '"><i></i><i></i><i></i></span><b>' + o[1] + "</b>" + (premOpt && !p ? "<em>Try</em>" : "") + "</button>";
      }).join("") + "</div>";
    }
    el.innerHTML =
      (p ? "" : '<section class="ed-card fx-hero"><div>' + I.spark + "<h2>Make your page impossible to ignore</h2><p>Lots of effects are free. Ones marked <b>Try</b> are Premium: " + tapWord + " to see them in your preview, keep them all for <b class=\"nb\">$3.99 once</b>.</p></div>" +
        '<a class="ed-btn primary" href="#premium" data-page="premium">' + I.gem + "Get Premium</a></section>") +
      card("Background effect", tiles("particles", [["none", "None"], ["snow", "Snow"], ["stars", "Stars"], ["sakura", "Sakura"], ["hearts", "Hearts"], ["leaves", "Leaves"], ["rain", "Rain"], ["fireflies", "Fireflies"], ["matrix", "Matrix"], ["embers", "Embers"], ["confetti", "Confetti"], ["bubbles", "Bubbles"], ["aurora", "Aurora"], ["warp", "Warp speed"], ["network", "Network"], ["fog", "Fog"], ["glitter", "Glitter"]]), "Moves behind your page, in your accent colour.", "set-particles") +
      card("Cursor trail", tiles("trail", [["none", "None"], ["sparkle", "Sparkle"], ["hearts", "Hearts"], ["ripple", "Ripples"], ["comet", "Comet"], ["rainbow", "Rainbow"], ["fire", "Fire"], ["stardust", "Stardust"], ["confetti", "Confetti"], ["bubbles", "Bubbles"], ["pixels", "Pixels"]]), "Follows the mouse on computers.", "set-trail") +
      card("Avatar ring", tiles("ring", [["none", "None"], ["glow", "Glow"], ["dash", "Dashed"], ["spin", "Spin"], ["pulse", "Pulse"], ["rainbow", "Rainbow"], ["orbit", "Orbit"], ["heartbeat", "Heartbeat"]]), "Spin and orbit use your second colour.", "set-ring") +
      card("More",
        '<div class="ed-toggles">' + toggle("tilt", "3D tilt", "Links and buttons lean toward the mouse") + toggle("glow", "Glowing cursor", "A soft glow follows the mouse") + "</div>",
        "", "set-more") +
      card("Custom cursor",
        (cursor ? current('<img class="thumb contain" src="/m/' + cursor.id + '" alt="">', cursor.name, cursor.id) : "") +
        dropZone("drop-cursor", cursor ? "Replace cursor" : "Upload a cursor", "Small PNG, GIF or WebP, up to 512 KB", I.cursor, "image/png,image/gif,image/webp", false),
        "Replaces the glowing cursor.", "set-cursor");
    wire(el);
    $$("[data-fx]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        setTry(b.dataset.fx, b.dataset.v);
        $$('[data-fx="' + b.dataset.fx + '"]', el).forEach(function (o) { o.classList.toggle("on", o === b); });
        changedKey(b.dataset.fx);
      });
    });
    wireDrop(el, "drop-cursor", "cursor");
  }

  // ---------- Links ----------

  function addLink(raw) {
    var v = String(raw || "").trim();
    if (!v) return "";
    var lim = state.limits.links;
    if (state.links.length >= lim) { toast("You can have " + lim + " links" + (prem() ? "." : " (25 with Premium)."), true); return ""; }
    var k = detect(v);
    state.links.push({ icon: k, label: BRAND[k] ? BRAND[k].label : k === "link" ? hostLabel(v) : "", desc: "", url: k === "email" ? v.replace(/^mailto:/i, "") : v });
    changed(true);
    return k;
  }
  function linksPane(el) {
    var lim = state.limits.links, s = state.theme.sub;
    var shown = state._allBrands ? BRANDS : BRANDS.slice(0, 7);
    el.innerHTML =
      card("Add a link",
        '<form class="paste" id="paste"><span class="paste-ico" id="paste-ico">' + I.link + '</span><input id="paste-in" maxlength="300" placeholder="' + (window.matchMedia("(max-width: 560px)").matches ? "Paste any link" : "Paste any link, like instagram.com/you") + '" autocomplete="off" spellcheck="false" inputmode="url" autocapitalize="none" autocorrect="off" enterkeyhint="done" aria-label="Paste a link"><button class="ed-btn primary" type="submit">' + I.plus + "Add</button></form>" +
        '<p class="hint" id="paste-hint">The icon is picked for you. Social links become round icons, other links become buttons.</p>' +
        '<div class="or"><span>or start from one</span></div>' +
        '<div class="brand-grid">' + shown.map(function (b) { return '<button type="button" class="brand" data-add="' + b[0] + '" title="' + esc(b[1]) + '">' + brandIcon(b[0]) + "<span>" + esc(b[1]) + "</span></button>"; }).join("") +
        '<button type="button" class="brand more" id="more-brands" aria-expanded="' + (state._allBrands ? "true" : "false") + '">' + (state._allBrands ? I.minus + "<span>Fewer</span>" : I.plus + "<span>More</span>") + "</button></div>" +
        '<div class="add-rows"><button type="button" class="ed-btn" data-add="link">' + I.globe + 'Link button</button><button type="button" class="ed-btn" data-add="download">' + I.dl + "Download button</button></div>",
        state.links.length + " of " + lim + " used", "set-add") +
      '<section class="ed-card" id="set-list"><header><h2>Your links</h2><p>' + (TOUCH ? "Use the arrows to reorder." : "Drag or use the arrows to reorder.") + '</p></header><ol class="link-list" id="link-list">' +
      (state.links.length ? state.links.map(function (l, i) {
        var row = l.icon === "link" || l.icon === "download";
        return '<li class="link-item" draggable="true" data-i="' + i + '">' +
          '<span class="grip" title="Drag to reorder">' + I.grip + '</span><span class="link-ico">' + brandIcon(l.icon) + "</span>" +
          '<div class="link-fields"><small class="link-kind">' + esc(BRAND[l.icon] ? BRAND[l.icon].label + " icon" : l.icon === "download" ? "Download button" : "Link button") + "</small>" +
          '<input data-f="url" data-i="' + i + '" placeholder="' + (l.icon === "email" ? "you@example.com" : "https://…") + '" value="' + esc(l.url) + '" maxlength="300" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Link"' + (!l.url || l.icon === "email" || okLink(l.url) ? "" : ' aria-invalid="true" title="This does not look like a link yet"') + '>' +
          (row ? '<div class="ed-grid2"><input data-f="label" data-i="' + i + '" placeholder="Title" maxlength="60" value="' + esc(l.label) + '" aria-label="Title"><input data-f="desc" data-i="' + i + '" placeholder="Description (optional)" maxlength="100" value="' + esc(l.desc || "") + '" aria-label="Description"></div>' : "") +
          "</div>" +
          '<span class="mv"><button type="button" class="mv-b" data-mv="-1" data-i="' + i + '" title="Move up" aria-label="Move up"' + (i === 0 ? " disabled" : "") + ">" + I.up + '</button><button type="button" class="mv-b" data-mv="1" data-i="' + i + '" title="Move down" aria-label="Move down"' + (i === state.links.length - 1 ? " disabled" : "") + ">" + I.down + "</button></span>" +
          '<button type="button" class="icon-btn danger" data-rm="' + i + '" title="Remove">' + I.trash + "</button></li>";
      }).join("") : '<li class="empty">No links yet. Paste one above.</li>') + "</ol></section>" +
      card("Sub gate",
        '<label class="ed-toggle big"><span><b>Ask visitors to subscribe first</b><small>Your link buttons stay hidden until visitors open the link below.</small></span><span class="switch"><input type="checkbox" id="sub-on"' + (s.enabled ? " checked" : "") + "><i></i></span></label>" +
        '<div class="gate-fields' + (s.enabled ? "" : " off") + '">' +
        '<label class="ed-field">Link they must open<input id="sub-url" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="https://youtube.com/@you?sub_confirmation=1" maxlength="300" value="' + esc(s.url) + '"></label>' +
        '<div class="ed-grid2"><label class="ed-field">Title<input id="sub-title" maxlength="40" placeholder="Attention" value="' + esc(s.title) + '"></label><label class="ed-field">Button<input id="sub-button" maxlength="40" placeholder="Subscribe on YouTube" value="' + esc(s.button) + '"></label></div>' +
        '<label class="ed-field">Message<textarea id="sub-text" rows="2" maxlength="160" placeholder="Please Subscribe to my channel before continuing to my site.">' + esc(s.text) + "</textarea></label>" +
        '<p class="hint">Tip: add <code>?sub_confirmation=1</code> to a YouTube channel link to open the subscribe popup.</p></div>',
        "", "set-gate");

    var form = $("#paste", el), inp = $("#paste-in", el), ico = $("#paste-ico", el), hint = $("#paste-hint", el);
    inp.addEventListener("input", function () {
      var k = inp.value.trim() ? detect(inp.value) : "";
      ico.innerHTML = k ? brandIcon(k) : I.link;
      ico.classList.toggle("found", !!k);
      hint.textContent = !k ? "The icon is picked for you. Social links become round icons, other links become buttons." : BRAND[k] ? BRAND[k].label + " link: shows as a round icon under your name." : "Website: shows as a button with a title.";
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var k = addLink(inp.value);
      if (!k) { if (!inp.value.trim()) inp.focus(); return; }
      toast((BRAND[k] ? BRAND[k].label : "Link") + " added");
      linksPane(el);
      var items = $$(".link-item", el);
      if (items.length) items[items.length - 1].classList.add("new");
      $("#paste-in", el).focus();
    });
    var more = $("#more-brands", el);
    if (more) more.addEventListener("click", function () { state._allBrands = !state._allBrands; linksPane(el); });
    $$("[data-add]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        if (state.links.length >= lim) { toast("You can have " + lim + " links" + (prem() ? "." : " (25 with Premium)."), true); return; }
        var k = b.dataset.add;
        state.links.push({ icon: k, label: BRAND[k] ? BRAND[k].label : k === "download" ? "Download" : "", desc: "", url: "" });
        linksPane(el);
        var inputs = $$('#link-list [data-f="url"]', el);
        if (inputs.length) { var last = inputs[inputs.length - 1]; last.focus(); last.closest(".link-item").classList.add("new"); last.scrollIntoView({ block: "center", behavior: "smooth" }); }
      });
    });
    $$("[data-f]", el).forEach(function (f) {
      f.addEventListener("input", function () {
        state.links[Number(f.dataset.i)][f.dataset.f] = f.value; changed(true);
        if (f.dataset.f === "url") {
          if (!f.value.trim() || state.links[Number(f.dataset.i)].icon === "email" || okLink(f.value)) { f.removeAttribute("aria-invalid"); f.removeAttribute("title"); }
          else { f.setAttribute("aria-invalid", "true"); f.title = "This does not look like a link yet"; }
        }
      });
    });
    $$("[data-mv]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        var from = Number(b.dataset.i), to = from + Number(b.dataset.mv);
        if (to < 0 || to >= state.links.length) return;
        var moved = state.links.splice(from, 1)[0];
        state.links.splice(to, 0, moved);
        changed(true);
        linksPane(el);
        // keep the keyboard on the link that moved
        var again = el.querySelector('[data-mv="' + b.dataset.mv + '"][data-i="' + to + '"]');
        if (again && again.disabled) again = el.querySelector('.mv-b[data-i="' + to + '"]:not([disabled])');
        if (again) again.focus({ preventScroll: true });
      });
    });
    $$("[data-rm]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        var li = b.closest(".link-item");
        li.classList.add("leaving");
        setTimeout(function () { state.links.splice(Number(b.dataset.rm), 1); changed(true); linksPane(el); }, 180);
      });
    });
    // Drag and drop reordering.
    var dragFrom = -1;
    $$(".link-item", el).forEach(function (li) {
      li.addEventListener("dragstart", function (e) { dragFrom = Number(li.dataset.i); li.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; });
      li.addEventListener("dragend", function () { li.classList.remove("dragging"); });
      li.addEventListener("dragover", function (e) { e.preventDefault(); li.classList.add("over"); });
      li.addEventListener("dragleave", function () { li.classList.remove("over"); });
      li.addEventListener("drop", function (e) {
        e.preventDefault();
        var to = Number(li.dataset.i);
        if (dragFrom < 0 || dragFrom === to) return;
        var moved = state.links.splice(dragFrom, 1)[0];
        state.links.splice(to, 0, moved);
        dragFrom = -1;
        changed(true);
        linksPane(el);
      });
      $$("input", li).forEach(function (inp2) {
        inp2.addEventListener("focus", function () { li.draggable = false; });
        inp2.addEventListener("blur", function () { li.draggable = true; });
      });
    });
    var map = { "sub-on": "enabled", "sub-url": "url", "sub-title": "title", "sub-button": "button", "sub-text": "text" };
    Object.keys(map).forEach(function (id) {
      var f = $("#" + id, el);
      f.addEventListener(f.type === "checkbox" ? "change" : "input", function () {
        var cur = state.theme.sub || (state.theme.sub = s); // a save swaps in a fresh object, so always write to the live one
        cur[map[id]] = f.type === "checkbox" ? f.checked : f.value;
        cur.enabled = $("#sub-on", el).checked; // the server switches the gate off while there is no link; the switch on screen is what counts
        if (id === "sub-on") $(".gate-fields", el).classList.toggle("off", !f.checked);
        if (id === "sub-on" && f.checked && !cur.url) { toast("Add the link people must open, then it switches on."); try { $("#sub-url", el).focus({ preventScroll: true }); } catch (e) {} }
        changed(true);
      });
    });
  }

  // ---------- Music ----------

  function musicPane(el) {
    var t = state.theme, p = prem(), songs = media("music");
    var maxSongs = p ? 10 : 3;
    el.innerHTML =
      card("Songs",
        (songs.length ? '<ul class="songs">' + songs.map(function (s) { return '<li><span class="note">' + I.music + "</span><div><b>" + esc(s.name.replace(/\.[a-z0-9]{2,4}$/i, "")) + "</b><small>" + size(s.size) + '</small></div><button type="button" class="icon-btn danger" data-del="' + s.id + '" title="Remove">' + I.trash + "</button></li>"; }).join("") + "</ul>" : "") +
        (t.music && t.music.length ? '<p class="hint">Plus ' + t.music.length + (t.music.length === 1 ? " song" : " songs") + " from your site playlist.</p>" : "") +
        dropZone("drop-music", songs.length >= maxSongs ? "Song limit reached" : "Add songs", "MP3, M4A, OGG or WAV · " + songs.length + " of " + maxSongs + (p ? "" : " (10 with Premium)"), I.music, "audio/*", true),
        "Plays after visitors click to enter." + (songs.length > 1 ? " Shuffled every visit." : ""), "set-songs") +
      card("Sound",
        range2("volume", "Starting volume", 0, 100, "%") +
        '<p class="hint">Visitors can change it with the slider next to the music button.</p>' +
        '<div class="ed-toggles one">' + toggle("lightning", "Lightning on the beat", "Flashes of light in your accent colour, in time with the music") + "</div>",
        "", "set-volume");
    wire(el);
    wireDrop(el, "drop-music", "music");
  }

  // ---------- Custom code (Premium) ----------

  var CODE_EXAMPLE = {
    html: '<div class="hello">\n  <h2>Welcome to my corner</h2>\n  <p>Mods, edits and whatever I am working on.</p>\n  <a href="https://github.com/">My GitHub</a>\n</div>',
    css: ".hello {\n  padding: 18px;\n  border-radius: 16px;\n  background: linear-gradient(135deg, var(--accent), #111);\n  text-align: center;\n}\n.hello h2 { margin: 0 0 6px; }\n.hello a { color: #fff; font-weight: 700; }",
  };
  function codePane(el) {
    var p = prem();
    if (!p) {
      el.innerHTML =
        '<section class="ed-card fx-hero"><div>' + I.code + "<h2>Design your page with your own HTML & CSS</h2><p>Premium lets you add your own sections, restyle every part of your page, or replace it completely. Every save is checked for safety.</p></div>" +
        '<a class="ed-btn primary" href="#premium" data-page="premium">' + I.gem + "Get Premium</a></section>" +
        card("What it looks like", '<div class="code-demo"><pre>&lt;div class="hello"&gt;\n  &lt;h2&gt;Welcome to my corner&lt;/h2&gt;\n&lt;/div&gt;</pre><pre>.hello {\n  background: linear-gradient(…);\n  border-radius: 16px;\n}</pre><div class="locked-over">' + I.lock + "<span>Custom code is a Premium feature</span></div></div>");
      return;
    }
    var saved = state.custom || { html: "", css: "", mode: "block" };
    var d = state._code || (state._code = { html: saved.html || "", css: saved.css || "", mode: saved.mode || "block" });
    var art = media("art");
    el.innerHTML =
      card("Your HTML & CSS",
        '<div class="seg" role="group">' + [["block", "Add a section under my bio"], ["replace", "Replace my whole page"]].map(function (m) { return '<button type="button" class="seg-b' + (d.mode === m[0] ? " on" : "") + '" data-mode="' + m[0] + '">' + m[1] + "</button>"; }).join("") + "</div>" +
        '<label class="ed-field code-field">HTML <small id="html-n">' + d.html.length + ' / 30,000</small><textarea id="code-html" spellcheck="false" rows="10" placeholder="&lt;div class=&quot;hello&quot;&gt;Hi!&lt;/div&gt;">' + esc(d.html) + "</textarea></label>" +
        '<label class="ed-field code-field">CSS <small id="css-n">' + d.css.length + ' / 30,000</small><textarea id="code-css" spellcheck="false" rows="10" placeholder=".hello { color: var(--accent); }">' + esc(d.css) + "</textarea></label>" +
        '<div class="row-btns"><button type="button" class="ed-btn primary" id="code-save">' + I.check + "Check & save</button>" +
        (d.html || d.css ? "" : '<button type="button" class="ed-btn" id="code-example">Insert an example</button>') +
        (saved.at ? '<button type="button" class="ed-btn ghost" id="code-clear">Remove custom code</button>' : "") + "</div>" +
        '<div id="code-result" class="code-res" aria-live="polite"></div>',
        saved.at ? "Live on your page" : "Not on your page yet") +
      card("Pictures for your code",
        (art.length ? '<div class="art-grid">' + art.map(function (f) {
          var vid = f.type.indexOf("video/") === 0;
          return '<div class="art">' + (vid ? '<video src="/m/' + f.id + '" muted loop autoplay playsinline preload="metadata"></video>' : '<img src="/m/' + f.id + '" alt="" loading="lazy">') +
            '<code>/m/' + f.id + '</code><div class="art-btns"><button type="button" class="icon-btn" data-copy-art="' + f.id + '" data-vid="' + (vid ? 1 : 0) + '" title="Copy as HTML">' + I.copy + '</button><button type="button" class="icon-btn danger" data-del="' + f.id + '" title="Delete">' + I.trash + "</button></div></div>";
        }).join("") + "</div>" : "") +
        dropZone("drop-art", "Upload pictures or clips", "PNG, JPG, GIF, WebP, MP4 or WebM · up to 25 MB each · " + art.length + " of 40", I.image, "image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm", true),
        "Only your own uploads can be shown. Outside images aren't allowed, so nobody can log your visitors' IPs.", "set-art") +
      card("The rules",
        '<ul class="code-rules">' +
        "<li><b>No scripts.</b> No &lt;script&gt;, no onclick, no javascript: links. Your page blocks scripts anyway.</li>" +
        "<li><b>No forms, iframes or embeds.</b> No fake log-in boxes or hidden pages.</li>" +
        "<li><b>Pictures and videos</b> only from your uploads above. CSS <code>url()</code> works with them too.</li>" +
        "<li><b>Links</b> open in a new tab. IP loggers, link shorteners, adult sites, look-alike domains and program files (.exe, .bat…) are blocked.</li>" +
        "<li><b>Nothing hateful or racist, sexual, bullying or threatening.</b> No one's personal info (addresses, phone numbers, IPs).</li>" +
        "<li><b>No scams or fake virus warnings</b>, no witchcraft, occult or satanic content.</li>" +
        "<li><b>No flashing</b> faster than 0.3s per animation.</li>" +
        "<li>Every save is checked by filters and an AI safety model. Visitors can always report your page, and breaking the rules can get it removed.</li>" +
        "</ul>") +
      card("Handy classes", '<p class="hint">Style the page itself with these: <code>.hub-card</code> (everything), <code>.hero</code> (top), <code>.hub-banner</code>, <code>.avatar</code>, <code>.hero-title</code> (name), <code>.hub-bio</code>, <code>.hub-info</code>, <code>.hub-socials</code>, <code>#menu-links .row</code> (links), <code>.custom-zone</code> (your section). Colours: <code>var(--accent)</code>, <code>var(--text)</code>, <code>var(--accent2)</code>. Use classes, not ids.</p>');

    var h = $("#code-html", el), c = $("#code-css", el), res = $("#code-result", el);
    function count() { $("#html-n").textContent = h.value.length.toLocaleString() + " / 30,000"; $("#css-n").textContent = c.value.length.toLocaleString() + " / 30,000"; }
    h.addEventListener("input", function () { d.html = h.value; count(); });
    c.addEventListener("input", function () { d.css = c.value; count(); });
    [h, c].forEach(function (ta) {
      ta.addEventListener("keydown", function (e) {
        if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); var s = ta.selectionStart; ta.setRangeText("  ", s, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); }
        if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); e.stopPropagation(); saveCode(); }
      });
    });
    $$("[data-mode]", el).forEach(function (b) {
      b.addEventListener("click", function () { d.mode = b.dataset.mode; $$("[data-mode]", el).forEach(function (o) { o.classList.toggle("on", o === b); }); });
    });
    var ex = $("#code-example", el);
    if (ex) ex.addEventListener("click", function () { h.value = d.html = CODE_EXAMPLE.html; c.value = d.css = CODE_EXAMPLE.css; count(); ex.remove(); });
    function show(kind, title, items) {
      res.innerHTML = '<div class="res ' + kind + '"><b>' + esc(title) + "</b>" + (items && items.length ? "<ul>" + items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") + "</div>";
    }
    function saveCode(clear) {
      var btn = $("#code-save", el); btn.disabled = true;
      res.innerHTML = '<div class="res wait"><b>Checking…</b></div>';
      fetch("/api/custom", { method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", body: JSON.stringify(clear ? { html: "", css: "" } : { html: d.html, css: d.css, mode: d.mode }) })
        .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); })
        .then(function (o) {
          var j = o.j;
          if (o.status === 422) { show("bad", "Not saved. Fix these and try again:", j.problems.concat(j.removed && j.removed.length ? ["Also removed: " + j.removed.join(", ")] : [])); return; }
          if (!j.ok) { show("bad", j.error || "Couldn't save that."); return; }
          if (j.cleared) { state.custom = null; d.html = d.css = ""; h.value = c.value = ""; count(); show("ok", "Custom code removed from your page."); reloadPreview(); return; }
          state.custom = { html: j.html, css: j.css, mode: d.mode, at: Date.now() / 1000 };
          show("ok", "Saved and live on your page." + (j.aiChecked === false ? " (The AI check was busy, so only the filters ran.)" : ""), j.removed.length ? ["Taken out automatically: " + j.removed.join(", ")] : []);
          reloadPreview();
        })
        .catch(function () { show("bad", "Couldn't reach the server. Try again."); })
        .finally(function () { btn.disabled = false; });
    }
    $("#code-save", el).addEventListener("click", function () { saveCode(false); });
    if ($("#code-clear", el)) $("#code-clear", el).addEventListener("click", function () { if (confirm("Remove your custom code from your page?")) saveCode(true); });
    wireDrop(el, "drop-art", "art");
    wireDeletes(el);
    $$("[data-copy-art]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        var src = "/m/" + b.dataset.copyArt;
        var tag = b.dataset.vid === "1" ? '<video src="' + src + '" autoplay loop muted playsinline></video>' : '<img src="' + src + '" alt="">';
        copyText(tag, "Copied: " + tag);
      });
    });
  }

  // ---------- Files ----------

  function filesPane(el) {
    var lim = state.limits, files = state.files.filter(function (f) { return f.kind === "file"; });
    var pct = Math.min(100, (state.used / lim.total) * 100);
    el.innerHTML =
      '<div class="dz-split aside-first"><div class="dz-col">' +
      '<section class="ed-card" id="set-files"><header><h2>Your files</h2><p>' + files.length + " file" + (files.length === 1 ? "" : "s") + "</p></header>" +
      (files.length ? '<ul class="file-list">' + files.map(function (f) {
        return '<li data-id="' + f.id + '"><span class="fi">' + I.file + '</span><div class="fmeta"><b title="' + esc(f.name) + '">' + esc(f.name) + "</b><small>" + size(f.size) + " · " + num(f.downloads) + (f.downloads === 1 ? " download" : " downloads") + "</small></div>" +
          '<label class="mini-toggle" title="Show on my page"><span class="switch"><input type="checkbox" data-pub' + (f.public ? " checked" : "") + "><i></i></span><span>On page</span></label>" +
          '<button type="button" class="icon-btn" data-copy title="Copy share link">' + I.copy + '</button><button type="button" class="icon-btn danger" data-delf="' + f.id + '" title="Delete">' + I.trash + "</button></li>";
      }).join("") + "</ul>" : '<p class="empty">No files yet. Upload one and it gets its own share link.</p>') + "</section>" +
      '</div><aside class="dz-col">' +
      card("Upload", dropZone("drop-files", TOUCH ? "Choose files" : "Drop files here", TOUCH ? "Tap to pick from your phone" : "or click to choose", I.upload, "", true) + '<p class="hint">Each file gets its own share link. There is no size limit per file.</p>', "", "set-upload") +
      card("Storage",
        '<div class="meter"><i style="width:' + pct.toFixed(2) + '%"></i></div><p class="meter-note"><b>' + size(state.used) + "</b> of " + Math.round(lim.total / 1073741824) + " GB used</p>" +
        '<p class="meter-free">' + size(Math.max(0, lim.total - state.used)) + " free</p>" + (prem() ? "" : '<p class="hint"><a href="#premium">Premium</a> gives you 5 GB.</p>'), "", "set-storage") +
      "</aside></div>";
    wireDrop(el, "drop-files", "file");
    $$("[data-copy]", el).forEach(function (b) {
      b.addEventListener("click", function () { copyText(location.origin + "/f/" + b.closest("li").dataset.id, "Share link copied"); });
    });
    $$("[data-pub]", el).forEach(function (c) {
      c.addEventListener("change", function () {
        api("POST", "/api/files/" + c.closest("li").dataset.id, { public: c.checked }).then(function () { toast(c.checked ? "Shown on your page" : "Hidden from your page"); reloadPreview(); }).catch(function (e) { c.checked = !c.checked; toast(e.message, true); });
      });
    });
    $$("[data-delf]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        var li = b.closest("li");
        if (li.classList.contains("confirm")) {
          keepFocus(b); b.disabled = true;
          api("DELETE", "/api/files/" + b.dataset.delf).then(function () { toast("Deleted"); return refresh(); }).catch(function (e) { b.disabled = false; toast(e.message, true); });
        } else {
          li.classList.add("confirm");
          var was = b.title;
          b.title = TAP + " again to delete";
          toast(TAP + " the bin again to delete this file");
          setTimeout(function () { li.classList.remove("confirm"); b.title = was; }, 3500);
        }
      });
    });
  }

  // ---------- Premium ----------

  function premiumPane(el) {
    var p = prem();
    el.innerHTML =
      '<div class="dz-split' + (p ? "" : " aside-first") + '"><div class="dz-col">' +
      '<section class="ed-card premium-card' + (p ? " active" : "") + '"><div class="pc-head">' + I.gem + "<div><h2>" + (p ? "Premium is on" : "Everything in Premium") + "</h2><p>" + (p ? "Thanks for supporting stripes.lol. All of this is yours." : "Every extra, unlocked for good.") + "</p></div></div>" +
      '<ul class="perks">' + PREMIUM_PERKS.map(function (x) { return "<li>" + I.check + "<span>" + x + "</span></li>"; }).join("") + "</ul>" +
        '<p class="perks-more"><a href="/pricing#compare" target="_blank" rel="noopener">Compare every feature</a></p></section>' +
      '</div><aside class="dz-col">' +
      (p
        ? card("Your plan", '<div class="kv"><span>Plan</span><b>Premium</b></div><div class="kv"><span>Renews</span><b>Never</b></div><p class="hint">You paid once. There is nothing to renew or cancel.</p>')
        : '<section class="ed-card buy-card"><p class="buy-price"><b>$3.99</b><span>once</span></p><p class="buy-sub">No subscription. Nothing renews.</p>' +
          (state.checkout ? '<button type="button" class="ed-btn primary block" id="buy">' + I.gem + "Get Premium</button>" : '<button type="button" class="ed-btn block" disabled>Checkout opens soon</button>') +
          '<p class="buy-note">' + I.lock + "Secure checkout by " + (state.payWith || "Square") + "</p></section>" +
          card("Try before you buy", '<p class="hint">Anything marked <em class="try">Try</em> can be switched on in your preview first. Only you see it until you get Premium.</p>')) +
      "</aside></div>";
    var buy = $("#buy", el);
    if (buy) buy.addEventListener("click", function () {
      buy.disabled = true;
      api("POST", "/api/premium/checkout", {}).then(function (r) { location.href = r.url; }).catch(function (e) { toast(e.message, true); buy.disabled = false; });
    });
  }

  // ---------- Settings ----------

  function discordCard() {
    var u = state.user, d = u.discord;
    if (!state.discordReady && !d) return "";
    if (!d) {
      return card("Discord",
        '<p class="hint first">Link your Discord to log in with one click and turn on two-step login.</p>' +
        '<a class="ed-btn block dc-btn" href="/auth/discord?mode=link">' + I.chat + "Link Discord</a>", "", "set-discord");
    }
    var canTwo = state.twoStepReady && u.hasPassword;
    return card("Discord",
      '<div class="kv"><span>Linked to</span><b>' + esc(d.name || "your Discord") + "</b></div>" +
      '<label class="ed-toggle big' + (canTwo ? "" : " locked") + '"><span><b>Two-step login</b><small>' +
      (u.hasPassword ? (state.twoStepReady ? "When you log in with your password, the stripes.lol bot DMs you a code on Discord too." : "Two-step login isn't switched on for the site yet.")
        : "You log in with Discord, which already checks it's you. Set a password below to use this.") +
      '</small></span><span class="switch"><input type="checkbox" id="tfa-on"' + (u.twoStep ? " checked" : "") + (canTwo ? "" : " disabled") + "><i></i></span></label>" +
      (u.hasPassword ? '<button type="button" class="ed-btn" id="dc-unlink">Unlink Discord</button>' : ""),
      u.twoStep ? "Codes come as DMs from the bot, so stay in the stripes.lol Discord." : "", "set-discord");
  }

  function settingsPane(el) {
    var u = state.user;
    var pw = u.hasPassword !== false;
    el.innerHTML =
      '<div class="dz-split"><div class="dz-col">' +
      card("Account",
        '<div class="kv"><span>Username</span><b>@' + esc(u.username) + '</b></div><div class="kv"><span>UID</span><b>#' + num(u.id) + '</b></div><div class="kv"><span>Joined</span><b>' + (u.created_at ? new Date(u.created_at * 1000).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" }) : "–") + '</b></div><div class="kv"><span>Plan</span><b>' + (prem() ? "Premium" : "Free") + "</b></div>") +
      discordCard() +
      card(pw ? "Password" : "Add a password",
        (pw ? "" : '<p class="hint first">You log in with Discord. Add a password to log in with your name too.</p>') +
        '<div class="ed-grid2">' + (pw ? '<label class="ed-field">Current<input type="password" id="pw-old" autocomplete="current-password"></label>' : "") + '<label class="ed-field pw-wrap">New<input type="password" id="pw-new" aria-label="New password" minlength="8" maxlength="200" autocomplete="new-password" placeholder="At least 8 characters"><button type="button" class="pw-eye" data-eye="pw-new" aria-label="Show password" aria-pressed="false">Show</button></label></div>' +
        '<button type="button" class="ed-btn" id="pw-save">' + (pw ? "Change password" : "Add password") + "</button>", "", "set-password") +
      card("Delete account",
        '<p class="hint first">This removes your page, files and views for good. It cannot be undone.</p>' +
        '<label class="ed-field">' + (pw ? 'Type your password to confirm<input type="password" id="del-pw" autocomplete="current-password">' : 'Type your username to confirm<input id="del-pw" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="' + esc(u.username) + '">') + '</label><button type="button" class="ed-btn danger" id="del">Delete my page and files</button>',
        "", "set-delete", "danger-card") +
      '</div><aside class="dz-col">' +
      card("Session", '<p class="hint first">You are signed in as <b>@' + esc(u.username) + '</b> on this device.</p><button type="button" class="ed-btn block" id="logout">' + I.logout + "Log out</button>", "", "set-session") +
      card("Setup walkthrough", '<p class="hint first">Go through the quick setup steps again: picture, bio, links and colours.</p><button type="button" class="ed-btn block" id="re-setup">' + I.rocket + "Start setup</button>", "", "set-setup") +
      card("Need a hand?", '<p class="hint first">Ask in the stripes.lol Discord and someone will help you out.</p><a class="ed-btn block" href="' + DISCORD + '" target="_blank" rel="noopener">' + I.chat + "Get help on Discord</a>", "", "set-help") +
      "</aside></div>";
    $("#pw-save", el).addEventListener("click", function () {
      // Say what is missing before asking the server.
      var old = $("#pw-old");
      if (old && !old.value) { toast("Type your current password first.", true); old.focus(); return; }
      if ($("#pw-new").value.length < 8) { toast("Your new password needs at least 8 characters.", true); $("#pw-new").focus(); return; }
      api("POST", "/api/password", { old: old ? old.value : "", new: $("#pw-new").value }).then(function () {
        toast(pw ? "Password changed" : "Password added");
        $("#pw-new").value = "";
        if (old) old.value = "";
        if (!pw) { u.hasPassword = true; drawPane(); }
      }).catch(function (e) { toast(e.message, true); });
    });
    var tfa = $("#tfa-on", el);
    if (tfa) tfa.addEventListener("change", function () {
      var want = tfa.checked;
      tfa.disabled = true;
      if (want) toast("Sending you a test DM on Discord…");
      api("POST", "/api/discord/two-step", { on: want }).then(function (r) {
        u.twoStep = !!r.on;
        toast(r.on ? "Two-step login is on. Check your Discord DMs." : "Two-step login is off");
        drawPane();
      }).catch(function (e) { tfa.checked = !want; tfa.disabled = false; toast(e.message, true); });
    });
    var unl = $("#dc-unlink", el);
    if (unl) unl.addEventListener("click", function () {
      if (!confirm("Unlink your Discord? Two-step login turns off too.")) return;
      api("POST", "/api/discord/unlink", {}).then(function () { u.discord = null; u.twoStep = false; toast("Discord unlinked"); drawPane(); }).catch(function (e) { toast(e.message, true); });
    });
    $("#re-setup", el).addEventListener("click", function () { openSetup(0); });
    $("#logout", el).addEventListener("click", function () { api("POST", "/api/logout", {}).then(function () { location.href = "/"; }); });
    $("#del", el).addEventListener("click", function () {
      if (!$("#del-pw").value) { toast(pw ? "Type your password to confirm first." : "Type your username to confirm first.", true); $("#del-pw").focus(); return; }
      if (!confirm("Delete your page, files and views forever?")) return;
      api("POST", "/api/account/delete", { password: $("#del-pw").value }).then(function () { location.href = "/"; }).catch(function (e) { toast(e.message, true); });
    });
  }

  // ---------- search (Ctrl+K) ----------

  function openSearch() {
    if ($(".sx")) return;
    var opener = document.activeElement;
    var box = document.createElement("div");
    box.className = "sx";
    box.innerHTML = '<div class="sx-in" role="dialog" aria-modal="true" aria-label="Search settings"><div class="sx-field">' + I.search + '<input id="sx-q" placeholder="Search settings, like &quot;banner&quot; or &quot;intro&quot;" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div><div class="sx-list" id="sx-list"></div><p class="sx-foot"><span><kbd>↑</kbd><kbd>↓</kbd> to move</span><span><kbd>Enter</kbd> to open</span></p></div>';
    document.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add("show"); });
    var q = $("#sx-q", box), list = $("#sx-list", box), sel = 0, hits = [];
    var pages = Object.keys(PAGES).map(function (k) { return [PAGES[k][0], k, "", PAGES[k][1], true]; });
    function score(item, words) {
      var hay = (item[0] + " " + PAGES[item[1]][0] + " " + (item[3] || "")).toLowerCase();
      for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) === -1) return -1;
      var label = item[0].toLowerCase();
      return (label.indexOf(words[0]) === 0 ? 3 : label.indexOf(words[0]) !== -1 ? 2 : 1) + (item[4] ? 0.5 : 0);
    }
    function draw() {
      var words = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      if (!words.length) hits = pages.slice();
      else hits = pages.concat(FIND).map(function (it) { return [it, score(it, words)]; }).filter(function (x) { return x[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; }).map(function (x) { return x[0]; }).slice(0, 12);
      sel = Math.min(sel, Math.max(0, hits.length - 1));
      list.innerHTML = hits.length ? hits.map(function (it, i) {
        var icon = (NAV.reduce(function (a, g) { return a.concat(g[1]); }, []).filter(function (n) { return n[0] === it[1]; })[0] || [])[2];
        return '<button type="button" class="sx-hit' + (i === sel ? " on" : "") + '" data-i="' + i + '" tabindex="-1">' + (I[icon] || I.chev) + "<span><b>" + esc(it[0]) + "</b><small>" + (it[4] ? esc(it[3]) : esc(PAGES[it[1]][0])) + "</small></span>" + I.chev + "</button>";
      }).join("") : '<p class="sx-none">Nothing found. Try another word.</p>';
    }
    function pick(i) { var it = hits[i]; if (!it) return; close(); jump(it[1], it[2]); }
    function close() {
      box.classList.remove("show");
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 180);
      if (opener && opener.focus && document.body.contains(opener)) opener.focus({ preventScroll: true }); setTimeout(function () { if (document.activeElement === document.body) { var cur = document.querySelector(".dz-item.on"); if (cur) cur.focus({ preventScroll: true }); } }, 60);
    }
    // The arrows move through results, so Tab stays on the box instead of wandering to the page behind.
    box.addEventListener("keydown", function (e) {
      if (e.key === "Tab") { e.preventDefault(); q.focus(); }
      else if (e.key === "Escape" && e.target !== q) { e.preventDefault(); close(); }
    });
    q.addEventListener("input", function () { sel = 0; draw(); });
    q.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(hits.length - 1, sel + 1); draw(); var on = $(".sx-hit.on", list); if (on) on.scrollIntoView({ block: "nearest" }); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); var on2 = $(".sx-hit.on", list); if (on2) on2.scrollIntoView({ block: "nearest" }); }
      else if (e.key === "Enter") { e.preventDefault(); pick(sel); }
      else if (e.key === "Escape") { e.preventDefault(); close(); }
    });
    list.addEventListener("click", function (e) { var b = e.target.closest(".sx-hit"); if (b) pick(Number(b.dataset.i)); });
    box.addEventListener("mousedown", function (e) { if (e.target === box) close(); });
    draw();
    q.focus();
  }

  // ---------- setup walkthrough (new pages) ----------

  var SETUP = ["name", "avatar", "bio", "links", "look", "done"];
  function setupNeeded() {
    var u = state.user;
    return !state.theme.onboarded && !u.avatar && !state.links.length && !(u.bio || "").trim();
  }
  function openSetup(start) {
    if ($(".ob")) return;
    var i = start || 0, obOpener = document.activeElement;
    var ov = document.createElement("div");
    ov.className = "ob";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", "Set up your page");
    function obKeys(e) {
      if (!ov.parentNode || ov._done) { document.removeEventListener("keydown", obKeys, true); return; }
      if (e.key === "Escape") { e.preventDefault(); document.removeEventListener("keydown", obKeys, true); finish(); return; }
      if (e.key !== "Tab") return;
      var f = Array.prototype.filter.call(ov.querySelectorAll("a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), textarea, select"), function (x) {
        return x.tabIndex !== -1 && x.offsetParent !== null && getComputedStyle(x).visibility !== "hidden";
      });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1], at = document.activeElement, inside = ov.contains(at);
      if (e.shiftKey && (at === first || !inside)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (at === last || !inside)) { e.preventDefault(); first.focus(); }
    }
    document.addEventListener("keydown", obKeys, true);
    document.body.appendChild(ov);
    document.body.classList.add("ob-open");
    requestAnimationFrame(function () { ov.classList.add("show"); });
    function finish() {
      if (!state.theme.onboarded) { state.theme.onboarded = true; changed(false); }
      ov._done = true;
      document.removeEventListener("keydown", obKeys, true);
      if (obOpener && obOpener.focus && document.body.contains(obOpener)) obOpener.focus({ preventScroll: true }); setTimeout(function () { if (document.activeElement === document.body) { var cur = document.querySelector(".dz-item.on"); if (cur) cur.focus({ preventScroll: true }); } }, 60);
      ov.classList.remove("show");
      document.body.classList.remove("ob-open");
      // A #setup address would reopen this on the next reload: put the current page back.
      if (location.hash === "#setup") { try { history.replaceState(null, "", "#" + page); } catch (e) {} }
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 300);
      drawPane(); drawSide();
    }
    function next() { i = Math.min(SETUP.length - 1, i + 1); draw(1); }
    function back() { i = Math.max(0, i - 1); draw(-1); }
    function draw(dir) {
      var u = state.user, t = state.theme, step = SETUP[i], last = step === "done";
      var body = "";
      if (step === "name") {
        body = '<span class="ob-icon">' + I.rocket + "</span><h2>Let's set up your page</h2><p>First, what should people call you?</p>" +
          '<input class="ob-input" id="ob-name" maxlength="32" value="' + esc(u.display_name || u.username) + '" placeholder="Your name">' +
          '<p class="ob-small">Your page lives at <b>stripes.lol/' + esc(u.username) + "</b></p>";
      } else if (step === "avatar") {
        body = "<h2>Add a profile picture</h2><p>It's the first thing people see. You can change it any time.</p>" +
          '<label class="ob-av' + (u.avatar ? " has" : "") + '">' + (u.avatar ? '<img src="' + esc(avatarSrc(u.avatar)) + '" alt="">' : I.upload + "<span>Choose a picture</span>") + '<input type="file" id="ob-av" accept="image/png,image/jpeg,image/gif,image/webp" hidden></label>' +
          '<p class="ob-small">PNG, JPG, GIF or WebP</p>';
      } else if (step === "bio") {
        body = "<h2>Tell people about you</h2><p>A line or two is perfect.</p>" +
          '<textarea class="ob-input" id="ob-bio" maxlength="300" rows="3" placeholder="e.g. I make edits and mods. Say hi!">' + esc(u.bio) + "</textarea>" +
          '<input class="ob-input" id="ob-loc" maxlength="32" value="' + esc(t.location) + '" placeholder="Where you are (optional)">';
      } else if (step === "links") {
        body = "<h2>Add your links</h2><p>Paste a link and the right icon is picked for you.</p>" +
          '<form class="ob-paste" id="ob-paste"><input class="ob-input" id="ob-link" placeholder="e.g. tiktok.com/@you" autocomplete="off" spellcheck="false"><button class="ed-btn" type="submit">' + I.plus + "Add</button></form>" +
          '<div class="ob-links">' + (state.links.length ? state.links.map(function (l, j) { return '<span class="ob-chip">' + brandIcon(l.icon) + "<span>" + esc(BRAND[l.icon] ? BRAND[l.icon].label : l.label || hostLabel(l.url)) + '</span><button type="button" data-ob-rm="' + j + '" title="Remove">' + I.x + "</button></span>"; }).join("") : '<span class="ob-small">No links yet</span>') + "</div>";
      } else if (step === "look") {
        body = "<h2>Pick your look</h2><p>A colour and a layout. You can change everything later.</p>" +
          '<div class="ob-sw">' + SWATCHES.slice(0, 10).map(function (c) { return '<button type="button" class="ob-c' + (t.accent === c ? " on" : "") + '" data-ob-c="' + c + '" style="--c:' + c + '" title="' + c + '"></button>'; }).join("") + "</div>" +
          '<div class="ob-lays"><button type="button" class="lay' + (t.layout === "open" ? " on" : "") + '" data-ob-lay="open"><span class="lay-pic lay-open"><i class="a"></i><i class="l1"></i><i class="l2"></i><i class="r"></i><i class="r"></i><i class="r"></i></span><b>Open</b></button>' +
          '<button type="button" class="lay' + (t.layout === "card" ? " on" : "") + '" data-ob-lay="card"><span class="lay-pic lay-card"><i class="a"></i><i class="l1"></i><i class="l2"></i><i class="r"></i><i class="r"></i><i class="r"></i></span><b>Card</b></button></div>';
      } else {
        body = '<span class="ob-done">' + I.check + "</span><h2>Your page is ready!</h2><p>Share your link anywhere. Everything else is in the dashboard whenever you want it.</p>" +
          '<button type="button" class="ob-link" id="ob-copy"><span>stripes.lol/' + esc(u.username) + "</span>" + I.copy + "</button>" +
          '<a class="ob-discord" href="' + DISCORD + '" target="_blank" rel="noopener"><span class="ob-dc">' + brandIcon("discord") + "</span><span><b>Join the stripes.lol Discord</b><small>Help, ideas and other people's pages</small></span>" + I.ext + "</a>";
      }
      ov.innerHTML = '<div class="ob-card' + (dir < 0 ? " back" : dir > 0 ? " fwd" : "") + '">' +
        '<div class="ob-top"><button type="button" class="ob-nav" id="ob-back"' + (i === 0 || last ? ' style="visibility:hidden" tabindex="-1"' : "") + ">" + I.back + "Back</button>" +
        '<div class="ob-prog">' + SETUP.slice(0, -1).map(function (s, j) { return '<i class="' + (j < i ? "done" : j === i ? "on" : "") + '"></i>'; }).join("") + "</div>" +
        '<button type="button" class="ob-nav" id="ob-skip"' + (last ? ' style="visibility:hidden" tabindex="-1"' : "") + ">Skip</button></div>" +
        '<div class="ob-main">' + body + "</div>" +
        '<div class="ob-bottom">' + (last
          ? '<button type="button" class="ed-btn primary block" id="ob-finish">Go to my dashboard</button><a class="ob-later" href="/' + esc(u.username) + '" target="_blank" rel="noopener" id="ob-open">Open my page</a>'
          : '<button type="button" class="ed-btn primary block" id="ob-next">Continue</button><button type="button" class="ob-later" id="ob-later">I\'ll do this later</button>') + "</div></div>";
      var nextBtn = $("#ob-next", ov);
      if (nextBtn) nextBtn.addEventListener("click", next);
      if ($("#ob-back", ov)) $("#ob-back", ov).addEventListener("click", back);
      if ($("#ob-skip", ov)) $("#ob-skip", ov).addEventListener("click", next);
      if ($("#ob-later", ov)) $("#ob-later", ov).addEventListener("click", finish);
      if ($("#ob-finish", ov)) $("#ob-finish", ov).addEventListener("click", finish);
      if ($("#ob-open", ov)) $("#ob-open", ov).addEventListener("click", function () { setTimeout(finish, 100); });
      if (step === "name") {
        var n = $("#ob-name", ov);
        n.addEventListener("input", function () { state.user.display_name = n.value; changed(false); drawSide(); });
        n.addEventListener("keydown", function (e) { if (e.key === "Enter") next(); });
        n.focus({ preventScroll: true }); n.select();
      }
      if (step === "avatar") {
        var f = $("#ob-av", ov);
        f.addEventListener("change", function () {
          var label = f.closest(".ob-av");
          label.classList.add("busy");
          uploadMany(f.files, "avatar").then(function () { draw(0); });
          f.value = "";
        });
        if (!u.avatar) nextBtn.textContent = "Skip for now";
      }
      if (step === "bio") {
        var b = $("#ob-bio", ov), lo = $("#ob-loc", ov);
        b.addEventListener("input", function () { state.user.bio = b.value; changed(false); });
        lo.addEventListener("input", function () { t.location = lo.value; changed(false); });
        b.focus({ preventScroll: true });
      }
      if (step === "links") {
        var form = $("#ob-paste", ov), li = $("#ob-link", ov);
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          if (addLink(li.value)) draw(0); else li.focus();
        });
        $$("[data-ob-rm]", ov).forEach(function (x) { x.addEventListener("click", function () { state.links.splice(Number(x.dataset.obRm), 1); changed(true); draw(0); }); });
        li.focus({ preventScroll: true });
      }
      if (step === "look") {
        $$("[data-ob-c]", ov).forEach(function (c) { c.addEventListener("click", function () { t.accent = c.dataset.obC; changed(false); $$("[data-ob-c]", ov).forEach(function (o) { o.classList.toggle("on", o === c); }); ov.style.setProperty("--ob-accent", t.accent); }); });
        $$("[data-ob-lay]", ov).forEach(function (c) { c.addEventListener("click", function () { t.layout = c.dataset.obLay; changed(false); $$("[data-ob-lay]", ov).forEach(function (o) { o.classList.toggle("on", o === c); }); }); });
      }
      if (step === "done") {
        $("#ob-copy", ov).addEventListener("click", copyLink);
        if (!state.theme.onboarded) { state.theme.onboarded = true; changed(false); }
      }
    }
    ov.addEventListener("keydown", function (e) { if (e.key === "Escape") finish(); });
    draw(0);
  }

  // ---------- keys ----------

  document.addEventListener("keydown", function (e) {
    var typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "");
    var k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === "k") { e.preventDefault(); openSearch(); return; }
    if (!typing && k === "/" && !$(".ob")) { e.preventDefault(); openSearch(); return; }
    if ((e.ctrlKey || e.metaKey) && k === "s") { e.preventDefault(); if (saveTimer) save(); toast("Everything saves by itself"); return; }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && k === "z" && !typing) { e.preventDefault(); undo(); return; }
    if (k === "escape") { closeBig(); document.body.classList.remove("show-preview", "side-open"); }
  });

  function fromHash() {
    var h = (location.hash || "").slice(1);
    if (!state || !h) return;
    if (h === "setup") { if (!$(".ob")) openSetup(0); return; }
    var p = PAGES[h] ? h : OLD_TABS[h];
    if (p && p !== page) go(p, true);
  }
  addEventListener("hashchange", fromHash);
  addEventListener("popstate", fromHash);

  // ---------- start ----------

  api("GET", "/api/me").then(function (d) {
    state = d;
    // Without Premium, any premium value still in the theme is shown as a try, not saved.
    if (!prem()) Object.keys(TRY).forEach(function (k) { if (TRY[k].indexOf(state.theme[k]) !== -1) tried[k] = FREE_DEFAULT[k]; });
    var h = (location.hash || "").slice(1);
    page = PAGES[h] ? h : OLD_TABS[h] || "overview";
    render();
    if (/[?&]linked=discord/.test(location.search)) {
      toast("Discord linked");
      try { history.replaceState(null, "", "/dashboard#" + page); } catch (e) {}
    }
    if (h === "setup" || setupNeeded()) openSetup(0);
  }).catch(function (e) {
    root.innerHTML = '<p class="ed-error">' + (e.status === 401 ? 'Your session has ended. <a href="/login">Log in again</a>' : esc(e.offline ? e.message : "Couldn't load your dashboard.") + ' <a href="/dashboard">Try again</a>') + "</p>";
  });
})();
