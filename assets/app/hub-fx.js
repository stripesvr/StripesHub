// Premium page effects on profile pages: background particles, a cursor trail and 3D tilting buttons.
// Settings come from the page data; the editor preview sends live changes by postMessage.
(function () {
  "use strict";
  var dataEl = document.getElementById("pdata");
  var data = {};
  try { data = JSON.parse(dataEl ? dataEl.textContent : "{}"); } catch (e) {}
  var cfg = data.fx || { particles: "none", trail: "none", tilt: false };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var touch = matchMedia("(hover: none)").matches;
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var W = 0, H = 0;

  function accent() {
    var v = getComputedStyle(document.documentElement).getPropertyValue("--acc-rgb").trim();
    return v || "239, 68, 68";
  }
  // White particles on dark pages; accent-coloured ones on light pages, where white would vanish.
  function fg() {
    var v = getComputedStyle(document.documentElement).getPropertyValue("--bg-rgb").split(",").map(Number);
    var lum = v.length === 3 ? (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255 : 0;
    return lum > 0.6 ? ACC : "255,255,255";
  }
  function accent2() {
    var h = getComputedStyle(document.documentElement).getPropertyValue("--accent2").trim();
    var m = /^#([0-9a-f]{6})$/i.exec(h);
    if (!m) return "245, 158, 11";
    var n = parseInt(m[1], 16);
    return (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255);
  }
  var ACC = accent(), FG = fg(), ACC2 = accent2();
  setInterval(function () { ACC = accent(); FG = fg(); ACC2 = accent2(); }, 1000);
  var CONFETTI = ["239,68,68", "245,158,11", "250,204,21", "34,197,94", "59,130,246", "168,85,247", "236,72,153"];
  var LEAVES = ["234,88,12", "202,138,4", "180,83,9", "220,38,38", "161,98,7"];

  function layer(cls) {
    var c = document.createElement("canvas");
    c.className = "fx-layer " + cls;
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    return c;
  }
  var bg = layer("fx-bg"), bgx = bg.getContext("2d");
  var tr = layer("fx-trail"), trx = tr.getContext("2d");
  function size() {
    W = innerWidth; H = innerHeight;
    [bg, tr].forEach(function (c) { c.width = W * dpr; c.height = H * dpr; c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0); });
    seed();
  }
  addEventListener("resize", size);

  // ---------- background particles ----------
  var parts = [];
  var GLYPHS = "01アイウエオカキクケコｱｲｳ<>{}[]#$%&*+=/\\".split("");
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function seed() {
    var kind = cfg.particles, n = 0;
    parts = [];
    if (kind === "none" || reduced) return;
    var area = (W * H) / (1440 * 900);
    if (kind === "snow") n = 140; else if (kind === "rain") n = 220; else if (kind === "stars") n = 180;
    else if (kind === "fireflies") n = 40; else if (kind === "embers") n = 90; else if (kind === "matrix") n = Math.ceil(W / 18);
    else if (kind === "sakura" || kind === "leaves") n = 46; else if (kind === "hearts") n = 34; else if (kind === "confetti") n = 120;
    else if (kind === "bubbles") n = 50; else if (kind === "aurora") n = 4; else if (kind === "warp") n = 240; else if (kind === "network") n = 64;
    else if (kind === "fog") n = 12; else if (kind === "glitter") n = 150;
    if (kind === "aurora") { for (var b = 0; b < 4; b++) parts.push({ b: b, ph: rnd(0, 6.28), amp: rnd(30, 70), sp: rnd(0.002, 0.005) }); return; }
    n = Math.max(12, Math.round(n * Math.min(1.4, Math.max(0.35, area))));
    for (var i = 0; i < n; i++) parts.push(make(kind, i, true));
  }
  function make(kind, i, initial) {
    var p = { x: rnd(0, W), y: initial ? rnd(0, H) : -10 };
    if (kind === "snow") { p.r = rnd(0.8, 2.8); p.vy = rnd(0.3, 1.1); p.ph = rnd(0, 6.28); p.a = rnd(0.35, 0.9); }
    else if (kind === "rain") { p.l = rnd(10, 22); p.vy = rnd(9, 15); p.a = rnd(0.12, 0.35); }
    else if (kind === "stars") { p.r = rnd(0.4, 1.6); p.ph = rnd(0, 6.28); p.sp = rnd(0.01, 0.04); p.y = rnd(0, H); }
    else if (kind === "fireflies") { p.y = rnd(0, H); p.r = rnd(1.5, 3); p.vx = rnd(-0.4, 0.4); p.vy = rnd(-0.4, 0.4); p.ph = rnd(0, 6.28); }
    else if (kind === "embers") { p.y = initial ? rnd(0, H) : H + 10; p.r = rnd(0.8, 2.4); p.vy = rnd(0.5, 1.6); p.ph = rnd(0, 6.28); p.life = rnd(0.5, 1); }
    else if (kind === "matrix") { p.x = i * 18 + 4; p.y = initial ? rnd(-H, H) : rnd(-200, 0); p.vy = rnd(2, 5); p.g = GLYPHS[(Math.random() * GLYPHS.length) | 0]; p.t = 0; }
    else if (kind === "sakura" || kind === "leaves") { p.y = initial ? rnd(0, H) : -20; p.x = initial ? rnd(0, W) : rnd(-W * 0.3, W); p.r = kind === "leaves" ? rnd(6, 11) : rnd(4, 8); p.vy = rnd(0.5, 1.3); p.vx = rnd(0.3, 1); p.rot = rnd(0, 6.28); p.vr = rnd(-0.03, 0.03); p.ph = rnd(0, 6.28); p.c = LEAVES[(Math.random() * LEAVES.length) | 0]; p.a = rnd(0.55, 0.95); }
    else if (kind === "hearts") { p.y = initial ? rnd(0, H) : H + 20; p.r = rnd(8, 18); p.vy = rnd(0.35, 1); p.ph = rnd(0, 6.28); p.a = rnd(0.25, 0.7); }
    else if (kind === "confetti") { p.y = initial ? rnd(-H, H) : rnd(-60, -10); p.w = rnd(4, 8); p.h = rnd(8, 13); p.vy = rnd(1, 2.6); p.vx = rnd(-0.6, 0.6); p.rot = rnd(0, 6.28); p.vr = rnd(-0.12, 0.12); p.c = CONFETTI[(Math.random() * CONFETTI.length) | 0]; }
    else if (kind === "bubbles") { p.y = initial ? rnd(0, H) : H + 20; p.r = rnd(3, 14); p.vy = rnd(0.4, 1.4); p.ph = rnd(0, 6.28); }
    else if (kind === "warp") { p.x = rnd(-W, W); p.y = rnd(-H, H); p.z = initial ? rnd(0.05, 1) : 1; }
    else if (kind === "network") { p.y = rnd(0, H); p.vx = rnd(-0.35, 0.35); p.vy = rnd(-0.35, 0.35); }
    else if (kind === "fog") { p.y = rnd(0, H); p.r = rnd(140, 320); p.vx = rnd(0.12, 0.4) * (Math.random() < 0.5 ? -1 : 1); p.a = rnd(0.04, 0.09); }
    else if (kind === "glitter") { p.y = rnd(0, H); p.r = rnd(1, 3.2); p.ph = rnd(0, 6.28); p.sp = rnd(0.02, 0.07); p.c = Math.random() < 0.5 ? 0 : Math.random() < 0.5 ? 1 : 2; }
    return p;
  }
  function heart(ctx, x, y, s) {
    // centred on x, y; s is the full width
    var h = s / 2;
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.35);
    ctx.bezierCurveTo(x, y - h * 0.3, x - h, y - h * 0.3, x - h, y + h * 0.15);
    ctx.bezierCurveTo(x - h, y + h * 0.6, x - h * 0.2, y + h * 0.75, x, y + h);
    ctx.bezierCurveTo(x + h * 0.2, y + h * 0.75, x + h, y + h * 0.6, x + h, y + h * 0.15);
    ctx.bezierCurveTo(x + h, y - h * 0.3, x, y - h * 0.3, x, y + h * 0.35);
    ctx.fill();
  }
  var shoot = null;
  function drawBg(t) {
    var kind = cfg.particles;
    if (kind === "matrix") { bgx.fillStyle = "rgba(0,0,0,0.12)"; bgx.globalCompositeOperation = "destination-out"; bgx.fillRect(0, 0, W, H); bgx.globalCompositeOperation = "source-over"; }
    else bgx.clearRect(0, 0, W, H);
    if (kind === "none") return;
    var whole = kind === "aurora" || kind === "warp" || kind === "network";
    for (var i = 0; !whole && i < parts.length; i++) {
      var p = parts[i];
      if (kind === "snow") {
        p.ph += 0.01; p.y += p.vy; p.x += Math.sin(p.ph) * 0.4;
        if (p.y > H + 5) parts[i] = make(kind, i, false);
        bgx.fillStyle = "rgba(" + FG + "," + p.a + ")";
        bgx.beginPath(); bgx.arc(p.x, p.y, p.r, 0, 6.283); bgx.fill();
      } else if (kind === "rain") {
        p.y += p.vy; p.x -= p.vy * 0.18;
        if (p.y > H + 20) { parts[i] = make(kind, i, false); parts[i].x = rnd(0, W + 120); }
        bgx.strokeStyle = "rgba(" + (FG === ACC ? ACC : "180,200,255") + "," + p.a + ")"; bgx.lineWidth = 1;
        bgx.beginPath(); bgx.moveTo(p.x, p.y); bgx.lineTo(p.x + p.l * 0.18, p.y - p.l); bgx.stroke();
      } else if (kind === "stars") {
        p.ph += p.sp;
        bgx.fillStyle = "rgba(" + FG + "," + (0.25 + Math.abs(Math.sin(p.ph)) * 0.75) + ")";
        bgx.beginPath(); bgx.arc(p.x, p.y, p.r, 0, 6.283); bgx.fill();
      } else if (kind === "fireflies") {
        p.ph += 0.03; p.x += p.vx + Math.sin(p.ph) * 0.3; p.y += p.vy + Math.cos(p.ph * 0.7) * 0.3;
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
        var a = 0.35 + Math.abs(Math.sin(p.ph)) * 0.65;
        var g = bgx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
        g.addColorStop(0, "rgba(" + ACC + "," + a + ")"); g.addColorStop(1, "rgba(" + ACC + ",0)");
        bgx.fillStyle = g; bgx.beginPath(); bgx.arc(p.x, p.y, p.r * 6, 0, 6.283); bgx.fill();
      } else if (kind === "embers") {
        p.ph += 0.04; p.y -= p.vy; p.x += Math.sin(p.ph) * 0.6; p.life -= 0.0025;
        if (p.y < -10 || p.life <= 0) parts[i] = make(kind, i, false);
        bgx.fillStyle = "rgba(" + ACC + "," + Math.max(0, p.life) + ")";
        bgx.shadowColor = "rgba(" + ACC + ",0.9)"; bgx.shadowBlur = 8;
        bgx.beginPath(); bgx.arc(p.x, p.y, p.r, 0, 6.283); bgx.fill();
        bgx.shadowBlur = 0;
      } else if (kind === "sakura" || kind === "leaves") {
        p.ph += 0.02; p.y += p.vy; p.x += p.vx + Math.sin(p.ph) * 0.6; p.rot += p.vr + Math.sin(p.ph) * 0.01;
        if (p.y > H + 20 || p.x > W + 30) parts[i] = make(kind, i, false);
        bgx.save(); bgx.translate(p.x, p.y); bgx.rotate(p.rot);
        bgx.fillStyle = kind === "sakura" ? "rgba(255,183,197," + p.a + ")" : "rgba(" + p.c + "," + p.a + ")";
        bgx.beginPath();
        if (kind === "sakura") { bgx.ellipse(0, 0, p.r, p.r * 0.6, 0, 0, 6.283); }
        else { bgx.moveTo(-p.r, 0); bgx.quadraticCurveTo(0, -p.r * 0.7, p.r, 0); bgx.quadraticCurveTo(0, p.r * 0.7, -p.r, 0); }
        bgx.fill();
        if (kind === "leaves") { bgx.strokeStyle = "rgba(0,0,0,0.25)"; bgx.lineWidth = 0.8; bgx.beginPath(); bgx.moveTo(-p.r, 0); bgx.lineTo(p.r, 0); bgx.stroke(); }
        bgx.restore();
      } else if (kind === "hearts") {
        p.ph += 0.02; p.y -= p.vy; p.x += Math.sin(p.ph) * 0.5;
        if (p.y < -30) parts[i] = make(kind, i, false);
        bgx.fillStyle = "rgba(" + ACC + "," + p.a + ")";
        heart(bgx, p.x, p.y, p.r);
      } else if (kind === "confetti") {
        p.y += p.vy; p.x += p.vx + Math.sin(p.rot) * 0.4; p.rot += p.vr;
        if (p.y > H + 20) parts[i] = make(kind, i, false);
        bgx.save(); bgx.translate(p.x, p.y); bgx.rotate(p.rot); bgx.scale(1, Math.cos(p.rot * 2));
        bgx.fillStyle = "rgba(" + p.c + ",0.9)"; bgx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        bgx.restore();
      } else if (kind === "bubbles") {
        p.ph += 0.03; p.y -= p.vy; p.x += Math.sin(p.ph) * 0.5;
        if (p.y < -20) parts[i] = make(kind, i, false);
        bgx.strokeStyle = "rgba(" + FG + ",0.35)"; bgx.lineWidth = 1;
        bgx.beginPath(); bgx.arc(p.x, p.y, p.r, 0, 6.283); bgx.stroke();
        bgx.fillStyle = "rgba(" + FG + ",0.5)";
        bgx.beginPath(); bgx.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.2, 0, 6.283); bgx.fill();
      } else if (kind === "fog") {
        p.x += p.vx;
        if (p.x < -p.r) p.x = W + p.r; if (p.x > W + p.r) p.x = -p.r;
        var fg2 = bgx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        fg2.addColorStop(0, "rgba(" + FG + "," + p.a + ")"); fg2.addColorStop(1, "rgba(" + FG + ",0)");
        bgx.fillStyle = fg2; bgx.beginPath(); bgx.arc(p.x, p.y, p.r, 0, 6.283); bgx.fill();
      } else if (kind === "glitter") {
        p.ph += p.sp;
        var ga = Math.pow(Math.abs(Math.sin(p.ph)), 3);
        bgx.fillStyle = "rgba(" + (p.c === 0 ? FG : p.c === 1 ? ACC : ACC2) + "," + (0.15 + ga * 0.85) + ")";
        if (ga > 0.6) star(bgx, p.x, p.y, p.r * 3 * ga, p.ph * 0.2);
        else { bgx.beginPath(); bgx.arc(p.x, p.y, p.r * 0.6, 0, 6.283); bgx.fill(); }
      } else if (kind === "matrix") {
        p.y += p.vy; p.t++;
        if (p.t % 6 === 0) p.g = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        if (p.y > H + 20) parts[i] = make(kind, i, false);
        bgx.font = "15px ui-monospace, monospace";
        bgx.fillStyle = "rgba(" + ACC + ",0.75)";
        bgx.fillText(p.g, p.x, p.y);
      }
    }
    if (kind === "aurora") {
      for (var b = 0; b < parts.length; b++) {
        var q = parts[b], base = H * (0.12 + b * 0.1);
        q.ph += q.sp;
        var col = b % 2 ? ACC2 : ACC;
        var ag = bgx.createLinearGradient(0, base - q.amp, 0, base + H * 0.45);
        ag.addColorStop(0, "rgba(" + col + ",0)"); ag.addColorStop(0.25, "rgba(" + col + ",0.16)"); ag.addColorStop(1, "rgba(" + col + ",0)");
        bgx.fillStyle = ag; bgx.beginPath(); bgx.moveTo(0, H);
        for (var x = 0; x <= W + 24; x += 24) bgx.lineTo(x, base + Math.sin(x * 0.004 + q.ph * 6 + b) * q.amp + Math.sin(x * 0.011 - q.ph * 8) * q.amp * 0.4);
        bgx.lineTo(W, H); bgx.closePath(); bgx.fill();
      }
    } else if (kind === "warp") {
      var cx = W / 2, cy = H / 2;
      for (var w = 0; w < parts.length; w++) {
        var s = parts[w], z0 = s.z;
        s.z -= 0.006;
        if (s.z <= 0.03) { parts[w] = make(kind, w, false); continue; }
        var x1 = cx + (s.x / s.z) * 0.5, y1 = cy + (s.y / s.z) * 0.5, x0 = cx + (s.x / z0) * 0.5, y0 = cy + (s.y / z0) * 0.5;
        if (x1 < -50 || x1 > W + 50 || y1 < -50 || y1 > H + 50) { parts[w] = make(kind, w, false); continue; }
        bgx.strokeStyle = "rgba(" + (w % 5 ? FG : ACC) + "," + Math.min(1, (1 - s.z) * 1.2) + ")"; bgx.lineWidth = Math.max(0.6, (1 - s.z) * 2.2);
        bgx.beginPath(); bgx.moveTo(x0, y0); bgx.lineTo(x1, y1); bgx.stroke();
      }
    } else if (kind === "network") {
      var R = 130;
      for (var a1 = 0; a1 < parts.length; a1++) {
        var n1 = parts[a1];
        n1.x += n1.vx; n1.y += n1.vy;
        if (n1.x < 0 || n1.x > W) n1.vx *= -1; if (n1.y < 0 || n1.y > H) n1.vy *= -1;
      }
      bgx.lineWidth = 1;
      for (var a2 = 0; a2 < parts.length; a2++) {
        var p1 = parts[a2];
        for (var a3 = a2 + 1; a3 < parts.length; a3++) {
          var p2 = parts[a3], dx = p1.x - p2.x, dy = p1.y - p2.y, dd = dx * dx + dy * dy;
          if (dd < R * R) { bgx.strokeStyle = "rgba(" + ACC + "," + (1 - Math.sqrt(dd) / R) * 0.4 + ")"; bgx.beginPath(); bgx.moveTo(p1.x, p1.y); bgx.lineTo(p2.x, p2.y); bgx.stroke(); }
        }
        var mdx = p1.x - mx, mdy = p1.y - my, md = mdx * mdx + mdy * mdy;
        if (md < 180 * 180) { bgx.strokeStyle = "rgba(" + FG + "," + (1 - Math.sqrt(md) / 180) * 0.5 + ")"; bgx.beginPath(); bgx.moveTo(p1.x, p1.y); bgx.lineTo(mx, my); bgx.stroke(); }
        bgx.fillStyle = "rgba(" + FG + ",0.8)"; bgx.beginPath(); bgx.arc(p1.x, p1.y, 1.8, 0, 6.283); bgx.fill();
      }
    }
    if (kind === "stars") {
      if (!shoot && Math.random() < 0.004) shoot = { x: rnd(W * 0.2, W), y: rnd(0, H * 0.4), l: 0 };
      if (shoot) {
        shoot.l += 1; var sx = shoot.x - shoot.l * 9, sy = shoot.y + shoot.l * 4;
        var gr = bgx.createLinearGradient(sx, sy, sx + 90, sy - 40);
        gr.addColorStop(0, "rgba(" + FG + ",0.9)"); gr.addColorStop(1, "rgba(" + FG + ",0)");
        bgx.strokeStyle = gr; bgx.lineWidth = 1.5; bgx.beginPath(); bgx.moveTo(sx, sy); bgx.lineTo(sx + 90, sy - 40); bgx.stroke();
        if (shoot.l > 50) shoot = null;
      }
    }
  }

  // ---------- cursor trail ----------
  var dots = [], pts = [], mx = -100, my = -100, lastRx = -999, lastRy = -999, hueT = 0;
  addEventListener("pointermove", function (e) {
    mx = e.clientX; my = e.clientY;
    var kind = cfg.trail;
    if (kind === "none" || reduced || e.pointerType === "touch") return;
    if (kind === "comet" || kind === "rainbow") { pts.push({ x: mx, y: my, life: 1 }); if (pts.length > 40) pts.shift(); return; }
    if (kind === "ripple") {
      var rd = (mx - lastRx) * (mx - lastRx) + (my - lastRy) * (my - lastRy);
      if (rd < 24 * 24) return;
      lastRx = mx; lastRy = my;
      dots.push({ x: mx, y: my, vx: 0, vy: 0, r: 3, life: 1, rot: 0 });
      return;
    }
    var n = kind === "pixels" || kind === "stardust" || kind === "confetti" ? 2 : kind === "fire" ? 3 : 1;
    for (var i = 0; i < n; i++) {
      var d = { x: mx + rnd(-4, 4), y: my + rnd(-4, 4), vx: rnd(-0.8, 0.8), vy: kind === "bubbles" ? rnd(-1.2, -0.4) : kind === "pixels" ? rnd(0.5, 2) : rnd(-0.8, 0.8), r: kind === "bubbles" ? rnd(3, 7) : rnd(2, 4.5), life: 1, rot: rnd(0, 6.28) };
      if (kind === "hearts") { d.vy = rnd(-1.4, -0.6); d.r = rnd(8, 14); }
      else if (kind === "fire") { d.vy = rnd(-2.4, -0.9); d.vx = rnd(-0.5, 0.5); d.r = rnd(5, 10); }
      else if (kind === "stardust") { d.vy = rnd(-1.2, 0.4); d.vx = rnd(-1, 1); d.r = rnd(0.8, 2); }
      else if (kind === "confetti") { d.vy = rnd(-3, -1); d.vx = rnd(-2, 2); d.c = CONFETTI[(Math.random() * CONFETTI.length) | 0]; d.vr = rnd(-0.2, 0.2); }
      dots.push(d);
    }
    if (dots.length > 220) dots.splice(0, dots.length - 220);
  }, { passive: true });
  function star(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
    for (var i = 0; i < 4; i++) { ctx.lineTo(0, -r); ctx.lineTo(r * 0.28, -r * 0.28); ctx.rotate(Math.PI / 2); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function drawTrail() {
    trx.clearRect(0, 0, W, H);
    var kind = cfg.trail;
    if (kind === "none") { dots.length = 0; pts.length = 0; return; }
    if (kind === "comet" || kind === "rainbow") {
      hueT = (hueT + 3) % 360;
      for (var j = 0; j < pts.length; j++) pts[j].life -= 0.035;
      while (pts.length && pts[0].life <= 0) pts.shift();
      trx.lineCap = "round"; trx.lineJoin = "round";
      for (var k = 1; k < pts.length; k++) {
        var a = pts[k].life, w = (k / pts.length) * 7;
        if (kind === "rainbow") {
          var hue = (hueT + k * 9) % 360;
          trx.strokeStyle = "hsla(" + hue + ",95%,62%," + a + ")"; trx.shadowColor = "hsla(" + hue + ",95%,60%,0.8)";
        } else { trx.strokeStyle = "rgba(" + ACC + "," + a * 0.9 + ")"; trx.shadowColor = "rgba(" + ACC + ",0.9)"; }
        trx.lineWidth = w; trx.shadowBlur = 12;
        trx.beginPath(); trx.moveTo(pts[k - 1].x, pts[k - 1].y); trx.lineTo(pts[k].x, pts[k].y); trx.stroke();
      }
      trx.shadowBlur = 0;
      return;
    }
    for (var i = dots.length - 1; i >= 0; i--) {
      var d = dots[i];
      d.x += d.vx; d.y += d.vy; d.rot += d.vr || 0.08;
      d.life -= kind === "bubbles" ? 0.018 : kind === "ripple" ? 0.03 : kind === "fire" ? 0.035 : kind === "confetti" ? 0.014 : kind === "hearts" ? 0.02 : 0.028;
      if (kind === "stardust") d.vy += 0.05;
      else if (kind === "confetti") { d.vy += 0.09; d.vx *= 0.98; }
      else if (kind === "fire") d.r *= 0.965;
      else if (kind === "ripple") d.r += 1.7;
      if (d.life <= 0) { dots.splice(i, 1); continue; }
      if (kind === "sparkle") {
        trx.fillStyle = "rgba(" + (i % 3 ? ACC : FG) + "," + d.life + ")";
        star(trx, d.x, d.y, d.r * (0.6 + d.life), d.rot);
      } else if (kind === "bubbles") {
        trx.strokeStyle = "rgba(" + ACC + "," + d.life * 0.8 + ")"; trx.lineWidth = 1.2;
        trx.beginPath(); trx.arc(d.x, d.y, d.r * (2 - d.life), 0, 6.283); trx.stroke();
      } else if (kind === "pixels") {
        trx.fillStyle = "rgba(" + (i % 2 ? ACC : FG) + "," + d.life + ")";
        var s = Math.round(d.r + 1); trx.fillRect(Math.round(d.x / 3) * 3, Math.round(d.y / 3) * 3, s, s);
      } else if (kind === "hearts") {
        trx.fillStyle = "rgba(" + ACC + "," + d.life + ")";
        heart(trx, d.x, d.y, d.r * (0.6 + d.life * 0.4));
      } else if (kind === "fire") {
        var fl = d.life;
        var fgr = trx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 1.6);
        fgr.addColorStop(0, "rgba(255," + Math.round(120 + fl * 120) + "," + Math.round(fl * 80) + "," + fl + ")");
        fgr.addColorStop(1, "rgba(220,38,38,0)");
        trx.globalCompositeOperation = "lighter"; trx.fillStyle = fgr;
        trx.beginPath(); trx.arc(d.x, d.y, d.r * 1.6, 0, 6.283); trx.fill();
        trx.globalCompositeOperation = "source-over";
      } else if (kind === "ripple") {
        trx.strokeStyle = "rgba(" + ACC + "," + d.life * 0.8 + ")"; trx.lineWidth = 1.5 * d.life + 0.5;
        trx.beginPath(); trx.arc(d.x, d.y, d.r, 0, 6.283); trx.stroke();
      } else if (kind === "stardust") {
        var tw = 0.5 + Math.abs(Math.sin(d.rot * 3)) * 0.5;
        trx.fillStyle = "rgba(" + (i % 3 ? FG : ACC) + "," + d.life * tw + ")";
        trx.beginPath(); trx.arc(d.x, d.y, d.r, 0, 6.283); trx.fill();
      } else if (kind === "confetti") {
        trx.save(); trx.translate(d.x, d.y); trx.rotate(d.rot); trx.scale(1, Math.cos(d.rot * 2));
        trx.fillStyle = "rgba(" + d.c + "," + Math.min(1, d.life * 1.5) + ")"; trx.fillRect(-3, -4.5, 6, 9);
        trx.restore();
      }
    }
  }

  // ---------- 3D tilt (buttons) ----------
  // Link rows and social buttons lean toward the mouse, with a soft shine where it points.
  var TILT_SEL = "#menu-links .row, .hub-socials a, .sub-locker .btn";
  var tilted = null;
  function untilt(el) {
    if (!el) return;
    el.classList.remove("tilting");
    el.style.removeProperty("--rx"); el.style.removeProperty("--ry");
  }
  addEventListener("pointermove", function (e) {
    if (!cfg.tilt || touch || reduced) return;
    var el = e.target.closest && e.target.closest(TILT_SEL);
    if (el !== tilted) { untilt(tilted); tilted = el; }
    if (!el) return;
    var r = el.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    // Wide rows tilt less sideways than small square buttons.
    var maxY = r.width > 160 ? 7 : 16, maxX = r.width > 160 ? 9 : 16;
    el.style.setProperty("--ry", ((x - 0.5) * maxY).toFixed(2) + "deg");
    el.style.setProperty("--rx", ((0.5 - y) * maxX).toFixed(2) + "deg");
    el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
    el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    el.classList.add("tilting");
  }, { passive: true });
  document.addEventListener("pointerleave", function () { untilt(tilted); tilted = null; });
  function applyTilt() {
    document.body.classList.toggle("tilt-btns", !!cfg.tilt);
    if (!cfg.tilt) { untilt(tilted); tilted = null; }
  }

  // ---------- loop ----------
  var running = false;
  function active() { return cfg.particles !== "none" || cfg.trail !== "none"; }
  function frame(t) {
    if (!active() || document.hidden) { running = false; bgx.clearRect(0, 0, W, H); trx.clearRect(0, 0, W, H); return; }
    drawBg(t); drawTrail();
    requestAnimationFrame(frame);
  }
  function start() { if (!running && active() && !reduced) { running = true; requestAnimationFrame(frame); } }
  document.addEventListener("visibilitychange", start);

  // ---------- editor preview: live changes ----------
  addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== "stripes-preview") return;
    var t = e.data.theme || {};
    var reseed = t.particles && t.particles !== cfg.particles;
    if (t.particles) cfg.particles = t.particles;
    if (t.trail) cfg.trail = t.trail;
    if (typeof t.tilt === "boolean") cfg.tilt = t.tilt;
    if (t.ring) document.body.className = document.body.className.replace(/ring-[a-z]+/, "ring-" + t.ring);
    if (/^#[0-9a-f]{6}$/i.test(t.accent2 || "")) document.documentElement.style.setProperty("--accent2", t.accent2);
    if (t.rowStyle) document.body.className = document.body.className.replace(/rows-[a-z]+/, "rows-" + t.rowStyle);
    if (reseed) { bgx.clearRect(0, 0, W, H); seed(); }
    applyTilt();
    start();
  });

  // ---------- editor preview: click a part of the page to edit it ----------
  if (window.parent !== window && /[?&]preview=/.test(location.search)) {
    var JUMPS = [
      [".avatar-wrap", "profile", "#set-avatar"],
      [".hub-badges", "profile", "#set-badges"],
      [".hub-banner", "profile", "#set-banner"],
      [".hub-info", "profile", "#set-info"],
      [".hero-title, .hub-handle", "appearance", "#set-text"],
      [".hub-type", "profile", "#set-type"],
      [".hub-bio", "profile", "#set-bio textarea"],
      [".hub-socials, #menu-links, .search", "links", "#set-list"],
      [".music-toggle, .dock", "music", "#set-songs"],
      [".custom-zone", "code", ""],
    ];
    var hint = document.createElement("style");
    hint.textContent = ".avatar-wrap,.hub-badges,.hub-banner,.hub-info,.hero-title,.hub-type,.hub-bio,.hub-socials,#menu-links .row{cursor:pointer}" +
      ".avatar-wrap:hover,.hub-badges:hover,.hub-banner:hover,.hub-info:hover,.hero-title:hover,.hub-type:hover,.hub-bio:hover,.hub-socials:hover,#menu-links .row:hover{outline:2px dashed color-mix(in srgb,var(--accent) 70%,transparent);outline-offset:4px;border-radius:12px}";
    document.head.appendChild(hint);
    document.addEventListener("click", function (e) {
      if (!e.target.closest) return;
      var hit = null;
      for (var i = 0; i < JUMPS.length && !hit; i++) if (e.target.closest(JUMPS[i][0])) hit = JUMPS[i];
      if (!hit && e.target.closest("#overlay-screen, .hub-made, .hub-edit, .hub-foot")) return;
      if (!hit) hit = [null, "appearance", "#set-bg"]; // the background
      if (hit[1] !== "music") { e.preventDefault(); e.stopPropagation(); }
      parent.postMessage({ type: "stripes-jump", tab: hit[1], focus: hit[2] }, location.origin);
    }, true);
  }

  // ---------- link click stats (premium pages) ----------
  if (data.track) {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("#menu-links a.row, .hub-socials a");
      if (!a) return;
      var body = JSON.stringify({ u: data.user, url: a.getAttribute("href") });
      if (navigator.sendBeacon) navigator.sendBeacon("/api/click", new Blob([body], { type: "application/json" }));
      else fetch("/api/click", { method: "POST", headers: { "content-type": "application/json" }, body: body, keepalive: true });
    }, true);
  }

  size();
  applyTilt();
  start();
})();
