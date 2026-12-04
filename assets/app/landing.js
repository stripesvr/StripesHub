// Home page: light snow drifting behind the hero, and the profile cards leaning toward the pointer.
(function () {
  "use strict";
  var canvas = document.getElementById("snow");
  if (!canvas || canvas.dataset.on) return;
  canvas.dataset.on = "1";
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var ctx = canvas.getContext("2d");
  var flakes = [], w = 0, h = 0, dpr = Math.min(2, window.devicePixelRatio || 1), raf = 0;

  function size() {
    var r = canvas.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.round(Math.min(140, (w * h) / 9000));
    while (flakes.length < want) flakes.push(flake(true));
    flakes.length = want;
  }
  function flake(anywhere) {
    var z = Math.random();
    return { x: Math.random() * w, y: anywhere ? Math.random() * h : -10, r: 0.6 + z * 1.9, vy: 0.25 + z * 0.9, vx: -0.2 + Math.random() * 0.4, a: 0.25 + z * 0.6, t: Math.random() * 6.28, red: Math.random() < 0.18 };
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.t += 0.01; f.y += f.vy; f.x += f.vx + Math.sin(f.t) * 0.25;
      if (f.y > h + 10 || f.x < -10 || f.x > w + 10) { flakes[i] = flake(false); continue; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.283);
      ctx.fillStyle = f.red ? "rgba(248,113,113," + f.a + ")" : "rgba(255,255,255," + f.a + ")";
      ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  size();
  window.addEventListener("resize", size);
  // Only animate while the hero is on screen.
  new IntersectionObserver(function (e) {
    if (e[0].isIntersecting) { if (!raf) raf = requestAnimationFrame(frame); }
    else { cancelAnimationFrame(raf); raf = 0; }
  }).observe(canvas);

  // Cards lean toward the pointer.
  var hero = document.querySelector(".lx-hero");
  if (hero) hero.addEventListener("pointermove", function (e) {
    var r = hero.getBoundingClientRect();
    hero.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    hero.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  });
})();
