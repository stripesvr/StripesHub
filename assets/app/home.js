// Home page motion: drifting embers, a rotating word in the headline, a typing placeholder,
// a card that leans toward the pointer, live-looking numbers and scroll reveals.
// The page reads fine without any of it, and reduced motion turns it off.
(function () {
  "use strict";
  var hero = document.querySelector(".hx");
  if (!hero || hero.dataset.on) return;
  hero.dataset.on = "1";
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(pointer: fine)").matches;
  function alive(el) { return document.documentElement.contains(el); }

  // ---------- scroll reveals ----------
  var items = [].slice.call(document.querySelectorAll(".hx-rv"));
  document.querySelectorAll(".hx-rv-group").forEach(function (g) {
    [].slice.call(g.querySelectorAll(".hx-rv")).forEach(function (el, i) { el.style.setProperty("--d", Math.min(i, 8) * 90 + "ms"); });
  });
  var steps = document.querySelector(".home-body .steps");
  if (still || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
    if (steps) steps.classList.add("in");
  } else {
    // anything already on screen shows straight away, so nothing blinks out
    items.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight * 0.92) el.classList.add("in"); });
    document.body.classList.add("hx-on");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { if (!el.classList.contains("in")) io.observe(el); });
    if (steps) io.observe(steps);
    // a fast jump (End key, a link to #plans) can skip past an item without it ever crossing
    // the screen, so anything that ends up above the bottom edge is shown too
    var sweep = 0;
    window.addEventListener("scroll", function () {
      if (sweep) return;
      sweep = setTimeout(function () {
        sweep = 0;
        items.forEach(function (el) {
          if (!el.classList.contains("in") && el.getBoundingClientRect().top < innerHeight) { el.classList.add("in"); io.unobserve(el); }
        });
        if (steps && !steps.classList.contains("in") && steps.getBoundingClientRect().top < innerHeight) steps.classList.add("in");
      }, 120);
    }, { passive: true });
  }
  if (still) return;

  // ---------- numbers count up ----------
  document.querySelectorAll(".home-facts b[data-to]").forEach(function (b) {
    var to = Number(b.dataset.to) || 0;
    if (to < 2) return;
    var start = performance.now(), dur = Math.min(1800, 700 + to * 4);
    (function frame(now) {
      var t = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - t, 4);
      b.textContent = Math.round(to * e).toLocaleString("en-US");
      if (t < 1 && alive(b)) requestAnimationFrame(frame);
    })(start);
  });

  // ---------- rotating word ----------
  var rot = hero.querySelector(".hx-rot");
  if (rot) {
    var words = (rot.dataset.words || "").split("|").filter(Boolean), wi = 0;
    var wt = setInterval(function () {
      if (!alive(rot)) { clearInterval(wt); return; }
      if (document.hidden || words.length < 2) return;
      var cur = rot.querySelector(".hx-word:not(.out)");
      var next = document.createElement("span");
      wi = (wi + 1) % words.length;
      next.className = "hx-word in";
      next.textContent = words[wi];
      if (cur) { cur.classList.remove("in"); cur.classList.add("out"); setTimeout(function () { cur.remove(); }, 460); }
      rot.appendChild(next);
    }, 2600);
  }

  // ---------- the name box types example names ----------
  var input = hero.querySelector(".claim input");
  if (input) {
    var names = ["yourname", "nova", "kai_mods", "questdev", "pixelforge"], ni = 0, txt = names[0], mode = "hold", wait = 24;
    var tt = setInterval(function () {
      if (!alive(input)) { clearInterval(tt); return; }
      if (input.value || document.activeElement === input || document.hidden) return;
      if (wait > 0) { wait--; return; }
      if (mode === "hold") mode = "del";
      if (mode === "del") {
        txt = txt.slice(0, -1);
        if (!txt) { ni = (ni + 1) % names.length; mode = "type"; wait = 3; }
      } else {
        txt = names[ni].slice(0, txt.length + 1);
        if (txt === names[ni]) { mode = "hold"; wait = 24; }
      }
      input.placeholder = txt || "​";
    }, 80);
    input.addEventListener("focus", function () { input.placeholder = "yourname"; });
  }

  // ---------- the view count ticks up ----------
  var views = hero.querySelector(".hx-views");
  if (views) {
    var n = 12408;
    (function bump() {
      if (!alive(views)) return;
      if (!document.hidden) {
        n += 1 + Math.floor(Math.random() * 3);
        views.textContent = n.toLocaleString("en-US");
        views.classList.add("bump");
        setTimeout(function () { views.classList.remove("bump"); }, 400);
      }
      setTimeout(bump, 1600 + Math.random() * 2200);
    })();
  }

  // ---------- pointer: card tilt, spotlight, feature glow ----------
  var card = hero.querySelector(".hx-card"), bg = hero.querySelector(".hx-bg");
  if (fine) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (bg) { var b = bg.getBoundingClientRect(); bg.style.setProperty("--sx", e.clientX - b.left + "px"); bg.style.setProperty("--sy", e.clientY - b.top + "px"); }
      if (card) { card.style.setProperty("--rx", ((x - 0.5) * 16).toFixed(2) + "deg"); card.style.setProperty("--ry", ((0.5 - y) * 12).toFixed(2) + "deg"); }
    });
    hero.addEventListener("pointerleave", function () {
      if (card) { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); }
    });
    document.querySelectorAll(".home-body .features li").forEach(function (li) {
      li.addEventListener("pointermove", function (e) {
        var r = li.getBoundingClientRect();
        li.style.setProperty("--mx", e.clientX - r.left + "px");
        li.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
  }

  // ---------- embers drifting up behind the hero ----------
  var canvas = hero.querySelector(".hx-stars");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1);
  var w = 0, h = 0, dots = [], raf = 0, seen = true, mx = -999, my = -999;
  function dot(anywhere) {
    var z = Math.random();
    return { x: Math.random() * w, y: anywhere ? Math.random() * h : h + 10, r: 0.5 + z * 1.7, vy: 0.12 + z * 0.5, vx: (Math.random() - 0.5) * 0.15, a: 0.15 + z * 0.55, t: Math.random() * 6.28, hot: Math.random() < 0.35 };
  }
  function size() {
    var r = canvas.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.round(Math.min(110, (w * h) / 12000));
    while (dots.length < want) dots.push(dot(true));
    dots.length = want;
  }
  function frame() {
    raf = 0;
    if (!alive(canvas)) return;
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      d.t += 0.02; d.y -= d.vy; d.x += d.vx + Math.sin(d.t) * 0.15;
      var dx = d.x - mx, dy = d.y - my, dd = dx * dx + dy * dy;
      if (dd < 14400) { var f = (1 - dd / 14400) * 1.6; d.x += (dx / Math.sqrt(dd + 1)) * f; d.y += (dy / Math.sqrt(dd + 1)) * f; }
      if (d.y < -10 || d.x < -10 || d.x > w + 10) { dots[i] = dot(false); continue; }
      var a = d.a * (0.65 + Math.sin(d.t * 2) * 0.35);
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, 6.283);
      ctx.fillStyle = d.hot ? "rgba(248,113,113," + a + ")" : "rgba(255,255,255," + a * 0.8 + ")";
      ctx.fill();
    }
    if (seen && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && seen && !document.hidden && alive(canvas)) raf = requestAnimationFrame(frame); }
  size();
  start();
  window.addEventListener("resize", function () { if (alive(canvas)) size(); });
  document.addEventListener("visibilitychange", start);
  if (fine) hero.addEventListener("pointermove", function (e) { var r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  hero.addEventListener("pointerleave", function () { mx = my = -999; });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; start(); }).observe(canvas);
})();
