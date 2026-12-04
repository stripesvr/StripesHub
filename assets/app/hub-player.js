// A person's page: click to enter, their songs shuffled, amber lightning on the beat,
// their own sub blocker, typewriter, copy UID, and the view counter.
// Same behaviour as the stripes.lol hub (assets/js/player.js), driven by the page's settings.
(function () {
  "use strict";

  var data = {};
  try { data = JSON.parse(document.getElementById("pdata").textContent); } catch (e) {}
  var songs = Array.isArray(data.songs) ? data.songs : [];
  var RGB = data.rgb || "242, 166, 90";
  // The page's starting volume (0-100), or the visitor's own pick from the slider last time.
  var level = typeof data.volume === "number" ? data.volume : 50;
  try { var saved = localStorage.getItem("stripes_vol_" + data.user); if (saved !== null && saved !== "") level = Number(saved); } catch (e) {}
  function vol() { var v = Math.max(0, Math.min(100, level)) / 100; return v * v; } // feels even across the slider

  var audio = document.getElementById("bg-audio");
  var canvas = document.getElementById("lightning-canvas");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var toggle = document.querySelector(".music-toggle");

  // ---------- songs ----------
  var order = [];
  var pos = 0;
  var playing = false;

  function shuffled(avoid) {
    var list = songs.map(function (_, i) { return i; });
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = list[i]; list[i] = list[j]; list[j] = t;
    }
    if (list.length > 1 && list[0] === avoid) list.push(list.shift());
    return list;
  }

  function current() { return songs[order[pos]]; }
  var badSongs = 0; // songs in a row that would not play

  function updateToggle() {
    if (!toggle) return;
    toggle.setAttribute("aria-pressed", playing ? "true" : "false");
    toggle.querySelector(".music-label").textContent = playing && current() ? current().title : "Music off";
  }

  function play() {
    if (!songs.length || !audio) return;
    badSongs = 0;
    if (!order.length) { order = shuffled(); pos = 0; audio.src = current().src; }
    audio.volume = vol();
    ensureGraph();
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    audio.play().catch(function () {});
  }

  if (audio) {
    audio.addEventListener("play", function () { playing = true; updateToggle(); startLoop(); });
    audio.addEventListener("pause", function () { playing = false; updateToggle(); });
    audio.addEventListener("ended", function () {
      var done = order[pos];
      pos += 1;
      if (pos >= order.length) { order = shuffled(done); pos = 0; }
      audio.src = current().src;
      audio.play().catch(function () {});
    });
    audio.addEventListener("playing", function () { badSongs = 0; });
    audio.addEventListener("error", function () {
      badSongs += 1;
      if (!order.length) return;
      if (badSongs >= songs.length) { playing = false; updateToggle(); return; } // every song failed: stop trying
      pos += 1;
      if (pos >= order.length) { order = shuffled(); pos = 0; }
      audio.src = current().src;
      audio.play().catch(function () {});
    });
  }
  if (toggle) toggle.addEventListener("click", function () { if (playing) audio.pause(); else play(); });
  var slider = document.querySelector(".dock .vol input");
  if (slider) {
    slider.value = level;
    slider.addEventListener("input", function () {
      level = Number(slider.value);
      if (audio) audio.volume = vol();
      if (bgVid && !bgVid.muted) bgVid.volume = vol();
      try { localStorage.setItem("stripes_vol_" + data.user, String(level)); } catch (e) {}
    });
  }

  // ---------- beat lightning (same as the hub) ----------
  var audioCtx = null, analyser = null, freq = null, graphReady = false, rafId = 0;
  var prevEnergy = 0, flux = [], lastHit = 0, strikes = [], flash = 0, W = 0, H = 0;

  function ensureGraph() {
    if (graphReady || !data.lightning || !ctx) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      freq = new Uint8Array(analyser.frequencyBinCount);
      audioCtx.createMediaElementSource(audio).connect(analyser);
      analyser.connect(audioCtx.destination);
      graphReady = true;
    } catch (e) { /* no lightning, music still plays */ }
  }

  function resize() {
    if (!canvas) return;
    var d = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  function bolt(power) {
    var segs = 14 + Math.round(power * 6), spread = 80 + power * 70;
    var main = [{ x: Math.random() * W, y: -10 }];
    for (var i = 1; i <= segs; i++) {
      var p = main[i - 1];
      main.push({ x: p.x + (Math.random() - 0.5) * spread * (1 - (i / segs) * 0.35), y: (H + 20) * (i / segs) - 10 });
    }
    var branches = [];
    for (var j = 2; j < main.length - 2; j++) {
      if (Math.random() < 0.2) {
        var side = Math.random() < 0.5 ? -1 : 1, pts = [main[j]], len = 3 + Math.floor(Math.random() * 4);
        for (var k = 1; k <= len; k++) { var q = pts[k - 1]; pts.push({ x: q.x + side * (16 + Math.random() * 18), y: q.y + 20 + Math.random() * 16 }); }
        branches.push(pts);
      }
    }
    return { main: main, branches: branches, life: 1, power: power };
  }

  function stroke(pts, w, color, blur) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.shadowBlur = blur; ctx.shadowColor = "rgba(" + RGB + ", 0.9)";
    ctx.stroke();
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    if (flash > 0.01) { ctx.fillStyle = "rgba(" + RGB + ", " + (flash * 0.5).toFixed(3) + ")"; ctx.fillRect(0, 0, W, H); }
    flash *= 0.84;
    strikes = strikes.filter(function (b) { return b.life > 0.03; });
    strikes.forEach(function (b) {
      var a = b.life, w = 2 + b.power * 3;
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      stroke(b.main, w * 3, "rgba(" + RGB + ", " + (0.42 * a).toFixed(3) + ")", 34);
      b.branches.forEach(function (br) { stroke(br, w * 1.5, "rgba(" + RGB + ", " + (0.38 * a).toFixed(3) + ")", 18); });
      stroke(b.main, w, "rgba(255, 244, 227, " + (0.8 * a).toFixed(3) + ")", 10);
      b.branches.forEach(function (br) { stroke(br, w * 0.6, "rgba(255, 244, 227, " + (0.6 * a).toFixed(3) + ")", 6); });
      b.life *= 0.8;
    });
    ctx.shadowBlur = 0;
  }

  function tick(now) {
    rafId = 0;
    if (!playing || !analyser) { if (ctx) ctx.clearRect(0, 0, W, H); if (playing) rafId = requestAnimationFrame(tick); return; }
    analyser.getByteFrequencyData(freq);
    var energy = (freq[0] + freq[1] + freq[2] + freq[3]) / 4;
    var rise = Math.max(0, energy - prevEnergy);
    prevEnergy = energy;
    flux.push(rise); if (flux.length > 45) flux.shift();
    var mean = 0; for (var i = 0; i < flux.length; i++) mean += flux[i]; mean /= flux.length;
    var threshold = mean * 1.5 + 3;
    if (rise > threshold && energy > 70 && now - lastHit > 130) {
      lastHit = now;
      if (strikes.length >= 3) strikes.shift();
      var power = Math.min(1, 0.35 + rise / (threshold * 2.5));
      strikes.push(bolt(power));
      flash = Math.max(flash, 0.1 + power * 0.16);
    }
    document.documentElement.style.setProperty("--beat-glow", (energy / 255 * 40).toFixed(1) + "px");
    render();
    rafId = requestAnimationFrame(tick);
  }

  function startLoop() { if (!rafId && ctx) rafId = requestAnimationFrame(tick); }
  addEventListener("resize", resize);
  resize();

  // ---------- click to enter ----------
  var overlay = document.getElementById("overlay-screen");
  // Background video: its speed, and its own sound once the visitor has clicked (browsers block sound before that).
  var bgVid = document.querySelector("video.bg-video");
  function bgRate(pct) { if (bgVid && pct) { try { bgVid.playbackRate = Math.max(0.25, Math.min(2, pct / 100)); } catch (e) {} } }
  if (bgVid) { bgRate(data.bgSpeed); bgVid.addEventListener("loadedmetadata", function () { bgRate(data.bgSpeed); }); }
  function bgSound() {
    if (!bgVid || !data.bgSound || data.preview) return;
    bgVid.muted = false;
    bgVid.volume = vol();
    bgVid.play().catch(function () { bgVid.muted = true; bgVid.play().catch(function () {}); });
  }
  var site = document.getElementById("site-content");
  if (data.preview) {
    // Live preview in the editor: show the page straight away, no music, no view counted.
    if (overlay) overlay.classList.add("hidden");
    if (site) site.classList.add("active");
    try { localStorage.setItem("stripes_sub_" + data.user, "1"); } catch (e) {}
    listenForPreview();
  } else if (overlay && data.enter === false) {
    // No enter screen: play the intro now, start the music on the first tap anywhere.
    overlay.classList.add("hidden");
    showPage();
    var started = false;
    document.addEventListener("pointerdown", function () { if (!started) { started = true; play(); bgSound(); } }, { once: true });
  } else if (overlay) {
    var cta = document.getElementById("enter-status");
    // On a touch screen the standard wording says "tap".
    if (cta && window.matchMedia && matchMedia("(pointer: coarse)").matches && /^click to enter/i.test(cta.textContent)) cta.textContent = cta.textContent.replace(/^click/i, "Tap");
    var enterPage = function () {
      if (overlay.classList.contains("hidden")) return;
      overlay.classList.add("hidden");
      overlay.tabIndex = -1;
      if (site) site.inert = false;
      if (dockEl) dockEl.inert = false;
      if (site && document.activeElement === overlay) { site.tabIndex = -1; site.style.outline = "none"; site.focus({ preventScroll: true }); }
      showPage();
      play();
      bgSound();
    };
    overlay.addEventListener("click", enterPage);
    // Keyboard: Enter or Space opens the page too.
    overlay.setAttribute("role", "button");
    overlay.tabIndex = 0;
    if (site) site.inert = true; // nothing behind the enter screen takes focus yet
    var dockEl = document.querySelector(".dock");
    if (dockEl) dockEl.inert = true;
    document.addEventListener("keydown", function (e) {
      if (overlay.classList.contains("hidden") || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enterPage(); }
    });
  }
  // The intro (assets/app/hub-intro.js) shows the page its own way.
  function showPage() {
    if (data.bgOnly) { if (site) site.classList.add("active"); return; } // nothing to show but the background
    if (window.StripesIntro) window.StripesIntro.play(data.intro);
    else if (site) site.classList.add("active");
  }

  // ---------- live preview ----------
  // The editor posts the settings being changed; colours, glass, name, bio and effects update
  // instantly here. Bigger changes (links, background, songs) make the editor reload the frame.
  function listenForPreview() {
    var SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    var PIN = SV + '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
    var BAG = SV + '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/></svg>';
    var CAL = SV + '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
    function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
    function mix(a, b, w) { return a.map(function (v, i) { return Math.round(v * (1 - w) + b[i] * w); }); }
    function hex(c) { return "#" + c.map(function (v) { return v.toString(16).padStart(2, "0"); }).join(""); }
    function lum(c) { return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }
    var white = [255, 255, 255], ok = /^#[0-9a-f]{6}$/i;
    window.addEventListener("message", function (e) {
      if (e.origin !== location.origin || !e.data || e.data.type !== "stripes-preview") return;
      var t = e.data.theme || {}, u = e.data.user || {}, root = document.documentElement.style;
      if (ok.test(t.accent || "") && ok.test(t.text || "") && ok.test(t.bg || "")) {
        var acc = rgb(t.accent), txt = rgb(t.text), bg = rgb(t.bg);
        function surf(k) { return mix(mix(bg, acc, 0.08 * k), white, 0.03 * k); }
        var vars = {
          "--accent": t.accent, "--accent-hover": hex(mix(acc, white, 0.25)), "--acc-rgb": acc.join(", "),
          "--on-accent": lum(acc) > 0.45 ? hex(mix(bg, [0, 0, 0], 0.3)) : "#ffffff",
          "--text": t.text, "--text-bright": hex(mix(txt, white, 0.5)), "--text-muted": hex(mix(txt, bg, 0.28)), "--text-faint": hex(mix(txt, bg, 0.5)),
          "--bg": t.bg, "--bg-rgb": bg.join(", "), "--surf-rgb": surf(1).join(", "), "--surf2-rgb": surf(2).join(", "), "--surf3-rgb": surf(3).join(", "),
          "--surface": "rgba(" + surf(1).join(", ") + ", 0.58)", "--surface-raised": "rgba(" + surf(2).join(", ") + ", 0.72)",
          "--border": "rgba(" + acc.join(", ") + ", 0.14)", "--border-strong": "rgba(" + acc.join(", ") + ", 0.3)",
        };
        Object.keys(vars).forEach(function (k) { root.setProperty(k, vars[k]); });
        RGB = acc.join(", ");
      }
      if (typeof t.card === "number") root.setProperty("--card", (t.card / 100).toFixed(2));
      if (typeof t.blur === "number") root.setProperty("--blur", t.blur + "px");
      if (typeof t.dim === "number") root.setProperty("--dim", (t.dim / 100).toFixed(2));
      if (typeof t.radius === "number") root.setProperty("--row-radius", t.radius + "px");
      if (typeof t.nameSize === "number") root.setProperty("--name-scale", (t.nameSize / 100).toFixed(2));
      if (typeof t.avatarSize === "number") root.setProperty("--av-scale", (t.avatarSize / 100).toFixed(2));
      if (typeof t.bgBlur === "number") root.setProperty("--bg-blur", t.bgBlur + "px");
      if (typeof t.vignette === "number") root.setProperty("--vignette", (t.vignette / 100).toFixed(2));
      if (typeof t.width === "number") root.setProperty("--page-w", (t.width / 100).toFixed(2));
      if (typeof t.gap === "number") root.setProperty("--gap", (t.gap / 100).toFixed(2));
      if (typeof t.bgSpeed === "number") bgRate(t.bgSpeed);
      var cls = document.body.className;
      [["avatarShape", "av"], ["rowStyle", "rows"], ["socialStyle", "soc"], ["align", "align"], ["layout", "layout"], ["bgFit", "fit"], ["overlay", "ov"], ["nameWeight", "nw"], ["nameCase", "nc"], ["linkAlign", "la"]].forEach(function (p) {
        if (t[p[0]]) cls = cls.replace(new RegExp("(^|\\s)" + p[1] + "-[a-z]+"), "$1" + p[1] + "-" + t[p[0]]);
      });
      if (typeof t.motion === "boolean") cls = cls.replace(/\s*no-motion/, "") + (t.motion ? "" : " no-motion");
      if (typeof t.textShadow === "boolean") cls = cls.replace(/\s*tshadow/, "") + (t.textShadow ? " tshadow" : "");
      if (typeof t.bgOnly === "boolean") cls = cls.replace(/\s*bg-only/, "") + (t.bgOnly ? " bg-only" : "");
      document.body.className = cls;
      if (t.effect) document.body.className = document.body.className.replace(/fx-\w+/, "fx-" + t.effect);
      // Location, job and joined date under the bio.
      var info = document.querySelector(".hub-info");
      if (info && ("location" in t || "work" in t || "showJoined" in t)) {
        var bits = [];
        var icon = function (cls) { var old = info.querySelector("." + cls + " svg"); return old ? old.outerHTML : ""; };
        var tpl = info._icons || (info._icons = { loc: icon("chip-loc"), work: icon("chip-work"), cal: icon("chip-joined") });
        if (t.location) bits.push(["chip-loc", tpl.loc || PIN, t.location]);
        if (t.work) bits.push(["chip-work", tpl.work || BAG, t.work]);
        if (t.showJoined && info.dataset.joined) bits.push(["chip-joined", tpl.cal || CAL, info.dataset.joined]);
        info.textContent = "";
        bits.forEach(function (b) {
          var s = document.createElement("span");
          s.className = "hub-chip " + b[0];
          s.innerHTML = b[1] + "<span></span>";
          s.lastChild.textContent = b[2];
          info.appendChild(s);
        });
        info.hidden = !bits.length;
      }
      var title = document.querySelector(".hero-title");
      if (title && typeof u.display_name === "string") title.textContent = u.display_name || data.user;
      if (typeof u.bio === "string") {
        var bio = document.querySelector(".hub-bio");
        if (!bio && u.bio) { bio = document.createElement("p"); bio.className = "hub-bio"; var after = document.querySelector(".hub-type") || document.querySelector(".hub-handle") || document.querySelector(".hub-badges") || title; after.parentNode.insertBefore(bio, after.nextSibling); }
        if (bio) { bio.textContent = u.bio; bio.hidden = !u.bio; }
      }
    });
    if (window.parent !== window) window.parent.postMessage({ type: "stripes-preview-ready" }, location.origin);
  }

  // ---------- this page's own sub blocker ----------
  (function () {
    var list = document.getElementById("menu-links");
    var modal = document.getElementById("subscription-modal");
    if (!list || !modal) return;
    var key = "stripes_sub_" + data.user;
    var done = false;
    try { done = !!localStorage.getItem(key); } catch (e) {}
    if (done) { modal.style.display = "none"; list.style.display = ""; return; }
    modal.style.display = "block";
    list.style.display = "none";
    var clicked = false;
    document.getElementById("subscribe-action-btn").addEventListener("click", function () {
      clicked = true;
      document.getElementById("locker-error").style.display = "none";
    });
    document.getElementById("verify-action-btn").addEventListener("click", function () {
      if (!clicked) { document.getElementById("locker-error").style.display = "block"; return; }
      try { localStorage.setItem(key, "1"); } catch (e) {}
      modal.style.display = "none";
      list.style.display = "";
      var firstLink = list.querySelector("a, button");
      if (firstLink) firstLink.focus({ preventScroll: true });
    });
  })();

  // ---------- typewriter (premium) ----------
  var lines = Array.isArray(data.typewriter) ? data.typewriter : [];
  var typeEl = document.getElementById("type");
  if (typeEl && lines.length) {
    var li = 0, len = 0, deleting = false;
    (function step() {
      var wait = 75;
      if (deleting) {
        len--; wait = 35;
        if (len <= 0) { deleting = false; li = (li + 1) % lines.length; wait = 400; }
      } else {
        len++;
        if (len >= lines[li].length) { wait = 2200; deleting = lines.length > 1; }
      }
      typeEl.textContent = lines[li].slice(0, Math.max(0, len));
      if (deleting || len < lines[li].length) setTimeout(step, wait);
    })();
  }

  // ---------- copy UID ----------
  var uid = document.querySelector(".uid");
  if (uid) uid.addEventListener("click", function () {
    var n = (uid.getAttribute("data-uid") || "").replace(/\D/g, "");
    var done = function () { uid.classList.add("copied"); setTimeout(function () { uid.classList.remove("copied"); }, 1200); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(n).then(done, function () {});
  });

  // In the dashboard preview the "Edit page" button would cover the page.
  if (window.top !== window) {
    var edit = document.querySelector(".hub-edit");
    if (edit) edit.remove();
  }

  // ---------- view counter ----------
  // Only counts if the page stays open and visible for 5 seconds; the server does the rest.
  var sent = false;
  function sendView(token) {
    if (sent || !data.ticket) return;
    sent = true;
    fetch("/api/view", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ticket: data.ticket, turnstile: token || "" }),
      credentials: "same-origin",
      keepalive: true,
    })
      .then(function (r) { return r.json(); })
      .then(function (res) { var v = document.getElementById("views"); if (res.counted && res.views && v) { v.textContent = Number(res.views).toLocaleString("en-US"); if (v.nextSibling && v.nextSibling.nodeType === 3) v.nextSibling.textContent = Number(res.views) === 1 ? " view" : " views"; } })
      .catch(function () {});
  }
  var shown = 0, last = Date.now();
  var timer = setInterval(function () {
    var t = Date.now();
    if (document.visibilityState === "visible") shown += t - last;
    last = t;
    if (shown < 5000) return;
    clearInterval(timer);
    if (data.turnstile && window.turnstile) {
      var holder = document.createElement("div");
      holder.style.cssText = "position:fixed;left:-9999px;top:0";
      document.body.appendChild(holder);
      window.turnstile.render(holder, { sitekey: data.turnstile, size: "invisible", callback: sendView, "error-callback": function () { sendView(""); } });
    } else {
      sendView("");
    }
  }, 250);
})();
