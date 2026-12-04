// Motion for the public pages: scroll reveals, counting numbers, a glow that follows the
// pointer on cards, and a gentle tilt on the hero screenshots. Reduced motion turns it all off.
(function () {
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = document.querySelectorAll(".reveal");
  if (still || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
    return;
  }

  // Count a number up from 0 when it scrolls into view.
  function countUp(el) {
    var target = Number(el.getAttribute("data-count")) || 0;
    if (!target) return;
    var start = performance.now(), dur = Math.min(1600, 500 + target * 2);
    function frame(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-US");
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll("[data-count]").forEach(countUp);
      if (e.target.hasAttribute("data-count")) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  items.forEach(function (el, i) {
    if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", (i % 6) * 70 + "ms");
    io.observe(el);
  });

  // Page-wide listeners only once (site-nav.js runs this file again after each page swap).
  if (window.__stripesFx) return;
  window.__stripesFx = true;

  // Cards light up where the pointer is.
  document.addEventListener("pointermove", function (e) {
    var card = e.target.closest && e.target.closest(".stat-card, .plan, .trow, .card, .lp-tile");
    if (!card) return;
    var r = card.getBoundingClientRect();
    card.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
    card.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
  });

  // Hero screenshots lean toward the pointer.
  window.addEventListener("pointermove", function (e) {
    var shots = document.getElementById("shots");
    if (shots) {
      var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      shots.style.setProperty("--px", x.toFixed(3));
      shots.style.setProperty("--py", y.toFixed(3));
    }
  }, { passive: true });
})();
