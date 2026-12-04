// Intros on people's pages: what plays after a visitor clicks to enter.
//   none       the page is just there
//   fade       the page comes into focus (the original)
//   rise       picture pops, then each part of the page rises in, one after another
//   title      a big title card types in, holds, then opens onto the page
//   zoom       the page flies in from far away while the background zooms out
//   cinematic  a 3D camera sweeps across the page, pulls back, then settles (Premium)
//   glitch     the page shakes in with an RGB split, then snaps into place (Premium)
// Also: the animated browser-tab title. The editor preview can replay an intro by postMessage.
(function () {
  "use strict";
  var data = {};
  try { data = JSON.parse(document.getElementById("pdata").textContent); } catch (e) {}
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SPEED = { slow: 1.45, normal: 1, fast: 0.65 };
  var EASE = "cubic-bezier(.2,.85,.25,1)";
  var running = [], cleanup = [], timers = [];

  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function site() { return document.getElementById("site-content"); }
  function card() { return $(".hub-card") || $("#site-content .page"); }
  function shown(el) { return !!el && !el.hidden && el.getClientRects().length > 0; }
  function anim(el, frames, opts) {
    if (!el || !el.animate) return null;
    var a = el.animate(frames, opts);
    running.push(a);
    return a;
  }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function add(el) { document.body.appendChild(el); cleanup.push(function () { if (el.parentNode) el.parentNode.removeChild(el); }); return el; }
  function div(cls) { var d = document.createElement("div"); d.className = cls; d.setAttribute("aria-hidden", "true"); return d; }

  function stop() {
    running.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    timers.forEach(clearTimeout);
    cleanup.forEach(function (f) { f(); });
    running = []; cleanup = []; timers = [];
    document.body.classList.remove("intro-run", "intro-glitching");
    document.documentElement.classList.remove("intro-lock");
  }

  // Shows the page. instant = skip the old blur-in so the intro's own animation is all you see.
  function reveal(instant, replay) {
    var st = site();
    if (!st) return;
    if (instant) document.body.classList.add("intro-run");
    if (replay && !instant) { st.classList.remove("active"); void st.offsetWidth; }
    st.classList.add("active");
  }
  function lock(ms) {
    document.documentElement.classList.add("intro-lock");
    later(function () { document.documentElement.classList.remove("intro-lock"); }, ms);
  }

  // The parts of the page, top to bottom, that the "rise" intro brings in one by one.
  function pieces() {
    var list = [];
    [".hub-banner", ".avatar-wrap", ".hero-title", ".hub-badges", ".hub-handle", ".hub-type", ".hub-bio", ".hub-info", ".hub-socials", ".custom-zone", ".sub-locker", ".search"].forEach(function (s) {
      var el = $(s);
      if (shown(el)) list.push(el);
    });
    $$("#menu-links > .row").forEach(function (r) { if (shown(r)) list.push(r); });
    if (shown($(".hub-foot"))) list.push($(".hub-foot"));
    return list;
  }

  function nameText() {
    var t = (data.intro && data.intro.text) || "";
    if (t) return t;
    var h = $(".hero-title");
    return (h && h.textContent.trim()) || data.user || "";
  }

  var STYLES = {
    none: function () { reveal(true); return 0; },

    fade: function (k, replay) { reveal(false, replay); return 1000; },

    rise: function (k) {
      reveal(true);
      var list = pieces(), step = Math.min(80, 1400 / Math.max(1, list.length));
      list.forEach(function (el, i) {
        var pop = el.classList.contains("avatar-wrap");
        anim(el, pop
          ? [{ opacity: 0, transform: "scale(.35) rotate(-10deg)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }]
          : [{ opacity: 0, transform: "translateY(28px) scale(.97)", filter: "blur(8px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }],
          { duration: (pop ? 800 : 720) * k, delay: (100 + i * step) * k, easing: pop ? "cubic-bezier(.34,1.56,.64,1)" : EASE, fill: "backwards" });
      });
      return (100 + list.length * step + 750) * k;
    },

    title: function (k) {
      var text = nameText();
      var ov = add(div("it-card"));
      var line = document.createElement("div");
      line.className = "it-text";
      Array.from(text).forEach(function (ch) {
        var s = document.createElement("span");
        s.textContent = ch === " " ? " " : ch;
        line.appendChild(s);
      });
      var n = Math.max(1, line.children.length);
      line.style.fontSize = Math.round(Math.max(28, Math.min(92, (innerWidth * 0.86) / (n * 0.62)))) + "px";
      var bar = document.createElement("i"); bar.className = "it-bar";
      var sub = document.createElement("small"); sub.textContent = "stripes.lol/" + (data.user || "");
      ov.appendChild(line); ov.appendChild(bar); ov.appendChild(sub);
      reveal(true);
      lock(9000 * k);
      var step = Math.min(60, 1100 / n);
      Array.prototype.forEach.call(line.children, function (s, i) {
        anim(s, [{ opacity: 0, transform: "translateY(55%) rotateX(-85deg)", filter: "blur(10px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }],
          { duration: 700 * k, delay: (200 + i * step) * k, easing: EASE, fill: "backwards" });
      });
      var inEnd = (200 + n * step + 700) * k;
      anim(bar, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 800 * k, delay: inEnd - 450 * k, easing: EASE, fill: "both" });
      anim(sub, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 600 * k, delay: inEnd - 250 * k, easing: EASE, fill: "both" });
      var hold = inEnd + 900 * k;
      anim(line, [{ transform: "none", letterSpacing: "0.02em", opacity: 1, filter: "blur(0)" }, { transform: "scale(1.16)", letterSpacing: "0.14em", opacity: 0, filter: "blur(14px)" }],
        { duration: 850 * k, delay: hold, easing: "cubic-bezier(.6,0,.4,1)", fill: "forwards" });
      var out = anim(ov, [{ opacity: 1 }, { opacity: 0 }], { duration: 750 * k, delay: hold + 250 * k, easing: "ease", fill: "forwards" });
      if (out) out.onfinish = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
      anim(card(), [{ opacity: 0, transform: "scale(.93)", filter: "blur(10px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }],
        { duration: 1000 * k, delay: hold + 350 * k, easing: EASE, fill: "backwards" });
      return hold + 1350 * k;
    },

    zoom: function (k) {
      reveal(true);
      lock(1900 * k);
      var bg = $(".bg-video");
      if (bg) anim(bg, [{ transform: "scale(1.4)", filter: "blur(16px) brightness(.6)" }, { transform: "scale(1)", filter: "blur(0) brightness(1)" }], { duration: 1900 * k, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
      anim(card(), [{ opacity: 0, transform: "perspective(900px) translateZ(-700px)", filter: "blur(14px)" }, { opacity: 1, transform: "perspective(900px) translateZ(0)", filter: "blur(0)" }],
        { duration: 1400 * k, delay: 100 * k, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
      $$("#menu-links > .row").forEach(function (r, i) {
        anim(r, [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 650 * k, delay: (750 + Math.min(i, 12) * 60) * k, easing: EASE, fill: "backwards" });
      });
      return 1900 * k;
    },

    cinematic: function (k) {
      window.scrollTo(0, 0);
      reveal(true);
      var D = 6200 * k;
      lock(D);
      var st = site(), c = card();
      var r = c.getBoundingClientRect();
      // Turn around the middle of the screen, not the middle of a long page.
      var oy = Math.max(0, Math.min(r.height, innerHeight / 2 - r.top));
      st.style.perspective = "1300px";
      st.style.perspectiveOrigin = "50% " + Math.round(innerHeight / 2 - st.getBoundingClientRect().top) + "px";
      c.style.transformOrigin = "50% " + Math.round(oy) + "px";
      cleanup.push(function () { st.style.perspective = ""; st.style.perspectiveOrigin = ""; c.style.transformOrigin = ""; });
      var e = "cubic-bezier(.45,.05,.2,1)";
      // The camera: start close and low, skim across the links, swing round to the name, pull back
      // to see the whole card tilted, push in toward the banner and picture, then settle.
      anim(c, [
        { offset: 0, opacity: 0, transform: "translate3d(-12%, -6%, 560px) rotateX(54deg) rotateY(24deg) rotateZ(-12deg)", easing: e },
        { offset: 0.07, opacity: 1, transform: "translate3d(-10%, -10%, 540px) rotateX(52deg) rotateY(22deg) rotateZ(-11deg)", easing: e },
        { offset: 0.22, opacity: 1, transform: "translate3d(-2%, -24%, 470px) rotateX(46deg) rotateY(13deg) rotateZ(-7deg)", easing: e },
        { offset: 0.42, opacity: 1, transform: "translate3d(11%, 12%, 380px) rotateX(20deg) rotateY(-26deg) rotateZ(5deg)", easing: e },
        { offset: 0.61, opacity: 1, transform: "translate3d(0, 3%, -340px) rotateX(27deg) rotateY(-17deg) rotateZ(-4deg)", easing: e },
        { offset: 0.79, opacity: 1, transform: "translate3d(0, 18%, 240px) rotateX(9deg) rotateY(0deg) rotateZ(0deg)", easing: e },
        { offset: 1, opacity: 1, transform: "translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) rotateZ(0deg)" },
      ], { duration: D, fill: "backwards" });
      var bg = $(".bg-video");
      if (bg) anim(bg, [{ transform: "scale(1.3)", filter: "brightness(.55)" }, { transform: "scale(1)", filter: "brightness(1)" }], { duration: D, easing: "cubic-bezier(.3,0,.2,1)", fill: "backwards" });
      // Film bars and a soft vignette while the camera moves.
      var bars = add(div("intro-bars"));
      anim(bars, [{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: D, easing: "ease-in-out", fill: "forwards" });
      if (data.intro && data.intro.text) {
        var cap = add(div("intro-cap"));
        cap.innerHTML = "<small></small><b></b>";
        cap.firstChild.textContent = "stripes.lol/" + (data.user || "");
        cap.lastChild.textContent = data.intro.text;
        anim(cap, [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none", offset: 0.12 }, { opacity: 1, transform: "none", offset: 0.5 }, { opacity: 0, transform: "translateY(-6px)", offset: 0.62 }, { opacity: 0 }],
          { duration: D, easing: "ease", fill: "forwards" });
      }
      later(function () { stop(); document.body.classList.add("intro-run"); }, D + 50);
      return D;
    },

    glitch: function (k) {
      reveal(true);
      var D = 1500 * k, c = card(), frames = [], n = 12;
      document.body.classList.add("intro-glitching");
      for (var i = 0; i <= n; i++) {
        var amp = (1 - i / n) * 12;
        frames.push(i === n
          ? { offset: 1, opacity: 1, transform: "none" }
          : { offset: i / n, opacity: i === 0 ? 0 : 1, transform: "translate(" + ((Math.random() * 2 - 1) * amp).toFixed(1) + "px," + ((Math.random() * 2 - 1) * amp * 0.35).toFixed(1) + "px) skewX(" + ((Math.random() * 2 - 1) * amp * 0.5).toFixed(1) + "deg)", easing: "steps(1, end)" });
      }
      anim(c, frames, { duration: D, fill: "backwards" });
      anim(c, [{ transform: "scale(1.04)" }, { transform: "scale(1)" }], { duration: 380 * k, delay: D - 60 * k, easing: "cubic-bezier(.34,1.56,.64,1)", composite: "add" });
      later(function () { document.body.classList.remove("intro-glitching"); }, D);
      return D + 380 * k;
    },
  };

  function play(opts, replay) {
    opts = opts || data.intro || {};
    stop();
    var style = STYLES[opts.style] ? opts.style : "fade";
    if (reduced && style !== "none") style = "fade";
    var k = SPEED[opts.speed] || 1;
    if (opts.text !== undefined) data.intro = { style: style, text: opts.text, speed: opts.speed };
    try { return STYLES[style](k, replay); } catch (e) { stop(); reveal(false); return 0; }
  }
  window.StripesIntro = { play: play };

  // ---------- editor preview: "Play intro" ----------
  addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== "stripes-intro") return;
    window.scrollTo(0, 0);
    play({ style: e.data.style, text: e.data.text || "", speed: e.data.speed }, true);
  });

  // ---------- animated tab title ----------
  (function () {
    var mode = data.tabAnim;
    if (!mode || mode === "none" || reduced || /[?&]preview=/.test(location.search)) return;
    var base = document.title, i = 0, del = false, wait = 0;
    var page = document.querySelector("#site-content .page");
    setInterval(function () {
      if (page && page.classList.contains("in-sub")) return; // a sub page has its own title
      if (mode === "scroll") {
        var s = base + "   •   ";
        i = (i + 1) % s.length;
        document.title = s.slice(i) + s.slice(0, i);
        return;
      }
      if (wait > 0) { wait--; return; }
      if (!del) {
        i++;
        if (i >= base.length) { i = base.length; del = true; wait = 12; }
      } else {
        i--;
        if (i <= 1) { i = 1; del = false; wait = 3; }
      }
      document.title = base.slice(0, i) + (i < base.length ? "|" : "");
    }, mode === "scroll" ? 320 : 170);
  })();
})();
