// Dashboard, laid out like guns.lol's: sidebar (search, Account › Overview/Settings, Customize,
// Links, Sub Blocker, File Host, Premium, help box, Share Your Profile, user card) and the
// section on the right. The server re-checks every value, so nothing here is trusted.
(function () {
  var root = document.getElementById("dash");
  if (!root) return;

  var DISCORD = "https://discord.gg/2JjQejAbnU";
  var FONTS = { Comfortaa: 0, Inter: 0, Quicksand: 1, Poppins: 1, Montserrat: 1, "Space Grotesk": 1, "JetBrains Mono": 1, Pacifico: 1, VT323: 1, "Press Start 2P": 1 };
  var EFFECTS = { none: ["None", 0], glow: ["Glow", 0], rainbow: ["Rainbow", 1], shimmer: ["Shimmer", 1], sparkle: ["Sparkle", 1] };
  // [key, label, brand colour]
  var BRANDS = [
    ["youtube", "YouTube", "#ff0000"], ["discord", "Discord", "#5865f2"], ["spotify", "Spotify", "#1ed760"], ["instagram", "Instagram", "#e4405f"],
    ["x", "X", "#ffffff"], ["tiktok", "TikTok", "#ffffff"], ["telegram", "Telegram", "#26a5e4"], ["soundcloud", "SoundCloud", "#ff5500"],
    ["paypal", "PayPal", "#2a7fff"], ["github", "GitHub", "#ffffff"], ["roblox", "Roblox", "#ffffff"], ["cashapp", "Cash App", "#00d632"],
    ["venmo", "Venmo", "#3d95ce"], ["playstation", "PlayStation", "#3c6fe0"], ["applemusic", "Apple Music", "#fa243c"], ["gitlab", "GitLab", "#fc6d26"],
    ["twitch", "Twitch", "#9146ff"], ["reddit", "Reddit", "#ff4500"], ["bluesky", "Bluesky", "#1185fe"], ["kick", "Kick", "#53fc18"],
    ["linkedin", "LinkedIn", "#0a66c2"], ["steam", "Steam", "#ffffff"], ["pinterest", "Pinterest", "#e60023"], ["kofi", "Ko-fi", "#ff5e5b"],
    ["facebook", "Facebook", "#1877f2"], ["threads", "Threads", "#ffffff"], ["patreon", "Patreon", "#ff424d"], ["signal", "Signal", "#3a76f0"],
    ["whatsapp", "WhatsApp", "#25d366"], ["snapchat", "Snapchat", "#fffc00"], ["meta", "Meta", "#0081fb"], ["bitcoin", "Bitcoin", "#f7931a"],
    ["ethereum", "Ethereum", "#a1a1ff"], ["litecoin", "Litecoin", "#a6a9aa"], ["email", "Email", "#ffffff"],
  ];
  var BRAND = {};
  BRANDS.forEach(function (b) { BRAND[b[0]] = { label: b[1], color: b[2] }; });

  function svg(d, fill) {
    return '<svg viewBox="0 0 24 24" ' + (fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"') + ">" + d + "</svg>";
  }
  var I = {
    account: svg('<circle cx="9" cy="8" r="4"/><path d="M2 21c1-4 3.5-6 7-6s6 2 7 6"/><path d="m17 11 2 2 4-4"/>'),
    brush: svg('<path d="m14 4 6 6-10 10H4v-6z"/>'),
    link: svg('<path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/>'),
    lock: svg('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
    file: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'),
    gem: svg('<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21 8 9l4-6 4 6-4 12"/>'),
    chev: svg('<path d="m6 9 6 6 6-6"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    help: svg('<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>'),
    ext: svg('<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'),
    share: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>'),
    pen: svg('<path d="m14 4 6 6-10 10H4v-6z"/>'),
    hash: svg('<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>'),
    eye: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    trophy: svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3a3 3 0 0 1-3 4M7 5H4a3 3 0 0 0 3 4"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
    upload: svg('<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/>'),
    music: svg('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
    trash: svg('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'),
    up: svg('<path d="m6 15 6-6 6 6"/>'),
    globe: svg('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>'),
    dl: svg('<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>'),
    mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
  };
  var LOGO = '<svg class="logo-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.4 20.8V8.4a4.6 4.6 0 0 1 9.2 0V10.2" fill="none" stroke="#7f1d1d" stroke-width="5.2" stroke-linecap="round"/><path d="M7.4 20.8V8.4a4.6 4.6 0 0 1 9.2 0V10.2" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M7.4 20.8V8.4a4.6 4.6 0 0 1 9.2 0V10.2" fill="none" stroke="#ef4444" stroke-width="4" stroke-dasharray="2.1 2.1" stroke-dashoffset="1"/></svg>';

  var NAV = [
    { id: "account", label: "Account", icon: I.account, sub: [["overview", "Overview"], ["settings", "Settings"]] },
    { id: "customize", label: "Customize", icon: I.brush },
    { id: "links", label: "Links", icon: I.link },
    { id: "sub", label: "Sub Blocker", icon: I.lock },
    { id: "files", label: "File Host", icon: I.file },
    { id: "premium", label: "Premium", icon: I.gem },
  ];
  var PANES = { overview: 1, settings: 1, customize: 1, links: 1, sub: 1, files: 1, premium: 1 };

  var state = null;
  var saved = null; // last saved copy of the editable settings, for Reset
  var pane = (location.hash || "#overview").slice(1);
  if (!PANES[pane]) pane = "overview";
  var dirty = false;
  var search = "";
  var editing = -1;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function size(n) { return n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(1) + " KB" : n < 1073741824 ? (n / 1048576).toFixed(1) + " MB" : (n / 1073741824).toFixed(2) + " GB"; }
  function num(n) { return Number(n || 0).toLocaleString("en-US"); }
  function toast(msg) {
    var t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  function api(method, path, body) {
    return fetch(path, { method: method, headers: body ? { "content-type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined, credentials: "same-origin" })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || "Request failed"); return d; }); });
  }
  function media(kind) { return state.files.filter(function (f) { return f.kind === kind; }); }
  function avatarSrc(a) { return !a ? "" : a.indexOf("/assets/") === 0 ? a : "/m/" + encodeURIComponent(a); }
  function prem() { return state.user.premium; }
  function lock() { return prem() ? "" : '<span class="lock-tag">PREMIUM</span>'; }
  function brandIcon(key, colored) {
    if (key === "email") return I.mail;
    if (key === "link") return I.globe;
    if (key === "download") return I.dl;
    var b = BRAND[key];
    return '<span class="brand-icon" style="--c:' + (colored && b ? b.color : "#fff") + ";--icon:url('https://cdn.jsdelivr.net/npm/simple-icons@13/icons/" + key + ".svg')\"></span>";
  }
  function avatarHtml(u, cls) {
    return u.avatar ? '<img class="' + cls + '" src="' + esc(avatarSrc(u.avatar)) + '" alt="">' : '<span class="' + cls + ' av-letter">' + esc((u.display_name || u.username).slice(0, 1).toUpperCase()) + "</span>";
  }

  // ---------- saving ----------

  function remember() { saved = JSON.stringify({ d: state.user.display_name, b: state.user.bio, a: state.user.avatar, t: state.theme, l: state.links }); }
  function restore() {
    var s = JSON.parse(saved);
    state.user.display_name = s.d; state.user.bio = s.b; state.user.avatar = s.a; state.theme = s.t; state.links = s.l;
  }
  function changed() { dirty = true; showSave(); }
  function showSave() {
    if (document.querySelector(".save-bar")) return;
    document.body.insertAdjacentHTML("beforeend", '<div class="save-bar"><span>Unsaved changes</span><button class="btn btn-sm" id="reset">Undo</button><button class="btn btn-primary btn-sm" id="save">Save</button></div>');
    document.getElementById("save").addEventListener("click", save);
    document.getElementById("reset").addEventListener("click", function () { restore(); dirty = false; hideSave(); editing = -1; render(); });
  }
  function hideSave() { var b = document.querySelector(".save-bar"); if (b) b.remove(); }
  function save() {
    var btn = document.getElementById("save");
    if (btn) btn.disabled = true;
    return api("POST", "/api/profile", { display_name: state.user.display_name, bio: state.user.bio, avatar: state.user.avatar, links: state.links, theme: state.theme })
      .then(function (res) {
        state.theme = res.theme; state.links = res.links; dirty = false; hideSave(); remember(); editing = -1;
        toast(res.locked && res.locked.length ? "Saved. Premium-only settings were skipped." : "Saved");
        render();
      })
      .catch(function (e) { toast(e.message); if (btn) btn.disabled = false; });
  }
  window.addEventListener("beforeunload", function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  function load() { return api("GET", "/api/me").then(function (d) { state = d; dirty = false; remember(); render(); }); }

  // Reload after an upload or delete, keeping unsaved edits to other settings.
  function refresh() {
    var keep = dirty ? JSON.stringify({ d: state.user.display_name, b: state.user.bio, t: state.theme, l: state.links }) : null;
    return api("GET", "/api/me").then(function (d) {
      var serverTheme = d.theme;
      state = d;
      var fresh = JSON.parse(JSON.stringify({ d: d.user.display_name, b: d.user.bio, a: d.user.avatar, t: serverTheme, l: d.links }));
      saved = JSON.stringify(fresh);
      if (keep) {
        var k = JSON.parse(keep);
        state.user.display_name = k.d; state.user.bio = k.b; state.links = k.l;
        // Upload-owned fields (background, songs, cursor) come from the server; the rest keep the edits.
        ["accent", "text", "bg", "card", "blur", "dim", "effect", "font", "enterText", "badge", "typewriter", "lightning", "glow", "search", "showUid", "sub"].forEach(function (f) { state.theme[f] = k.t[f]; });
      }
      render();
    });
  }

  // ---------- frame ----------

  function render() {
    var u = state.user;
    var navHtml = NAV.filter(function (n) {
      if (!search) return true;
      var hay = (n.label + " " + (n.sub || []).map(function (s) { return s[1]; }).join(" ")).toLowerCase();
      return hay.indexOf(search) !== -1;
    }).map(function (n) {
      var on = n.id === pane || (n.sub && n.sub.some(function (s) { return s[0] === pane; }));
      var html = '<a class="side-link' + (on ? " on" : "") + '" data-go="' + (n.sub ? n.sub[0][0] : n.id) + '">' + n.icon + "<span>" + n.label + "</span>" + (n.sub ? '<span class="chev">' + I.chev + "</span>" : "") + "</a>";
      if (n.sub && on) html += '<div class="side-sub">' + n.sub.map(function (s) { return '<a data-go="' + s[0] + '" class="' + (pane === s[0] ? "on" : "") + '">' + s[1] + "</a>"; }).join("") + "</div>";
      return html;
    }).join("");
    root.innerHTML =
      '<aside class="side">' +
      '<a class="logo" href="/">' + LOGO + "stripes.lol</a>" +
      '<label class="side-search">' + I.search + '<input id="nav-search" placeholder="Search…" value="' + esc(search) + '"><kbd>Ctrl K</kbd></label>' +
      '<nav class="side-nav">' + navHtml + "</nav>" +
      '<div class="side-help"><span>Need help?</span><a class="btn btn-help" href="' + DISCORD + '" target="_blank" rel="noopener">' + I.help + "Ask on Discord</a>" +
      '<span>Your page</span><a class="btn btn-primary" href="/' + esc(u.username) + '" target="_blank">' + I.ext + "Open my page</a></div>" +
      '<button class="btn btn-primary btn-block side-share" id="share">' + I.share + "Copy my link</button>" +
      '<div class="side-me">' + avatarHtml(u, "av") + "<div><b>" + esc(u.username) + "</b><span>UID " + num(u.id) + "</span></div></div>" +
      "</aside>" +
      '<section class="dash-main" id="pane"></section>';

    root.querySelectorAll("[data-go]").forEach(function (a) { a.addEventListener("click", function () { go(a.dataset.go); }); });
    var s = document.getElementById("nav-search");
    s.addEventListener("input", function () {
      search = s.value.trim().toLowerCase();
      var pos = s.selectionStart;
      render();
      var n = document.getElementById("nav-search");
      n.focus(); n.setSelectionRange(pos, pos);
    });
    document.getElementById("share").addEventListener("click", function () {
      var link = location.origin + "/" + u.username;
      if (navigator.clipboard) navigator.clipboard.writeText(link);
      toast("Copied " + link.replace(/^https?:\/\//, "") + " to your clipboard");
    });
    var p = document.getElementById("pane");
    ({ overview: overview, settings: settings, customize: customize, links: linksPane, sub: subPane, files: filesPane, premium: premiumPane })[pane](p);
  }

  function go(id) {
    if (dirty) {
      if (!confirm("You have unsaved changes. Leave without saving?")) return;
      restore(); dirty = false; hideSave();
    }
    pane = id; editing = -1;
    history.replaceState(null, "", "#" + id);
    render();
    window.scrollTo(0, 0);
  }

  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { var s = document.getElementById("nav-search"); if (s) { e.preventDefault(); s.focus(); } }
  });

  function watch(el) {
    el.querySelectorAll("[data-k]").forEach(function (f) {
      f.addEventListener(f.type === "checkbox" || f.tagName === "SELECT" ? "change" : "input", function () {
        var t = state.theme, k = f.dataset.k;
        if (f.type === "checkbox") t[k] = f.checked;
        else if (f.type === "range") { t[k] = Number(f.value); var v = document.getElementById(k + "-v"); if (v) v.textContent = f.value + (k === "blur" ? "px" : "%"); }
        else t[k] = f.value;
        if (f.type === "color" || (f.type === "text" && /^#[0-9a-f]{6}$/i.test(f.value))) el.querySelectorAll('[data-k="' + k + '"]').forEach(function (o) { if (o !== f) o.value = f.value; });
        changed();
      });
    });
    el.querySelectorAll("[data-u]").forEach(function (f) { f.addEventListener("input", function () { state.user[f.dataset.u] = f.value; changed(); }); });
  }
  function h(t, note) { return '<h2 class="dash-h">' + t + "</h2>" + (note ? '<p class="dash-note">' + note + "</p>" : ""); }

  // ---------- account overview ----------

  function overview(el) {
    var u = state.user, t = state.theme;
    var last14 = state.daily.reduce(function (a, d) { return a + d.n; }, 0);
    var pct = Math.max(1, Math.round(100 - ((u.id - 1) / Math.max(1, state.totalUsers)) * 100));
    var steps = [
      ["Avatar", !!u.avatar],
      ["Bio", !!(u.bio && u.bio.trim())],
      ["Links", state.links.length > 0],
      ["Background", t.background !== "none" || media("bg").length > 0],
      ["10 views", u.views >= 10],
    ];
    var done = steps.filter(function (s) { return s[1]; }).length;
    var full = done === steps.length;
    var pc = Math.round((done / steps.length) * 100);
    el.innerHTML = h("Overview") +
      '<div class="stats">' +
      stat("Username", esc(u.username), "Shown at stripes.lol/" + esc(u.username), I.pen) +
      stat("Leaderboard", "#" + num(state.rank), "Out of " + num(state.totalUsers) + " pages", I.trophy) +
      stat("UID", num(u.id), "Member #" + num(u.id), I.hash) +
      stat("Profile Views", num(u.views), "+" + num(last14) + " in the last 14 days", I.eye) +
      "</div>" +
      h("Your page") +
      '<div class="two"><div class="box"><h3>Page checklist</h3>' +
      '<div class="progress-row"><div class="progress"><i style="width:' + pc + '%"></i></div>' + pc + "% completed</div>" +
      '<div class="notice' + (full ? " done" : "") + '"><b><span class="dot">' + (full ? I.check : "") + "</span>" + (full ? "All done" : done + " of " + steps.length + " done") + "</b>" + (full ? "Your page has everything. Nice." : "Tick these off to make your page pop.") + "</div>" +
      '<div class="chips">' + steps.map(function (s) { return '<span class="chip' + (s[1] ? " done" : "") + '"><span class="dot">' + (s[1] ? I.check : "") + "</span>" + s[0] + "</span>"; }).join("") + "</div></div>" +
      '<div class="box"><h3 style="margin-bottom:12px">Quick actions</h3><div class="manage">' +
      '<button class="btn" data-go2="settings">' + I.pen + "Rename</button>" +
      '<button class="btn" data-go2="settings">' + I.lock + "Password</button>" +
      '<button class="btn" data-go2="customize">' + I.brush + "Customize</button>" +
      '<button class="btn" data-go2="settings">' + I.gear + "Settings</button></div></div></div>" +
      h("Views") +
      '<div class="box"><h3>Last <span class="accent">14 days</span></h3>' + chart() + "</div>";
    el.querySelectorAll("[data-go2]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.go2); }); });
  }
  function stat(label, value, sub, icon) { return '<div class="stat"><span>' + label + "</span>" + icon + "<b>" + value + "</b><small>" + sub + "</small></div>"; }

  function chart() {
    var days = [], map = {};
    state.daily.forEach(function (d) { map[d.day] = d.n; });
    for (var i = 13; i >= 0; i--) { var d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10); days.push({ d: d, n: map[d] || 0 }); }
    var W = 900, H = 230, L = 34, B = 26, T = 10;
    var max = Math.max(4, Math.max.apply(null, days.map(function (x) { return x.n; })));
    var step = (W - L - 10) / (days.length - 1);
    var pts = days.map(function (x, i) { return [L + i * step, T + (H - T - B) * (1 - x.n / max)]; });
    var line = "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L");
    var area = line + " L" + pts[pts.length - 1][0].toFixed(1) + " " + (H - B) + " L" + L + " " + (H - B) + " Z";
    var grid = [0, 0.5, 1].map(function (f) { var y = T + (H - T - B) * (1 - f); return '<line x1="' + L + '" x2="' + (W - 10) + '" y1="' + y + '" y2="' + y + '"/><text x="0" y="' + (y + 4) + '">' + Math.round(max * f) + "</text>"; }).join("");
    var labels = days.map(function (x, i) { return i % 2 ? "" : '<text x="' + (L + i * step - 14) + '" y="' + (H - 6) + '">' + x.d.slice(5).replace("-", "/") + "</text>"; }).join("");
    return '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none"><defs><linearGradient id="vf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef4444" stop-opacity=".45"/><stop offset="1" stop-color="#ef4444" stop-opacity="0"/></linearGradient></defs>' +
      grid + '<path d="' + area + '" fill="url(#vf)"/><path d="' + line + '" fill="none" stroke="#ef4444" stroke-width="2.5"/>' + labels + "</svg>";
  }

  // ---------- customize ----------

  var ACCEPT = { bg: "image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm", avatar: "image/png,image/jpeg,image/gif,image/webp", cursor: "image/png,image/gif,image/webp" };
  function ext(name) { var m = /\.([a-z0-9]{2,4})$/i.exec(name || ""); return m ? "." + m[1].toUpperCase() : ""; }
  function empty(text) { return '<span class="asset-empty">' + I.upload + "<span>" + text + "</span></span>"; }
  function assetCard(kind, label, inner, typeTag, removeId) {
    return '<div class="asset"><span>' + label + '</span><label class="asset-box" data-asset="' + kind + '">' + inner +
      (typeTag ? '<span class="asset-type">' + typeTag + "</span>" : "") +
      (removeId ? '<button class="asset-x" data-del="' + esc(removeId) + '" title="Remove">✕</button>' : "") +
      (ACCEPT[kind] ? '<input type="file" data-kind="' + kind + '" accept="' + ACCEPT[kind] + '" hidden>' : "") +
      "</label></div>";
  }

  function customize(el) {
    var t = state.theme, u = state.user, p = prem();
    var bg = media("bg")[0], cursor = media("cursor")[0], songs = media("music"), av = media("avatar")[0];
    var bgInner = bg ? (bg.type.indexOf("video/") === 0 ? '<video src="/m/' + bg.id + '" muted autoplay loop playsinline></video>' : '<img src="/m/' + bg.id + '" alt="">') : (t.background === "rain" ? '<video src="/assets/video/rain.mp4" muted autoplay loop playsinline></video>' : empty("Upload"));
    var avInner = u.avatar ? '<img src="' + esc(avatarSrc(u.avatar)) + '" alt="">' : empty("Upload");
    var curInner = cursor ? '<img class="asset-cursor" src="/m/' + cursor.id + '" alt="">' : empty("Upload");
    var audioInner = '<span class="asset-empty">' + I.music + "<span>" + (songs.length ? songs.length + (songs.length === 1 ? " song" : " songs") : t.music && t.music.length ? t.music.length + " site songs" : "Add songs") + "</span></span>";

    function color(key, label) {
      return "<label>" + label + '<span class="color-row"><input type="color" data-k="' + key + '" value="' + esc(t[key]) + '"><input type="text" data-k="' + key + '" value="' + esc(t[key]) + '" maxlength="7"></span></label>';
    }
    var fonts = Object.keys(FONTS).map(function (f) { return '<option value="' + esc(f) + '"' + (t.font === f ? " selected" : "") + (FONTS[f] && !p ? " disabled" : "") + ">" + esc(f) + (FONTS[f] && !p ? " (premium)" : "") + "</option>"; }).join("");
    var effects = Object.keys(EFFECTS).map(function (k) { return '<option value="' + k + '"' + (t.effect === k ? " selected" : "") + (EFFECTS[k][1] && !p ? " disabled" : "") + ">" + EFFECTS[k][0] + (EFFECTS[k][1] && !p ? " (premium)" : "") + "</option>"; }).join("");
    var bgOpts = (u.is_admin ? '<option value="rain"' + (t.background === "rain" ? " selected" : "") + ">Rainy night (your video)</option>" : "") +
      '<option value="none"' + (t.background === "none" ? " selected" : "") + ">Background colour</option>" +
      '<option value="upload"' + (t.background === "upload" ? " selected" : "") + (bg ? "" : " disabled") + ">My upload</option>";
    function sw(key, label) { return '<div class="toggle-row"><span>' + label + '</span><span class="switch"><input type="checkbox" data-k="' + key + '"' + (t[key] ? " checked" : "") + "><i></i></span></div>"; }
    var ownAvatar = u.avatar && u.avatar.indexOf("/assets/") !== 0;

    el.innerHTML = h("Media") +
      '<div class="box assets-box"><div class="assets">' +
      assetCard("bg", "Background", bgInner, bg ? ext(bg.name) : "", bg && bg.id) +
      assetCard("music", "Audio", audioInner) +
      assetCard("avatar", "Avatar", avInner, ownAvatar && av ? ext(av.name) : "", ownAvatar ? u.avatar : "") +
      assetCard("cursor", "Cursor", curInner, cursor ? ext(cursor.name) : "", cursor && cursor.id) +
      "</div></div>" +
      h("Look &amp; feel") +
      '<div class="box"><div class="grid4">' +
      '<label>Bio<input data-u="bio" maxlength="300" placeholder="Shown under your name" value="' + esc(u.bio) + '"></label>' +
      '<label>Display Name<input data-u="display_name" maxlength="32" value="' + esc(u.display_name) + '"></label>' +
      '<label>Card opacity <span class="muted" id="card-v">' + t.card + '%</span><input type="range" min="0" max="100" data-k="card" value="' + t.card + '"></label>' +
      '<label>Card blur <span class="muted" id="blur-v">' + t.blur + 'px</span><input type="range" min="0" max="' + (p ? 40 : 20) + '" data-k="blur" value="' + t.blur + '"></label>' +
      '<label>Background<select data-k="background">' + bgOpts + "</select></label>" +
      '<label>Dim <span class="muted" id="dim-v">' + t.dim + '%</span><input type="range" min="0" max="90" data-k="dim" value="' + t.dim + '"></label>' +
      '<label>Name effect<select data-k="effect">' + effects + "</select></label>" +
      '<label>Font<select data-k="font">' + fonts + "</select></label>" +
      "<label>Enter text" + lock() + '<input data-k="enterText" maxlength="40" value="' + esc(t.enterText) + '"' + (p ? "" : " disabled") + "></label>" +
      "<label>Badge" + lock() + '<input data-k="badge" maxlength="16" value="' + esc(t.badge) + '"' + (p ? "" : " disabled") + "></label>" +
      '<label style="grid-column:span 2">Typewriter lines' + lock() + '<textarea id="tw" rows="2" maxlength="260"' + (p ? "" : " disabled") + ">" + esc((t.typewriter || []).join("\n")) + "</textarea></label>" +
      "</div></div>" +
      h("Colours") +
      '<div class="box"><div class="grid4">' + color("accent", "Accent") + color("text", "Text") + color("bg", "Background") +
      '<div style="align-self:end">' + (p ? '<span class="premium-cta">Premium on</span>' : '<a class="premium-cta" data-go2="premium" href="#premium">Get Premium</a>') + "</div></div></div>" +
      h("Extras") +
      '<div class="box"><div class="grid4">' + sw("lightning", "Beat lightning") + sw("glow", "Cursor glow") + sw("search", "Search box") + sw("showUid", "Show UID") + "</div></div>";

    watch(el);
    var tw = document.getElementById("tw");
    tw.addEventListener("input", function () { t.typewriter = tw.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 4); changed(); });
    el.querySelectorAll("input[type=file][data-kind]").forEach(function (inp) {
      inp.addEventListener("change", function () { if (inp.files[0]) upload(inp.files[0], inp.dataset.kind).then(refresh); });
    });
    el.querySelector('[data-asset="music"]').addEventListener("click", function (e) { e.preventDefault(); audioManager(); });
    el.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        api("DELETE", "/api/files/" + b.dataset.del).then(function () { toast("Removed"); return refresh(); }).catch(function (er) { toast(er.message); });
      });
    });
    el.querySelectorAll("[data-go2]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); go(b.dataset.go2); }); });
  }

  function audioManager() {
    var songs = media("music");
    var max = prem() ? 10 : 1;
    var bg = document.createElement("div");
    bg.className = "modal-bg";
    bg.innerHTML = '<div class="modal"><div class="modal-head"><span>Songs</span><button aria-label="Close">✕</button></div>' +
      '<p class="muted small">Your songs play after visitors click to enter. ' + (prem() ? "With more than one, they shuffle." : "Free pages get one song; premium gets 10 that shuffle.") + "</p>" +
      '<p style="color:#fff;margin:14px 0 0">Audios (' + songs.length + "/" + max + ")</p>" +
      songs.map(function (s) { return '<div class="song"><span class="note">' + I.music + "</span><div><b>" + esc(s.name.replace(/\.[a-z0-9]{2,4}$/i, "")) + "</b><small>" + size(s.size) + '</small></div><button data-del="' + s.id + '" title="Delete">' + I.trash + "</button></div>"; }).join("") +
      (state.theme.music && state.theme.music.length ? '<p class="muted small" style="margin-top:10px">Plus ' + state.theme.music.length + " songs from the site playlist.</p>" : "") +
      '<label class="btn btn-block" style="margin-top:14px">' + I.music + (songs.length >= max && !prem() ? "Replace Audio" : "Add Audio") + '<input type="file" accept="audio/*" hidden' + (prem() ? " multiple" : "") + "></label></div>";
    document.body.appendChild(bg);
    function close() { bg.remove(); }
    bg.addEventListener("click", function (e) { if (e.target === bg) close(); });
    bg.querySelector(".modal-head button").addEventListener("click", close);
    bg.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () { api("DELETE", "/api/files/" + b.dataset.del).then(function () { close(); return refresh(); }).then(audioManager); });
    });
    bg.querySelector("input[type=file]").addEventListener("change", function (e) {
      var files = Array.prototype.slice.call(e.target.files), c = Promise.resolve();
      files.forEach(function (f) { c = c.then(function () { return upload(f, "music"); }); });
      c.then(function () { close(); return refresh(); }).then(audioManager);
    });
  }

  // ---------- links ----------

  function linksPane(el) {
    var lim = state.limits.links;
    el.innerHTML = '<div class="box"><h3 style="display:flex;align-items:center;gap:8px;margin:0">' + I.link + "Add a link</h3>" +
      '<p class="muted small" style="margin:4px 0 16px">Tap an icon to add it. ' + state.links.length + " / " + lim + " used.</p>" +
      '<div class="social-grid">' + BRANDS.map(function (b) { return '<button class="social-tile" data-add="' + b[0] + '" title="' + esc(b[1]) + '">' + brandIcon(b[0], true) + "</button>"; }).join("") + "</div>" +
      '<button class="custom-url" data-add="link">' + I.globe + "<span><b>Link row</b><span>Title, description and a link.</span></span></button> " +
      '<button class="custom-url" data-add="download">' + I.dl + "<span><b>Download row</b><span>Same, with a download icon.</span></span></button>" +
      "</div>" +
      '<div class="link-cards">' + state.links.map(function (l, i) {
        var kind = l.icon === "link" ? "Link row" : l.icon === "download" ? "Download row" : (BRAND[l.icon] ? BRAND[l.icon].label : "Link");
        var body = editing === i
          ? '<div class="link-edit"><input data-f="url" data-i="' + i + '" placeholder="https://… or /page" value="' + esc(l.url) + '">' +
            '<input data-f="label" data-i="' + i + '" placeholder="Title" maxlength="60" value="' + esc(l.label) + '">' +
            (l.icon === "link" || l.icon === "download" ? '<input data-f="desc" data-i="' + i + '" placeholder="Description" maxlength="100" value="' + esc(l.desc || "") + '">' : "") + "</div>"
          : '<div class="link-card-body">' + brandIcon(l.icon, true) + "<span>" + esc(l.url ? l.url.replace(/^https?:\/\//, "") : "No link yet, click the pencil") + "</span></div>";
        return '<div class="link-card"><div class="link-card-top"><b>' + esc(kind) + (l.label && (l.icon === "link" || l.icon === "download") ? " · " + esc(l.label) : "") + "</b>" +
          '<button data-up="' + i + '" title="Move up">' + I.up + '</button><button data-edit="' + i + '" title="Edit">' + I.pen + '</button><button class="del" data-rm="' + i + '" title="Delete">' + I.trash + "</button></div>" + body + "</div>";
      }).join("") + "</div>";

    el.querySelectorAll("[data-add]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (state.links.length >= lim) { toast("You can have " + lim + " links" + (prem() ? "." : " (20 with premium).")); return; }
        var k = b.dataset.add;
        state.links.push({ icon: k, label: BRAND[k] ? BRAND[k].label : "", desc: "", url: "" });
        editing = state.links.length - 1;
        changed(); linksPane(el);
        var f = el.querySelector('[data-f="url"]'); if (f) f.focus();
      });
    });
    el.querySelectorAll("[data-f]").forEach(function (f) { f.addEventListener("input", function () { state.links[Number(f.dataset.i)][f.dataset.f] = f.value; changed(); }); });
    el.querySelectorAll("[data-edit]").forEach(function (b) { b.addEventListener("click", function () { var i = Number(b.dataset.edit); editing = editing === i ? -1 : i; linksPane(el); }); });
    el.querySelectorAll("[data-rm]").forEach(function (b) { b.addEventListener("click", function () { state.links.splice(Number(b.dataset.rm), 1); editing = -1; changed(); linksPane(el); }); });
    el.querySelectorAll("[data-up]").forEach(function (b) {
      b.addEventListener("click", function () { var i = Number(b.dataset.up); if (!i) return; var x = state.links[i]; state.links[i] = state.links[i - 1]; state.links[i - 1] = x; editing = -1; changed(); linksPane(el); });
    });
  }

  // ---------- sub blocker ----------

  function subPane(el) {
    var s = state.theme.sub;
    el.innerHTML = h("Sub Blocker", "Visitors have to open your subscribe link before they can see your links, just like on stripes.lol.") +
      '<div class="box"><div class="grid2">' +
      '<div class="toggle-row"><span>Turn on the sub blocker</span><span class="switch"><input type="checkbox" id="sub-on"' + (s.enabled ? " checked" : "") + "><i></i></span></div><div></div>" +
      '<label style="grid-column:1/-1">Link people must open<input id="sub-url" placeholder="https://youtube.com/@you?sub_confirmation=1" maxlength="300" value="' + esc(s.url) + '"></label>' +
      '<label>Title<input id="sub-title" maxlength="40" value="' + esc(s.title) + '"></label><label>Button Text<input id="sub-button" maxlength="40" value="' + esc(s.button) + '"></label>' +
      '<label style="grid-column:1/-1">Message<textarea id="sub-text" maxlength="160">' + esc(s.text) + "</textarea></label>" +
      '<p class="muted small" style="grid-column:1/-1;margin:0">Tip: add <code>?sub_confirmation=1</code> to a YouTube channel link so it opens the subscribe popup.</p></div></div>';
    var map = { "sub-on": "enabled", "sub-url": "url", "sub-title": "title", "sub-button": "button", "sub-text": "text" };
    Object.keys(map).forEach(function (id) {
      var f = document.getElementById(id);
      f.addEventListener(f.type === "checkbox" ? "change" : "input", function () { s[map[id]] = f.type === "checkbox" ? f.checked : f.value; changed(); });
    });
  }

  // ---------- file host ----------

  function filesPane(el) {
    var lim = state.limits, files = state.files.filter(function (f) { return f.kind === "file"; });
    var pct = Math.min(100, (state.used / lim.total) * 100);
    el.innerHTML = h("File Host", "Upload files and share a link. Files shown on your page appear as download rows.") +
      '<div class="box"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;color:#fff;margin-bottom:8px"><span>Storage</span><span class="muted small">' + size(state.used) + " of " + size(lim.total) + " · up to " + size(lim.perFile) + " per file</span></div>" +
      '<div class="usage"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
      '<label class="drop" id="drop"><b style="color:#fff">Drop files here or click to upload</b><span class="small">Each file gets its own share link.</span><input type="file" id="file-in" multiple hidden></label></div>' +
      h("Your Files") + '<div class="box"><div class="file-list">' +
      (files.length ? files.map(function (f) {
        return '<div class="file-item" data-id="' + f.id + '"><div><b>' + esc(f.name) + '</b><div class="muted small">' + size(f.size) + " · " + num(f.downloads) + " downloads · " + (f.public ? "on your page" : "link only") + "</div></div>" +
          '<div class="file-actions"><button class="btn btn-sm" data-act="copy">Copy Link</button><button class="btn btn-sm" data-act="toggle">' + (f.public ? "Hide From Page" : "Show On Page") + '</button><button class="btn btn-sm btn-danger" data-act="del">Delete</button></div></div>';
      }).join("") : '<p class="muted small" style="margin:0">No files yet.</p>') + "</div></div>";
    var input = document.getElementById("file-in"), drop = document.getElementById("drop");
    function many(list) { var c = Promise.resolve(); Array.prototype.slice.call(list).forEach(function (f) { c = c.then(function () { return upload(f, "file"); }); }); c.then(refresh); }
    input.addEventListener("change", function () { many(input.files); });
    ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
    ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
    drop.addEventListener("drop", function (e) { many(e.dataTransfer.files); });
    el.querySelectorAll("[data-act]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.closest(".file-item").dataset.id, f = files.filter(function (x) { return x.id === id; })[0];
        if (b.dataset.act === "copy") { navigator.clipboard.writeText(location.origin + "/f/" + id); toast("Link copied"); }
        if (b.dataset.act === "toggle") api("POST", "/api/files/" + id, { public: !f.public }).then(refresh);
        if (b.dataset.act === "del" && confirm("Delete " + f.name + "? This can't be undone.")) api("DELETE", "/api/files/" + id).then(refresh).catch(function (e) { toast(e.message); });
      });
    });
  }

  function upload(file, kind) {
    toast("Uploading " + file.name + "…");
    return fetch("/api/upload?kind=" + kind, {
      method: "POST",
      headers: { "content-type": file.type || "application/octet-stream", "x-filename": encodeURIComponent(file.name) },
      body: file,
      credentials: "same-origin",
    }).then(function (r) { return r.json(); })
      .then(function (res) { toast(res.error ? res.error : "Uploaded " + file.name); return res; })
      .catch(function () { toast("Upload failed."); });
  }

  // ---------- premium ----------

  function premiumPane(el) {
    var perks = ["Premium badge", "Up to 10 songs on shuffle", "8 extra fonts", "Typewriter lines", "Rainbow, shimmer & sparkle names", "Your own enter text", "Custom badge text", "Stronger blur", "20 links", "5 GB of storage", "Background video library"];
    el.innerHTML = '<div class="narrow-pane">' + h("Premium") +
      '<div class="plan hot" style="width:auto"><span class="tag">One-time</span><h3>' + I.gem + 'Premium</h3><p class="price">$3.99 <small>once</small></p><p class="once">No subscription, ever.</p>' +
      '<ul class="perks">' + perks.map(function (x) { return "<li>" + I.check + x + "</li>"; }).join("") + "</ul>" +
      (prem() ? '<p class="pill-ok">Premium is on. Thanks for the support!</p>' : state.checkout ? '<button class="btn btn-primary btn-block" id="buy">Get Premium</button>' : '<button class="btn btn-primary btn-block" disabled>Checkout opens soon</button><p class="muted small">Payments aren\'t switched on yet.</p>') + "</div></div>";
    var buy = document.getElementById("buy");
    if (buy) buy.addEventListener("click", function () {
      buy.disabled = true;
      api("POST", "/api/premium/checkout", {}).then(function (r) { location.href = r.url; }).catch(function (e) { toast(e.message); buy.disabled = false; });
    });
  }

  // ---------- account settings ----------

  function settings(el) {
    var u = state.user;
    el.innerHTML = '<div class="narrow-pane"><h2 class="dash-h">Settings</h2>' +
      h("Profile") + '<div class="box" style="display:grid;gap:12px">' +
      '<label>Username<input value="' + esc(u.username) + '" disabled></label>' +
      '<label>Display Name<input data-u="display_name" maxlength="32" value="' + esc(u.display_name) + '"></label></div>' +
      h("Change Password") + '<div class="box" style="display:grid;gap:12px">' +
      '<label>Current Password<input type="password" id="pw-old" autocomplete="current-password"></label>' +
      '<label>New Password<input type="password" id="pw-new" minlength="8" autocomplete="new-password"></label>' +
      '<button class="btn btn-block" id="pw-save">Change Password</button></div>' +
      h("Sessions") + '<div class="box"><button class="btn btn-block" id="logout">Log Out</button></div>' +
      h("Delete Account") + '<div class="box" style="display:grid;gap:12px"><p class="muted small" style="margin:0">Removes your page, files and views for good.</p>' +
      '<label>Password<input type="password" id="del-pw" autocomplete="current-password"></label><button class="btn btn-block btn-danger" id="del">Delete My Account</button></div></div>';
    watch(el);
    document.getElementById("pw-save").addEventListener("click", function () {
      api("POST", "/api/password", { old: document.getElementById("pw-old").value, new: document.getElementById("pw-new").value }).then(function () { toast("Password changed"); }).catch(function (e) { toast(e.message); });
    });
    document.getElementById("logout").addEventListener("click", function () { dirty = false; api("POST", "/api/logout", {}).then(function () { location.href = "/"; }); });
    document.getElementById("del").addEventListener("click", function () {
      if (!confirm("Delete your account, page and files forever?")) return;
      api("POST", "/api/account/delete", { password: document.getElementById("del-pw").value }).then(function () { dirty = false; location.href = "/"; }).catch(function (e) { toast(e.message); });
    });
  }

  load().catch(function (e) { root.innerHTML = '<p class="form-error" style="padding:40px">' + esc(e.message) + "</p>"; });
})();
