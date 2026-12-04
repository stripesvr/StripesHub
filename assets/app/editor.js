// stripes.lol editor: tabs across the top, settings on the left, a live phone preview of the page
// on the right. Every change saves itself (no save button) and shows up in the preview right away.
// The server re-checks every value, so nothing here is trusted.
(function () {
  "use strict";
  var root = document.getElementById("dash");
  if (!root) return;

  // ---------- constants ----------

  var DISCORD = "https://discord.gg/2JjQejAbnU";
  var FONTS = { Comfortaa: 0, Inter: 0, Quicksand: 0, Poppins: 0, Montserrat: 0, "Space Grotesk": 0, "JetBrains Mono": 1, Pacifico: 0, VT323: 1, "Press Start 2P": 1 };
  var EFFECTS = [["none", "None", 0], ["glow", "Glow", 0], ["rainbow", "Rainbow", 0], ["shimmer", "Shimmer", 0], ["sparkle", "Sparkle", 0], ["gradient", "Gradient", 0], ["neon", "Neon", 1], ["glitch", "Glitch", 1], ["wave", "Wave", 1]];
  var PREMIUM_PERKS = ["Your own HTML & CSS: design the page any way you like", "Animated Premium badge", "All 6 background effects (rain, matrix, embers…)", "All 4 cursor trails", "Spin & pulse avatar rings", "Neon, glitch & wave name effects", "Neon link rows", "Link click stats and 30-day views", "Gold name on the leaderboard", "Up to 10 songs on shuffle", "Pixel and code fonts", "4 typewriter lines", "Badge with your own icon", "Hide the stripes.lol tag", "25 links"];
  // Premium options free users can try in their preview before buying. key -> list of premium values.
  var TRY = { effect: ["neon", "glitch", "wave"], rowStyle: ["neon"], particles: ["rain", "fireflies", "matrix", "embers"], trail: ["comet", "bubbles", "pixels"], ring: ["spin", "pulse"] };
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
  var TABS = [["page", "Home", "home"], ["style", "Style", "brush"], ["layout", "Layout", "layout"], ["effects", "Effects", "spark"], ["code", "Code", "code"], ["links", "Links", "link"], ["media", "Media", "image"], ["files", "Files", "file"], ["gate", "Sub gate", "lock"], ["account", "Account", "user"]];
  // One-click looks. Premium-only values in them are tried in the preview for free users.
  var PRESETS = [
    ["Midnight", { accent: "#7c5cff", accent2: "#22d3ee", text: "#e8e6ff", bg: "#0b0a1a", card: 55, blur: 14, font: "Inter", effect: "glow", rowStyle: "glass", particles: "stars", ring: "glow" }],
    ["Candy", { accent: "#ff4fa3", accent2: "#ffd166", text: "#3b0a24", bg: "#ffe4f1", card: 80, blur: 8, font: "Quicksand", effect: "rainbow", rowStyle: "solid", particles: "none", ring: "none" }],
    ["Ocean", { accent: "#1fb6ff", accent2: "#5eead4", text: "#e6f7ff", bg: "#04223a", card: 50, blur: 16, font: "Poppins", effect: "shimmer", rowStyle: "glass", particles: "none", ring: "glow" }],
    ["Sunset", { accent: "#ff7a18", accent2: "#ff3d77", text: "#fff3e8", bg: "#2a0f1f", card: 55, blur: 12, font: "Montserrat", effect: "gradient", rowStyle: "glass", particles: "none", ring: "none" }],
    ["Forest", { accent: "#3ddc84", accent2: "#a3e635", text: "#e9fff1", bg: "#08170f", card: 50, blur: 10, font: "Space Grotesk", effect: "glow", rowStyle: "outline", particles: "none", ring: "none" }],
    ["Snowday", { accent: "#5b8cff", accent2: "#a5b4fc", text: "#0d1b2a", bg: "#eef4ff", card: 85, blur: 10, font: "Comfortaa", effect: "none", rowStyle: "solid", particles: "snow", ring: "none" }],
    ["Mono", { accent: "#ffffff", accent2: "#a3a3a3", text: "#f5f5f5", bg: "#000000", card: 40, blur: 0, font: "Inter", effect: "none", rowStyle: "minimal", particles: "none", ring: "none" }],
    ["Arcade", { accent: "#39ff14", accent2: "#00e5ff", text: "#c8ffc0", bg: "#020402", card: 45, blur: 6, font: "VT323", effect: "glitch", rowStyle: "neon", particles: "matrix", ring: "pulse" }],
  ];
  var SWATCHES = ["#ef4444", "#f97316", "#f59e0b", "#22c55e", "#14b8a6", "#06b6d4", "#3b82f6", "#6366f1", "#8b5cf6", "#ec4899", "#ffffff", "#111111"];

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
    refresh: svg('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'),
    home: svg('<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/>'),
    brush: svg('<path d="M18 3a3 3 0 0 1 3 3c0 3-6 9-9 11l-4-4c2-3 8-10 10-10z"/><path d="M8 13c-3 0-5 2-5 6 3 0 6-1 6-4"/>'),
    layout: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>'),
    link: svg('<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>'),
    user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    undo: svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'),
    code: svg('<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>'),
    spark: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'),
  };
  var LOGO = '<svg class="logo-mark" viewBox="0 0 24 24" aria-hidden="true"><defs><pattern id="sls" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><rect width="1.7" height="3.4" fill="#e3122b"/></pattern><linearGradient id="slg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfcfd4"/></linearGradient><mask id="slm"><path d="M7.6 21.4 12.2 8.6a4.2 4.2 0 0 1 8.1 2.5l-.6 1.6" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></mask></defs><path d="M7.6 21.4 12.2 8.6a4.2 4.2 0 0 1 8.1 2.5l-.6 1.6" fill="none" stroke="#120607" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/><g mask="url(#slm)"><rect width="24" height="24" fill="url(#slg)"/><rect width="24" height="24" fill="url(#sls)"/></g><path d="M8.3 19.6 12.4 8.2" stroke="#fff" stroke-opacity=".45" stroke-width=".7" stroke-linecap="round" fill="none"/></svg>';

  // ---------- state ----------

  var state = null;
  var tab = (location.hash || "#page").slice(1);
  if (!TABS.some(function (t) { return t[0] === tab; })) tab = "page";
  var saveTimer = 0, saving = false, queued = false, needsReload = false;
  var uploads = []; // {name, pct, error}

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
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2800);
  }
  function api(method, path, body) {
    return fetch(path, { method: method, headers: body ? { "content-type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined, credentials: "same-origin" })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || "Something went wrong (" + r.status + ")"); return d; }); });
  }
  function media(kind) { return state.files.filter(function (f) { return f.kind === kind; }); }
  function prem() { return !!state.user.premium; }
  function avatarSrc(a) { return !a ? "" : a.indexOf("/assets/") === 0 ? a : "/m/" + encodeURIComponent(a); }
  function brandIcon(key) {
    if (key === "email") return I.mail;
    if (key === "link") return I.globe;
    if (key === "download") return I.dl;
    var b = BRAND[key];
    return '<span class="brand-icon" style="--c:' + (b ? b.color : "#fff") + ";--icon:url('https://cdn.jsdelivr.net/npm/simple-icons@13/icons/" + key + ".svg')\"></span>";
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
    if (n) $("b", bar).textContent = n === 1 ? "1 Premium effect" : n + " Premium effects";
  }
  function premTag() { return prem() ? "" : '<a class="pro-tag" href="#account" data-tab="account">Premium</a>'; }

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
    drawPane(); drawTryBar(); drawUndo();
    needsReload = true; save();
    toast("Undone");
  }
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || "")) { e.preventDefault(); undo(); }
  });

  // Call after any change. `structural` = the preview needs a reload to show it.
  function changed(structural) {
    if (!burst && stable) { undoStack.push(stable); if (undoStack.length > 40) undoStack.shift(); burst = true; drawUndo(); }
    if (structural) needsReload = true;
    pushPreview();
    setStatus("Unsaved…", "wait");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 650);
  }

  function save() {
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
        state.theme = Object.assign(state.theme, res.theme, trying);
        setStatus("Saved", "ok");
        if (res.locked && res.locked.length) toast("Some settings need Premium, so they weren't saved.", true);
        if (needsReload) { needsReload = false; reloadPreview(); }
      })
      .catch(function (e) { setStatus("Not saved", "bad"); toast(e.message, true); })
      .finally(function () { saving = false; if (queued) { queued = false; save(); } });
  }
  window.addEventListener("beforeunload", function (e) { if (saving || saveTimer && $("#save-state.wait")) { e.preventDefault(); e.returnValue = ""; } });

  // ---------- preview ----------

  function frame() { return $("#preview"); }
  function pushPreview() {
    var f = frame();
    if (f && f.contentWindow) f.contentWindow.postMessage({ type: "stripes-preview", theme: state.theme, user: { display_name: state.user.display_name, bio: state.user.bio } }, location.origin);
  }
  function reloadPreview() {
    var f = frame();
    if (f) f.src = "/" + state.user.username + "?preview=1&t=" + Date.now();
  }
  window.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data) return;
    if (e.data.type === "stripes-preview-ready") pushPreview();
    // Clicking part of the page in the preview opens the setting for it.
    if (e.data.type === "stripes-jump" && TABS.some(function (t) { return t[0] === e.data.tab; })) {
      document.body.classList.remove("show-preview");
      go(e.data.tab);
      if (e.data.focus) setTimeout(function () { var f = $(e.data.focus); if (f) { f.scrollIntoView({ block: "center", behavior: "smooth" }); f.classList.add("flash"); setTimeout(function () { f.classList.remove("flash"); }, 1400); } }, 60);
    }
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
        return next().then(function () { return api("POST", "/api/upload/" + start.id + "/finish"); });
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
  function refresh() {
    var keep = { d: state.user.display_name, b: state.user.bio, l: state.links, t: state.theme, c: state._code };
    return api("GET", "/api/me").then(function (d) {
      var serverTheme = d.theme;
      state = d;
      state._code = keep.c;
      state.user.display_name = keep.d; state.user.bio = keep.b; state.links = keep.l;
      ["accent", "text", "bg", "card", "blur", "dim", "effect", "font", "enterText", "badge", "typewriter", "lightning", "glow", "search", "showUid", "hideTag", "sub", "showLink", "showViews", "badgeOwner", "badgePremium", "avatarShape", "avatarSize", "nameSize", "align", "rowStyle", "radius", "socialStyle", "enter", "motion", "particles", "trail", "ring", "tilt", "accent2", "tabTitle"].forEach(function (k) { state.theme[k] = keep.t[k]; });
      ["background", "bgFile", "musicFiles", "cursorFile", "badgeFile", "fontFile"].forEach(function (k) { state.theme[k] = serverTheme[k]; });
      if (serverTheme.font === "custom" || state.theme.font === "custom") state.theme.font = serverTheme.font;
      var oldFace = document.getElementById("ed-font-face"); if (oldFace) oldFace.parentNode.removeChild(oldFace);
      drawPane();
      drawTop();
      reloadPreview();
    });
  }

  // ---------- frame ----------

  function render() {
    var u = state.user;
    root.innerHTML =
      '<header class="ed-top">' +
      '<a class="logo" href="/">' + LOGO + '<span>stripes.lol</span></a>' +
      '<nav class="ed-tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" class="ed-tab" data-tab="' + t[0] + '">' + (I[t[2]] || "") + "<span>" + t[1] + "</span></button>"; }).join("") + '<i class="ed-tab-ink"></i></nav>' +
      '<div class="ed-top-right"><button class="icon-btn" id="undo" title="Undo (Ctrl+Z)" disabled>' + I.undo + '</button><span id="save-state" class="save-state ok">' + I.check + "<span>Saved</span></span>" +
      '<button class="ed-link" id="copy-link" title="Copy your link">' + I.copy + "<span>stripes.lol/" + esc(u.username) + "</span></button>" +
      '<a class="ed-btn ghost" href="/' + esc(u.username) + '" target="_blank" rel="noopener">' + I.ext + "<span>Open</span></a></div>" +
      "</header>" +
      '<div class="try-bar" id="try-bar" hidden>' + I.gem + '<span>You\'re trying <b></b>. Only you can see it, in the preview.</span><a class="ed-btn primary" href="#account" data-tab="account">Keep it · $5</a></div>' +
      '<div class="ed-body"><section class="ed-pane" id="pane"></section>' +
      '<aside class="ed-preview"><div class="phone"><div class="phone-notch"></div><iframe id="preview" title="Live preview of your page" src="/' + esc(u.username) + '?preview=1"></iframe></div>' +
      '<p class="ed-preview-note">Tip: click anything in the preview to edit it. Changes save by themselves.</p></aside></div>' +
      '<button class="ed-fab" id="show-preview">' + I.phone + "Preview</button>" +
      '<div id="uploads" class="ed-uploads"></div>';
    $$(".ed-tab").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.tab); }); });
    $("#copy-link").addEventListener("click", function () {
      var link = location.origin + "/" + u.username;
      if (navigator.clipboard) navigator.clipboard.writeText(link);
      toast("Link copied");
    });
    $("#undo").addEventListener("click", undo);
    $("#show-preview").addEventListener("click", function () { document.body.classList.toggle("show-preview"); });
    root.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-tab]");
      if (a && !a.classList.contains("ed-tab")) { e.preventDefault(); go(a.dataset.tab); }
    });
    drawTop();
    drawPane();
    drawTryBar();
    stable = snap();
    // Tab widths change once the web font loads; move the highlight to match.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawTop);
    setTimeout(drawTop, 400);
  }

  function drawTop() {
    $$(".ed-tab").forEach(function (b) { b.classList.toggle("on", b.dataset.tab === tab); b.setAttribute("aria-selected", b.dataset.tab === tab); });
    var on = $(".ed-tab.on"), ink = $(".ed-tab-ink");
    if (on && ink) { ink.style.width = on.offsetWidth + "px"; ink.style.transform = "translateX(" + on.offsetLeft + "px)"; }
    if (on && on.scrollIntoView) { var nav = on.parentNode; if (on.offsetLeft < nav.scrollLeft || on.offsetLeft + on.offsetWidth > nav.scrollLeft + nav.clientWidth) nav.scrollTo({ left: on.offsetLeft - 40, behavior: "smooth" }); }
  }

  function go(t) {
    tab = t;
    history.replaceState(null, "", "#" + t);
    drawTop();
    drawPane();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  window.addEventListener("resize", drawTop);

  function drawPane() {
    var el = $("#pane");
    el.classList.remove("in");
    ({ page: pagePane, style: stylePane, layout: layoutPane, effects: effectsPane, code: codePane, links: linksPane, media: mediaPane, files: filesPane, gate: gatePane, account: accountPane })[tab](el);
    void el.offsetWidth;
    el.classList.add("in");
    drawUploads();
  }

  function card(title, body, note) { return '<section class="ed-card"><header><h2>' + title + "</h2>" + (note ? "<p>" + note + "</p>" : "") + "</header>" + body + "</section>"; }

  // ---------- Page ----------

  function pagePane(el) {
    var u = state.user, t = state.theme;
    var span = state.span || 14;
    var last14 = state.daily.reduce(function (a, d) { return a + d.n; }, 0);
    var steps = [["Add a picture", !!u.avatar, "media"], ["Write a bio", !!(u.bio && u.bio.trim()), "page"], ["Add a link", state.links.length > 0, "links"], ["Pick your colours", t.accent !== "#ef4444" || t.background !== "none", "style"], ["Get 10 views", u.views >= 10, ""]];
    var done = steps.filter(function (s) { return s[1]; }).length;
    el.innerHTML =
      '<div class="ed-hello"><div class="ed-avatar" data-tab="media">' + (u.avatar ? '<img src="' + esc(avatarSrc(u.avatar)) + '" alt="">' : "<span>" + esc((u.display_name || u.username).slice(0, 1).toUpperCase()) + "</span>") + "</div>" +
      "<div><h1>Hey, " + esc(u.display_name || u.username) + '</h1><p>Every change shows up live in the preview and saves itself.</p></div></div>' +
      '<div class="ed-stats">' +
      '<div class="ed-stat">' + I.eye + "<b>" + num(u.views) + "</b><span>views · +" + num(last14) + " in " + span + " days</span></div>" +
      '<div class="ed-stat">' + I.trophy + "<b>#" + num(state.rank) + "</b><span>on the leaderboard</span></div>" +
      '<div class="ed-stat">' + I.hash + "<b>" + num(u.id) + "</b><span>your UID</span></div></div>" +
      card("About you",
        '<div class="ed-grid2"><label class="ed-field">Display name<input data-u="display_name" maxlength="32" value="' + esc(u.display_name) + '"></label>' +
        '<label class="ed-field">Username<input value="' + esc(u.username) + '" disabled></label></div>' +
        '<label class="ed-field">Bio <small id="bio-n">' + (u.bio || "").length + "/300</small><textarea data-u=\"bio\" maxlength=\"300\" rows=\"3\" placeholder=\"A line or two about you\">" + esc(u.bio) + "</textarea></label>") +
      (done < steps.length ? card("Finish your page", '<div class="ed-steps">' + steps.map(function (s) { return '<button class="ed-step' + (s[1] ? " done" : "") + '"' + (s[2] ? ' data-tab="' + s[2] + '"' : "") + '><span class="tick">' + I.check + "</span>" + s[0] + "</button>"; }).join("") + "</div>", done + " of " + steps.length + " done") : "") +
      card("Views, last " + span + " days", chart(span)) + clicksCard();
    $$("[data-u]", el).forEach(function (f) {
      f.addEventListener("input", function () {
        state.user[f.dataset.u] = f.value;
        if (f.dataset.u === "bio") $("#bio-n").textContent = f.value.length + "/300";
        changed(false);
      });
    });
  }

  function clicksCard() {
    if (!prem()) {
      return '<section class="ed-card locked-card"><header><h2>Link clicks ' + premTag() + "</h2><p>See which links people actually click.</p></header>" +
        '<div class="clicks fake">' + ["Discord", "Download", "YouTube"].map(function (n, i) { return '<div class="click-row"><span>' + n + '</span><div class="click-bar"><i style="width:' + (90 - i * 28) + '%"></i></div><b>' + (120 - i * 41) + "</b></div>"; }).join("") +
        '<div class="locked-over">' + I.lock + '<span>Premium shows clicks for every link</span><a class="ed-btn primary" href="#account" data-tab="account">Get Premium</a></div></div></section>';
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
    }).join("") + "</div>" : '<p class="hint">No clicks yet. They show up here as people use your links.</p>', "One click per visitor per link per day.");
  }

  function chart(span) {
    span = span || 14;
    var days = [], map = {};
    state.daily.forEach(function (d) { map[d.day] = d.n; });
    for (var i = span - 1; i >= 0; i--) { var d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10); days.push({ d: d, n: map[d] || 0 }); }
    var max = Math.max(1, Math.max.apply(null, days.map(function (x) { return x.n; })));
    return '<div class="bars">' + days.map(function (x, i) {
      return '<div class="bar" style="--h:' + Math.max(3, (x.n / max) * 100) + '%;--i:' + i + '" title="' + x.d + ": " + x.n + ' views"><i></i><span>' + (i % (span > 14 ? 5 : 2) ? "" : x.d.slice(8)) + "</span></div>";
    }).join("") + "</div>";
  }

  // ---------- Style ----------

  // A dropdown that looks like the rest of the editor. options: [value, label, locked, css font]
  function dd(key, options, extra) {
    var cur = options.filter(function (o) { return o[0] === state.theme[key]; })[0] || options[0];
    return '<div class="dd" data-dd="' + key + '"><button type="button" class="dd-btn" aria-haspopup="listbox"' + (cur[3] ? ' style="font-family:' + cur[3] + '"' : "") + "><span>" + esc(cur[1]) + '</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button>' +
      '<div class="dd-menu" role="listbox">' + options.map(function (o) {
        return '<button type="button" role="option" class="dd-opt' + (o[0] === cur[0] ? " on" : "") + '" data-v="' + esc(o[0]) + '"' + (o[2] ? " disabled" : "") + (o[3] ? ' style="font-family:' + o[3] + '"' : "") + "><span>" + esc(o[1]) + "</span>" + (o[2] ? '<em>Premium</em>' : o[4] ? '<em class="try">Try</em>' : o[0] === cur[0] ? I.check : "") + "</button>";
      }).join("") + (extra || "") + "</div></div>";
  }
  function wireDD(el, onPick) {
    $$(".dd", el).forEach(function (d) {
      var btn = $(".dd-btn", d);
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = d.classList.contains("open");
        $$(".dd.open").forEach(function (o) { o.classList.remove("open"); });
        if (!open) d.classList.add("open");
      });
      $$(".dd-opt", d).forEach(function (o) {
        o.addEventListener("click", function () {
          d.classList.remove("open");
          $$(".dd-opt", d).forEach(function (x) { x.classList.toggle("on", x === o); });
          btn.querySelector("span").textContent = o.querySelector("span").textContent;
          btn.style.fontFamily = o.style.fontFamily;
          onPick(d.dataset.dd, o.dataset.v);
        });
      });
    });
  }
  document.addEventListener("click", function (e) { if (!e.target.closest || !e.target.closest(".dd")) $$(".dd.open").forEach(function (o) { o.classList.remove("open"); }); });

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
      picker.innerHTML = '<div class="cp-sv"><i></i></div><div class="cp-hue"><i></i></div><div class="cp-row"><span class="cp-prev"></span><span class="cp-hash">#</span><input class="cp-hex" maxlength="6" spellcheck="false" aria-label="Hex colour"></div>';
      document.body.appendChild(picker);
      document.addEventListener("pointerdown", function (e) { if (picker.classList.contains("show") && !picker.contains(e.target) && !e.target.closest(".cp-btn")) picker.classList.remove("show"); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") picker.classList.remove("show"); });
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
    var hsv = hexToHsv(btn.dataset.value);
    picker._hsv = hsv;
    picker._sync = function (emit, fromHex) {
      var c = picker._hsv, hex = hsvToHex(c.h, c.s, c.v);
      $(".cp-sv", picker).style.background = "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(" + c.h + ", 100%, 50%))";
      var dot = $(".cp-sv i", picker); dot.style.left = c.s * 100 + "%"; dot.style.top = (1 - c.v) * 100 + "%"; dot.style.background = hex;
      $(".cp-hue i", picker).style.left = (c.h / 360) * 100 + "%";
      $(".cp-prev", picker).style.background = hex;
      if (!fromHex) $(".cp-hex", picker).value = hex.slice(1);
      if (emit) onChange(hex);
    };
    picker._sync(false);
    var r = btn.getBoundingClientRect();
    picker.style.left = Math.min(window.innerWidth - 252, Math.max(12, r.left)) + "px";
    picker.style.top = Math.min(window.innerHeight - 270, r.bottom + 8) + "px";
    picker.classList.add("show");
  }

  function stylePane(el) {
    var t = state.theme, u = state.user, p = prem();
    var bg = media("bg")[0], font = media("font")[0];
    var maxLines = p ? 4 : 2;
    function color(key, label) {
      return '<div class="cp-wrap"><button type="button" class="cp-btn" data-c="' + key + '" data-value="' + esc(t[key]) + '"><i style="background:' + esc(t[key]) + '"></i><span><b>' + label + "</b><code>" + esc(t[key].toUpperCase()) + "</code></span></button>" +
        '<div class="swatches">' + SWATCHES.map(function (c) { return '<button type="button" class="sw" data-sw="' + key + '" data-v="' + c + '" style="--c:' + c + '" title="' + c + '"></button>'; }).join("") + "</div></div>";
    }
    function slider(key, label, max, unit) {
      return '<label class="ed-field">' + label + ' <small><b id="' + key + '-v">' + t[key] + "</b>" + unit + '</small><input type="range" min="0" max="' + max + '" data-k="' + key + '" value="' + t[key] + '"></label>';
    }
    function toggle(key, label, locked) {
      return '<label class="ed-toggle' + (locked ? " locked" : "") + '"><span>' + label + (locked ? premTag() : "") + '</span><span class="switch"><input type="checkbox" data-k="' + key + '"' + (t[key] ? " checked" : "") + (locked ? " disabled" : "") + "><i></i></span></label>";
    }
    function presetTile(pr, i) {
      var v = pr[1];
      var needsP = !p && (FONTS[v.font] || Object.keys(TRY).some(function (k) { return TRY[k].indexOf(v[k]) !== -1; }));
      return '<button type="button" class="preset" data-preset="' + i + '" style="--pb:' + v.bg + ";--pa:" + v.accent + ";--pa2:" + v.accent2 + ";--pt:" + v.text + '">' +
        '<span class="pv"><i class="pv-av"></i><i class="pv-name" style="font-family:&quot;' + v.font + '&quot;">Aa</i><i class="pv-row"></i><i class="pv-row"></i></span><b>' + pr[0] + "</b>" + (needsP ? "<em>Try</em>" : "") + "</button>";
    }
    var bgChoices = [["none", "Colour"], ["upload", "My upload"]];
    if (u.is_admin) bgChoices.unshift(["rain", "Rainy night"]);
    var fontOpts = Object.keys(FONTS).map(function (f) { return [f, f, FONTS[f] && !p, '"' + f + '"']; });
    if (font) fontOpts.unshift(["custom", font.name.replace(/\.[a-z0-9]+$/i, "") + " (yours)", false, "EdCustomFont"]);
    var bgThumb = bg ? (bg.type.indexOf("video/") === 0 ? '<video class="thumb" src="/m/' + bg.id + '" muted autoplay loop playsinline preload="metadata"></video>' : '<img class="thumb" src="/m/' + bg.id + '" alt="">') : "";
    el.innerHTML =
      card("Quick themes", '<div class="presets">' + PRESETS.map(presetTile).join("") + "</div>", "One click sets colours, font and effects. Fine-tune below, or press Undo.") +
      card("Colours", '<div class="ed-grid3" id="set-colours">' + color("accent", "Accent") + color("text", "Text") + color("bg", "Background") + "</div>", "Click a colour for any shade, or pick a swatch.") +
      card("Background",
        '<div class="seg" role="radiogroup" id="set-bg">' + bgChoices.map(function (c) { return '<button class="seg-b' + (t.background === c[0] ? " on" : "") + '" data-bg="' + c[0] + '"' + (c[0] === "upload" && !bg ? " disabled title=\"Upload one below first\"" : "") + ">" + c[1] + "</button>"; }).join("") + "</div>" +
        '<div class="bg-up">' + (bg ? '<div class="current">' + bgThumb + "<div><b>" + esc(bg.name) + "</b><small>" + size(bg.size) + '</small></div><button class="icon-btn danger" data-del="' + bg.id + '" title="Remove">' + I.trash + "</button></div>" : "") +
        dropZone("drop-bg", bg ? "Replace background" : "Upload a picture or video", "PNG, JPG, GIF, WebP, MP4, WebM or MOV", I.image, "image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm,video/quicktime,.mov,.m4v", false) + "</div>" +
        '<div class="ed-grid3">' + slider("dim", "Darken", 90, "%") + slider("card", "Card opacity", 100, "%") + slider("blur", "Card blur", 40, "px") + "</div>") +
      card("Text",
        '<div class="ed-grid2" id="set-text"><div class="ed-field">Font' + dd("font", fontOpts, '<label class="dd-upload">' + I.upload + "<span>" + (font ? "Replace your font" : "Upload your own font") + '</span><small>.woff2 .woff .ttf .otf</small><input type="file" id="font-file" accept=".woff2,.woff,.ttf,.otf" hidden></label>') + "</div>" +
        '<div class="ed-field">Name effect' + dd("effect", EFFECTS.map(function (fx) { return [fx[0], fx[1], false, "", fx[2] && !p]; })) + "</div></div>" +
        '<label class="ed-field">Enter screen text<input data-k="enterText" maxlength="40" value="' + esc(t.enterText) + '" placeholder="Click to enter..."></label>' +
        '<label class="ed-field" id="set-type">Typewriter lines <small>' + maxLines + " lines" + (p ? "" : " (4 with Premium)") + '</small><textarea id="tw" rows="2" maxlength="260" placeholder="One line each. They type out under your name.">' + esc((t.typewriter || []).join("\n")) + "</textarea></label>") +
      card("Extras",
        '<div class="ed-toggles">' + toggle("lightning", "Lightning on the beat") + toggle("glow", "Glowing cursor") + toggle("search", "Search box") + toggle("hideTag", "Hide stripes.lol tag", !p) + "</div>");

    if (font && !document.getElementById("ed-font-face")) {
      var st = document.createElement("style"); st.id = "ed-font-face";
      st.textContent = '@font-face{font-family:"EdCustomFont";src:url("/m/' + font.id + '");}';
      document.head.appendChild(st);
    }
    function setColor(key, hex) {
      t[key] = hex;
      var b = $('.cp-btn[data-c="' + key + '"]', el);
      if (b) { b.dataset.value = hex; b.querySelector("i").style.background = hex; b.querySelector("code").textContent = hex.toUpperCase(); }
      changed(false);
    }
    $$(".cp-btn", el).forEach(function (b) {
      b.addEventListener("click", function () { openPicker(b, function (hex) { setColor(b.dataset.c, hex); }); });
    });
    $$("[data-sw]", el).forEach(function (b) { b.addEventListener("click", function () { setColor(b.dataset.sw, b.dataset.v); }); });
    $$("[data-preset]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        var v = PRESETS[Number(b.dataset.preset)][1];
        ["accent", "accent2", "text", "bg", "card", "blur"].forEach(function (k) { t[k] = v[k]; });
        if (!(FONTS[v.font] && !p)) t.font = v.font;
        ["effect", "rowStyle", "particles", "ring"].forEach(function (k) { setTry(k, v[k]); });
        drawPane();
        changed(true);
        toast(PRESETS[Number(b.dataset.preset)][0] + " applied");
      });
    });
    wireDD(el, function (key, v) {
      if (key === "effect") { setTry("effect", v); changed(false); return; }
      t[key] = v; if (key === "font" && v === "custom") t.fontFile = font.id; changed(key === "font");
    });
    var ff = $("#font-file", el);
    ff.addEventListener("change", function () { uploadMany(ff.files, "font"); ff.value = ""; });
    wireDrop(el, "drop-bg", "bg");
    wireDeletes(el);
    $$("[data-k]", el).forEach(function (f) {
      var ev = f.type === "checkbox" ? "change" : "input";
      f.addEventListener(ev, function () {
        var k = f.dataset.k;
        if (f.type === "checkbox") t[k] = f.checked;
        else if (f.type === "range") { t[k] = Number(f.value); var v = $("#" + k + "-v"); if (v) v.textContent = f.value; }
        else t[k] = f.value;
        changed(["lightning", "glow", "search", "hideTag", "enterText"].indexOf(k) !== -1);
      });
    });
    $$("[data-bg]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        t.background = b.dataset.bg;
        if (t.background === "upload" && bg) t.bgFile = bg.id;
        $$("[data-bg]", el).forEach(function (o) { o.classList.toggle("on", o === b); });
        changed(true);
      });
    });
    var tw = $("#tw");
    tw.addEventListener("input", function () {
      var lines = tw.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      if (lines.length > maxLines) toast("Up to " + maxLines + " lines" + (p ? "." : " (4 with Premium)."), true);
      t.typewriter = lines.slice(0, maxLines); changed(true);
    });
  }

  // ---------- Layout ----------


  function layoutPane(el) {
    var t = state.theme, u = state.user, p = prem();
    var badgeImg = media("badge")[0];
    function seg(key, options) {
      return '<div class="seg" role="radiogroup">' + options.map(function (o) { return '<button class="seg-b' + (t[key] === o[0] ? " on" : "") + '" data-seg="' + key + '" data-v="' + o[0] + '">' + o[1] + "</button>"; }).join("") + "</div>";
    }
    function range(key, label, min, max, unit) {
      return '<label class="ed-field">' + label + ' <small><b id="' + key + '-v">' + t[key] + "</b>" + unit + '</small><input type="range" min="' + min + '" max="' + max + '" data-r="' + key + '" value="' + t[key] + '"></label>';
    }
    function toggle(key, label, sub, locked) {
      return '<label class="ed-toggle' + (locked ? " locked" : "") + '"><span>' + label + (locked ? premTag() : "") + (sub ? "<small>" + sub + "</small>" : "") + '</span><span class="switch"><input type="checkbox" data-t="' + key + '"' + (t[key] ? " checked" : "") + (locked ? " disabled" : "") + "><i></i></span></label>";
    }
    var badgeToggles = "";
    if (u.is_admin) badgeToggles += toggle("badgeOwner", '<span class="pv-badge owner">♛ Owner</span>');
    badgeToggles += p ? toggle("badgePremium", '<span class="pv-badge premium">◆ Premium</span>') : toggle("badgePremium", '<span class="pv-badge premium">◆ Premium</span>', "", true);
    badgeToggles += toggle("showUid", '<span class="pv-badge uid">UID ' + u.id + "</span>", "Shows when someone hovers your name");
    el.innerHTML =
      card('<span id="set-avatar">Profile picture</span>',
        seg("avatarShape", [["circle", "Circle"], ["rounded", "Rounded"], ["square", "Square"], ["hidden", "Hidden"]]) +
        '<div class="ed-grid2" style="margin-top:14px">' + range("avatarSize", "Size", 60, 160, "%") + "<div></div></div>") +
      card("Name",
        seg("align", [["center", "Centred"], ["left", "Left"]]) +
        '<div class="ed-grid2" style="margin-top:14px">' + range("nameSize", "Size", 70, 160, "%") + "<div></div></div>") +
      card("Link rows",
        seg("rowStyle", [["glass", "Glass"], ["solid", "Solid"], ["outline", "Outline"], ["minimal", "Minimal"], ["neon", "Neon" + (p ? "" : " ◆")]]) +
        '<div class="ed-grid2" style="margin-top:14px">' + range("radius", "Corner roundness", 0, 28, "px") + "<div></div></div>") +
      card("Social icons", seg("socialStyle", [["accent", "Accent colour"], ["brand", "Brand colours"], ["mono", "Plain"]])) +
      card('<span id="set-badges">Badges</span>',
        '<div class="ed-toggles">' + badgeToggles + "</div>" +
        '<div class="ed-grid2" style="margin-top:14px"><label class="ed-field">Custom badge<input data-x="badge" maxlength="16" placeholder="e.g. creator" value="' + esc(t.badge) + '"></label>' +
        '<div class="ed-field">Badge icon ' + premTag() + (badgeImg ? '<div class="current mini"><img class="thumb contain" src="/m/' + badgeImg.id + '" alt=""><div><b>' + esc(badgeImg.name) + '</b></div><button class="icon-btn danger" data-del="' + badgeImg.id + '" title="Remove">' + I.trash + "</button></div>" : "") +
        (p ? '<label class="drop slim" id="drop-badge">' + I.image + "<b>" + (badgeImg ? "Replace icon" : "Upload an icon") + '</b><span>PNG, GIF or WebP, up to 1 MB</span><input type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden></label>' : '<p class="hint">Upload your own badge icon with Premium.</p>') + "</div></div>",
        "Turn any badge on or off.") +
      card("Show on page",
        '<div class="ed-toggles">' +
        toggle("showLink", "Your stripes.lol link", "Under your name") +
        toggle("showViews", "View counter", "At the bottom") +
        toggle("enter", "Click to enter screen", "Off: page shows straight away") +
        toggle("motion", "Animations", "Rows slide in, badges shine") +
        "</div>");

    var live = ["avatarShape", "align", "rowStyle", "socialStyle", "motion"];
    $$("[data-seg]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        setTry(b.dataset.seg, b.dataset.v);
        $$('[data-seg="' + b.dataset.seg + '"]', el).forEach(function (o) { o.classList.toggle("on", o === b); });
        changed(live.indexOf(b.dataset.seg) === -1);
      });
    });
    $$("[data-r]", el).forEach(function (f) {
      f.addEventListener("input", function () { t[f.dataset.r] = Number(f.value); $("#" + f.dataset.r + "-v").textContent = f.value; changed(false); });
    });
    $$("[data-t]", el).forEach(function (f) {
      f.addEventListener("change", function () { t[f.dataset.t] = f.checked; changed(live.indexOf(f.dataset.t) === -1); });
    });
    var bx = $('[data-x="badge"]', el);
    bx.addEventListener("input", function () { t.badge = bx.value; changed(true); });
    wireDrop(el, "drop-badge", "badge");
    wireDeletes(el);
  }

  // ---------- Effects (premium) ----------

  function effectsPane(el) {
    var t = state.theme, p = prem();
    function tiles(key, options) {
      return '<div class="fx-tiles">' + options.map(function (o) {
        var premOpt = TRY[key] && TRY[key].indexOf(o[0]) !== -1;
        return '<button type="button" class="fx-tile' + (t[key] === o[0] ? " on" : "") + '" data-fx="' + key + '" data-v="' + o[0] + '"><span class="fx-ico fx-' + key + "-" + o[0] + '"><i></i><i></i><i></i></span><b>' + o[1] + "</b>" + (premOpt && !p ? "<em>Try</em>" : "") + "</button>";
      }).join("") + "</div>";
    }
    el.innerHTML =
      (p ? "" : '<section class="ed-card fx-hero"><div>' + I.spark + "<h2>Make your page impossible to ignore</h2><p>Snow, stars, sparkle trail, glow ring and tilt are free. Ones marked <b>Try</b> are Premium: click to see them in your preview, keep them all for <b>$5 once</b>.</p></div>" +
        '<a class="ed-btn primary" href="#account" data-tab="account">' + I.gem + "Get Premium</a></section>") +
      card("Background effect", tiles("particles", [["none", "None"], ["snow", "Snow"], ["rain", "Rain"], ["stars", "Stars"], ["fireflies", "Fireflies"], ["matrix", "Matrix"], ["embers", "Embers"]]), "Moves behind your page, in your accent colour.") +
      card("Cursor trail", tiles("trail", [["none", "None"], ["sparkle", "Sparkle"], ["comet", "Comet"], ["bubbles", "Bubbles"], ["pixels", "Pixels"]]), "Follows the mouse on computers.") +
      card("Avatar ring", tiles("ring", [["none", "None"], ["glow", "Glow"], ["spin", "Spin"], ["pulse", "Pulse"]])) +
      card("Second colour", '<div class="ed-grid3"><button type="button" class="cp-btn" data-c="accent2" data-value="' + esc(t.accent2) + '"><i style="background:' + esc(t.accent2) + '"></i><span><b>Second colour</b><code>' + esc(t.accent2.toUpperCase()) + "</code></span></button></div>", "Used by the Gradient and Wave name effects and the Spin ring.") +
      card("More",
        '<div class="ed-toggles"><label class="ed-toggle"><span>3D tilt<small>Your page leans toward the mouse</small></span><span class="switch"><input type="checkbox" id="fx-tilt"' + (t.tilt ? " checked" : "") + "><i></i></span></label></div>" +
        '<label class="ed-field" style="margin-top:14px">Browser tab title<input id="fx-tab" maxlength="60" placeholder="' + esc((state.user.display_name || state.user.username) + " · stripes.lol/" + state.user.username) + '" value="' + esc(t.tabTitle) + '"></label>');

    $$("[data-fx]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        setTry(b.dataset.fx, b.dataset.v);
        $$('[data-fx="' + b.dataset.fx + '"]', el).forEach(function (o) { o.classList.toggle("on", o === b); });
        changed(false);
      });
    });
    $("#fx-tilt", el).addEventListener("change", function (e) { t.tilt = e.target.checked; changed(false); });
    $("#fx-tab", el).addEventListener("input", function (e) { t.tabTitle = e.target.value; changed(true); });
    $$(".cp-btn", el).forEach(function (b) {
      b.addEventListener("click", function () {
        openPicker(b, function (hex) {
          t[b.dataset.c] = hex; b.dataset.value = hex;
          b.querySelector("i").style.background = hex;
          b.querySelector("code").textContent = hex.toUpperCase();
          changed(false);
        });
      });
    });
  }

  // ---------- Code (Premium custom HTML/CSS) ----------

  var CODE_EXAMPLE = {
    html: '<div class="hello">\n  <h2>Welcome to my corner</h2>\n  <p>Mods, edits and whatever I am working on.</p>\n  <a href="https://github.com/">My GitHub</a>\n</div>',
    css: ".hello {\n  padding: 18px;\n  border-radius: 16px;\n  background: linear-gradient(135deg, var(--accent), #111);\n  text-align: center;\n}\n.hello h2 { margin: 0 0 6px; }\n.hello a { color: #fff; font-weight: 700; }",
  };
  function codePane(el) {
    var p = prem();
    if (!p) {
      el.innerHTML =
        '<section class="ed-card fx-hero"><div>' + I.code + "<h2>Design your page with your own HTML & CSS</h2><p>Premium lets you add your own sections, restyle every part of your page, or replace it completely. Every save is checked for safety.</p></div>" +
        '<a class="ed-btn primary" href="#account" data-tab="account">' + I.gem + "Get Premium</a></section>" +
        card("What it looks like", '<div class="code-demo"><pre>&lt;div class="hello"&gt;\n  &lt;h2&gt;Welcome to my corner&lt;/h2&gt;\n&lt;/div&gt;</pre><pre>.hello {\n  background: linear-gradient(…);\n  border-radius: 16px;\n}</pre><div class="locked-over">' + I.lock + "<span>Custom code is a Premium feature</span></div></div>");
      return;
    }
    var saved = state.custom || { html: "", css: "", mode: "block" };
    var d = state._code || (state._code = { html: saved.html || "", css: saved.css || "", mode: saved.mode || "block" });
    var art = media("art");
    el.innerHTML =
      card("Your HTML & CSS",
        '<div class="seg" role="radiogroup">' + [["block", "Add a section under my bio"], ["replace", "Replace my whole page"]].map(function (m) { return '<button class="seg-b' + (d.mode === m[0] ? " on" : "") + '" data-mode="' + m[0] + '">' + m[1] + "</button>"; }).join("") + "</div>" +
        '<label class="ed-field code-field">HTML <small id="html-n">' + d.html.length + ' / 30,000</small><textarea id="code-html" spellcheck="false" rows="10" placeholder="&lt;div class=&quot;hello&quot;&gt;Hi!&lt;/div&gt;">' + esc(d.html) + "</textarea></label>" +
        '<label class="ed-field code-field">CSS <small id="css-n">' + d.css.length + ' / 30,000</small><textarea id="code-css" spellcheck="false" rows="10" placeholder=".hello { color: var(--accent); }">' + esc(d.css) + "</textarea></label>" +
        '<div class="row-btns"><button class="ed-btn primary" id="code-save">' + I.check + "Check & save</button>" +
        (d.html || d.css ? "" : '<button class="ed-btn" id="code-example">Insert an example</button>') +
        '<button class="ed-btn ghost" id="code-clear">Remove custom code</button></div>' +
        '<div id="code-result" class="code-res" aria-live="polite"></div>',
        saved.at ? "Live on your page" : "Not on your page yet") +
      card("Pictures for your code",
        (art.length ? '<div class="art-grid">' + art.map(function (f) {
          var vid = f.type.indexOf("video/") === 0;
          return '<div class="art">' + (vid ? '<video src="/m/' + f.id + '" muted loop autoplay playsinline preload="metadata"></video>' : '<img src="/m/' + f.id + '" alt="" loading="lazy">') +
            '<code>/m/' + f.id + '</code><div class="art-btns"><button class="icon-btn" data-copy-art="' + f.id + '" data-vid="' + (vid ? 1 : 0) + '" title="Copy as HTML">' + I.copy + '</button><button class="icon-btn danger" data-del="' + f.id + '" title="Delete">' + I.trash + "</button></div></div>";
        }).join("") + "</div>" : "") +
        dropZone("drop-art", "Upload pictures or clips", "PNG, JPG, GIF, WebP, MP4 or WebM · up to 25 MB each · " + art.length + " of 40", I.image, "image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm", true),
        "Only your own uploads can be shown. Outside images aren't allowed, so nobody can log your visitors' IPs.") +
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
      card("Handy classes", '<p class="hint">Style the page itself with these: <code>.hero</code> (top), <code>.avatar</code>, <code>.hero-title</code> (name), <code>.hub-bio</code>, <code>.hub-socials</code>, <code>#menu-links .row</code> (links), <code>.custom-zone</code> (your section). Colours: <code>var(--accent)</code>, <code>var(--text)</code>, <code>var(--accent2)</code>. Use classes, not ids.</p>');

    var h = $("#code-html", el), c = $("#code-css", el), res = $("#code-result", el);
    function count() { $("#html-n").textContent = h.value.length.toLocaleString() + " / 30,000"; $("#css-n").textContent = c.value.length.toLocaleString() + " / 30,000"; }
    h.addEventListener("input", function () { d.html = h.value; count(); });
    c.addEventListener("input", function () { d.css = c.value; count(); });
    [h, c].forEach(function (ta) {
      ta.addEventListener("keydown", function (e) {
        if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); var s = ta.selectionStart; ta.setRangeText("  ", s, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); }
        if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); saveCode(); }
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
    $("#code-clear", el).addEventListener("click", function () { if (confirm("Remove your custom code from your page?")) saveCode(true); });
    wireDrop(el, "drop-art", "art");
    wireDeletes(el);
    $$("[data-copy-art]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        var src = "/m/" + b.dataset.copyArt;
        var tag = b.dataset.vid === "1" ? '<video src="' + src + '" autoplay loop muted playsinline></video>' : '<img src="' + src + '" alt="">';
        if (navigator.clipboard) navigator.clipboard.writeText(tag);
        toast("Copied: " + tag);
      });
    });
  }

  // ---------- Links ----------

  function linksPane(el) {
    var lim = state.limits.links;
    var shown = state._allBrands ? BRANDS : BRANDS.slice(0, 16);
    el.innerHTML =
      card("Add a link",
        '<div class="brand-grid">' + shown.map(function (b) { return '<button class="brand" data-add="' + b[0] + '" title="' + esc(b[1]) + '">' + brandIcon(b[0]) + "<span>" + esc(b[1]) + "</span></button>"; }).join("") +
        (state._allBrands ? "" : '<button class="brand more" id="more-brands">' + I.plus + "<span>More</span></button>") + "</div>" +
        '<div class="add-rows"><button class="ed-btn" data-add="link">' + I.globe + "Link row</button><button class=\"ed-btn\" data-add=\"download\">" + I.dl + "Download row</button></div>",
        "Icons show as round buttons under your name. Rows are the big buttons. " + state.links.length + " of " + lim + " used.") +
      '<section class="ed-card"><header><h2>Your links</h2><p>Drag to reorder.</p></header><ol class="link-list" id="link-list">' +
      (state.links.length ? state.links.map(function (l, i) {
        var row = l.icon === "link" || l.icon === "download";
        return '<li class="link-item" draggable="true" data-i="' + i + '">' +
          '<span class="grip" title="Drag to reorder">' + I.grip + '</span><span class="link-ico">' + brandIcon(l.icon) + "</span>" +
          '<div class="link-fields">' +
          '<input data-f="url" data-i="' + i + '" placeholder="' + (l.icon === "email" ? "you@example.com" : "https://…") + '" value="' + esc(l.url) + '" aria-label="Link">' +
          (row ? '<div class="ed-grid2"><input data-f="label" data-i="' + i + '" placeholder="Title" maxlength="60" value="' + esc(l.label) + '" aria-label="Title"><input data-f="desc" data-i="' + i + '" placeholder="Description (optional)" maxlength="100" value="' + esc(l.desc || "") + '" aria-label="Description"></div>' : "") +
          "</div>" +
          '<button class="icon-btn danger" data-rm="' + i + '" title="Remove">' + I.trash + "</button></li>";
      }).join("") : '<li class="empty">No links yet. Tap an icon above to add one.</li>') + "</ol></section>";

    var more = $("#more-brands", el);
    if (more) more.addEventListener("click", function () { state._allBrands = true; linksPane(el); });
    $$("[data-add]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        if (state.links.length >= lim) { toast("You can have " + lim + " links" + (prem() ? "." : " (20 with Premium)."), true); return; }
        var k = b.dataset.add;
        state.links.push({ icon: k, label: BRAND[k] ? BRAND[k].label : k === "download" ? "Download" : "", desc: "", url: "" });
        linksPane(el);
        var inputs = $$('#link-list [data-f="url"]', el);
        if (inputs.length) { inputs[inputs.length - 1].focus(); inputs[inputs.length - 1].closest(".link-item").classList.add("new"); }
      });
    });
    $$("[data-f]", el).forEach(function (f) {
      f.addEventListener("input", function () { state.links[Number(f.dataset.i)][f.dataset.f] = f.value; changed(true); });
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
      // Inputs inside a draggable row should still select text normally.
      $$("input", li).forEach(function (inp) {
        inp.addEventListener("focus", function () { li.draggable = false; });
        inp.addEventListener("blur", function () { li.draggable = true; });
      });
    });
  }

  // ---------- Media ----------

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

  function mediaPane(el) {
    var u = state.user, t = state.theme, p = prem();
    var bg = media("bg")[0], cursor = media("cursor")[0], songs = media("music"), av = media("avatar")[0];
    var maxSongs = p ? 10 : 3;
    function current(thumb, name, id) {
      return '<div class="current">' + thumb + '<div><b>' + esc(name) + '</b></div><button class="icon-btn danger" data-del="' + esc(id) + '" title="Remove">' + I.trash + "</button></div>";
    }
    el.innerHTML =
      card("Picture",
        (av ? current('<img class="thumb round" src="/m/' + av.id + '" alt="">', av.name, av.id) : u.avatar ? '<div class="current"><img class="thumb round" src="' + esc(avatarSrc(u.avatar)) + '" alt=""><div><b>Site picture</b></div></div>' : "") +
        dropZone("drop-avatar", av || u.avatar ? "Replace picture" : "Upload a picture", "PNG, JPG, GIF or WebP", I.image, "image/png,image/jpeg,image/gif,image/webp", false)) +
      card("Background",
        (bg ? current(bg.type.indexOf("video/") === 0 ? '<video class="thumb" src="/m/' + bg.id + '" muted autoplay loop playsinline></video>' : '<img class="thumb" src="/m/' + bg.id + '" alt="">', bg.name + " · " + size(bg.size), bg.id) : "") +
        dropZone("drop-bg", bg ? "Replace background" : "Upload a background", "Image or video (MP4, WebM, MOV), any size that fits your storage", I.image, "image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm,video/quicktime,.mov,.m4v", false)) +
      card("Songs",
        (songs.length ? '<ul class="songs">' + songs.map(function (s) { return '<li><span class="note">' + I.music + "</span><div><b>" + esc(s.name.replace(/\.[a-z0-9]{2,4}$/i, "")) + "</b><small>" + size(s.size) + '</small></div><button class="icon-btn danger" data-del="' + s.id + '" title="Remove">' + I.trash + "</button></li>"; }).join("") + "</ul>" : "") +
        (t.music && t.music.length ? '<p class="hint">Plus ' + t.music.length + " songs from your site playlist.</p>" : "") +
        dropZone("drop-music", songs.length >= maxSongs ? "Song limit reached" : "Add songs", "MP3, M4A, OGG or WAV · " + songs.length + " of " + maxSongs + (p ? "" : " (10 with Premium)"), I.music, "audio/*", true),
        "Plays after visitors click to enter." + (songs.length > 1 ? " Shuffled every visit." : "")) +
      card("Cursor",
        (cursor ? current('<img class="thumb contain" src="/m/' + cursor.id + '" alt="">', cursor.name, cursor.id) : "") +
        dropZone("drop-cursor", cursor ? "Replace cursor" : "Upload a cursor", "Small PNG, GIF or WebP, up to 512 KB", I.cursor, "image/png,image/gif,image/webp", false));
    wireDrop(el, "drop-avatar", "avatar");
    wireDrop(el, "drop-bg", "bg");
    wireDrop(el, "drop-music", "music");
    wireDrop(el, "drop-cursor", "cursor");
    wireDeletes(el);
  }

  function wireDeletes(el) {
    $$("[data-del]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        b.disabled = true;
        api("DELETE", "/api/files/" + b.dataset.del).then(function () { toast("Removed"); return refresh(); }).catch(function (e) { b.disabled = false; toast(e.message, true); });
      });
    });
  }

  // ---------- Files ----------

  function filesPane(el) {
    var lim = state.limits, files = state.files.filter(function (f) { return f.kind === "file"; });
    var pct = Math.min(100, (state.used / lim.total) * 100);
    el.innerHTML =
      card("Storage",
        '<div class="meter"><i style="width:' + pct.toFixed(2) + '%"></i></div><p class="meter-note"><b>' + size(state.used) + "</b> of 1 GB used · " + size(Math.max(0, lim.total - state.used)) + " free · no limit per file</p>" +
        dropZone("drop-files", "Drop files here", "or click to choose · each one gets its own share link", I.upload, "", true)) +
      '<section class="ed-card"><header><h2>Your files</h2><p>' + files.length + " file" + (files.length === 1 ? "" : "s") + "</p></header>" +
      (files.length ? '<ul class="file-list">' + files.map(function (f) {
        return '<li data-id="' + f.id + '"><span class="fi">' + I.file + '</span><div class="fmeta"><b title="' + esc(f.name) + '">' + esc(f.name) + "</b><small>" + size(f.size) + " · " + num(f.downloads) + " downloads</small></div>" +
          '<label class="mini-toggle" title="Show on my page"><span class="switch"><input type="checkbox" data-pub' + (f.public ? " checked" : "") + "><i></i></span><span>On page</span></label>" +
          '<button class="icon-btn" data-copy title="Copy share link">' + I.copy + '</button><button class="icon-btn danger" data-del="' + f.id + '" title="Delete">' + I.trash + "</button></li>";
      }).join("") + "</ul>" : '<p class="empty">Nothing here yet.</p>') + "</section>";
    wireDrop(el, "drop-files", "file");
    $$("[data-copy]", el).forEach(function (b) {
      b.addEventListener("click", function () { navigator.clipboard.writeText(location.origin + "/f/" + b.closest("li").dataset.id); toast("Share link copied"); });
    });
    $$("[data-pub]", el).forEach(function (c) {
      c.addEventListener("change", function () {
        api("POST", "/api/files/" + c.closest("li").dataset.id, { public: c.checked }).then(function () { toast(c.checked ? "Shown on your page" : "Hidden from your page"); reloadPreview(); }).catch(function (e) { toast(e.message, true); });
      });
    });
    $$("[data-del]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        var li = b.closest("li");
        if (li.classList.contains("confirm")) {
          b.disabled = true;
          api("DELETE", "/api/files/" + b.dataset.del).then(function () { toast("Deleted"); return refresh(); }).catch(function (e) { b.disabled = false; toast(e.message, true); });
        } else {
          li.classList.add("confirm");
          b.title = "Click again to delete";
          setTimeout(function () { li.classList.remove("confirm"); }, 2500);
        }
      });
    });
  }

  // ---------- Sub gate ----------

  function gatePane(el) {
    var s = state.theme.sub;
    el.innerHTML = card("Sub gate",
      '<label class="ed-toggle big"><span><b>Ask visitors to subscribe first</b><small>Your links stay hidden until they open your link.</small></span><span class="switch"><input type="checkbox" id="sub-on"' + (s.enabled ? " checked" : "") + "><i></i></span></label>" +
      '<div class="gate-fields' + (s.enabled ? "" : " off") + '">' +
      '<label class="ed-field">Link they must open<input id="sub-url" placeholder="https://youtube.com/@you?sub_confirmation=1" maxlength="300" value="' + esc(s.url) + '"></label>' +
      '<div class="ed-grid2"><label class="ed-field">Title<input id="sub-title" maxlength="40" value="' + esc(s.title) + '"></label><label class="ed-field">Button<input id="sub-button" maxlength="40" value="' + esc(s.button) + '"></label></div>' +
      '<label class="ed-field">Message<textarea id="sub-text" rows="2" maxlength="160">' + esc(s.text) + "</textarea></label>" +
      '<p class="hint">Tip: add <code>?sub_confirmation=1</code> to a YouTube channel link to open the subscribe popup.</p></div>');
    var map = { "sub-on": "enabled", "sub-url": "url", "sub-title": "title", "sub-button": "button", "sub-text": "text" };
    Object.keys(map).forEach(function (id) {
      var f = $("#" + id, el);
      f.addEventListener(f.type === "checkbox" ? "change" : "input", function () {
        s[map[id]] = f.type === "checkbox" ? f.checked : f.value;
        if (id === "sub-on") $(".gate-fields", el).classList.toggle("off", !f.checked);
        if (id === "sub-on" && f.checked && !s.url) toast("Add the link people must open, then it switches on.");
        changed(true);
      });
    });
  }

  // ---------- Account ----------

  function accountPane(el) {
    var p = prem();
    var perks = PREMIUM_PERKS;
    el.innerHTML =
      '<section class="ed-card premium-card' + (p ? " active" : "") + '"><div class="pc-head">' + I.gem + "<div><h2>" + (p ? "Premium is on" : "Premium") + "</h2><p>" + (p ? "Thanks for supporting stripes.lol." : "$5 once. No subscription.") + "</p></div></div>" +
      '<ul class="perks">' + perks.map(function (x) { return "<li>" + I.check + x + "</li>"; }).join("") + "</ul>" +
      (p ? "" : state.checkout ? '<button class="ed-btn primary block" id="buy">Get Premium · $5</button>' : '<button class="ed-btn block" disabled>Checkout opens soon</button>') + "</section>" +
      card("Password",
        '<div class="ed-grid2"><label class="ed-field">Current<input type="password" id="pw-old" autocomplete="current-password"></label><label class="ed-field">New<input type="password" id="pw-new" minlength="8" autocomplete="new-password" placeholder="8+ characters"></label></div>' +
        '<button class="ed-btn" id="pw-save">Change password</button>') +
      card("Session", '<div class="row-btns"><button class="ed-btn" id="logout">Log out</button><a class="ed-btn ghost" href="' + DISCORD + '" target="_blank" rel="noopener">Get help on Discord</a></div>') +
      card("Delete account",
        '<label class="ed-field">Type your password to confirm<input type="password" id="del-pw" autocomplete="current-password"></label><button class="ed-btn danger" id="del">Delete my page and files</button>',
        "This removes your page, files and views for good.");
    var buy = $("#buy", el);
    if (buy) buy.addEventListener("click", function () {
      buy.disabled = true;
      api("POST", "/api/premium/checkout", {}).then(function (r) { location.href = r.url; }).catch(function (e) { toast(e.message, true); buy.disabled = false; });
    });
    $("#pw-save", el).addEventListener("click", function () {
      api("POST", "/api/password", { old: $("#pw-old").value, new: $("#pw-new").value }).then(function () { toast("Password changed"); $("#pw-old").value = $("#pw-new").value = ""; }).catch(function (e) { toast(e.message, true); });
    });
    $("#logout", el).addEventListener("click", function () { api("POST", "/api/logout", {}).then(function () { location.href = "/"; }); });
    $("#del", el).addEventListener("click", function () {
      if (!confirm("Delete your page, files and views forever?")) return;
      api("POST", "/api/account/delete", { password: $("#del-pw").value }).then(function () { location.href = "/"; }).catch(function (e) { toast(e.message, true); });
    });
  }

  // ---------- start ----------

  var FREE_DEFAULT = { effect: "none", rowStyle: "glass", particles: "none", trail: "none", ring: "none" };
  api("GET", "/api/me").then(function (d) {
    state = d;
    // Without Premium, any premium value still in the theme is shown as a try, not saved.
    if (!prem()) Object.keys(TRY).forEach(function (k) { if (TRY[k].indexOf(state.theme[k]) !== -1) tried[k] = FREE_DEFAULT[k]; });
    render();
  }).catch(function (e) {
    root.innerHTML = '<p class="ed-error">' + esc(e.message) + ' <a href="/login">Log in again</a></p>';
  });
})();
