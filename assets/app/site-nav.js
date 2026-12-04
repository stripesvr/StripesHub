// Main site: moving between the home page, leaderboard, pricing, rules, log in and sign up
// swaps the page in place with a short animation instead of loading a new one. The address bar
// stays where it is; the back button still steps back through what you opened.
(function () {
  "use strict";
  if (window.__stripesNav) return;
  window.__stripesNav = true;

  var PAGES = /^\/(leaderboard|pricing|premium|terms|login|signup)?$/;
  var cache = {};
  var current = location.pathname + location.search;

  function target(a) {
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return null;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#") return null;
    var u = new URL(href, location.href);
    if (u.origin !== location.origin || !PAGES.test(u.pathname)) return null;
    if (u.hash && u.pathname === location.pathname) return null;
    return u.pathname + u.search;
  }

  function load(path) {
    if (cache[path]) return cache[path];
    var p = fetch(path, { credentials: "same-origin", headers: { "x-stripes-nav": "1" } }).then(function (r) {
      if (!r.ok || r.redirected) throw new Error("full load");
      return r.text();
    }).then(function (html) { return new DOMParser().parseFromString(html, "text/html"); });
    // Pages change (leaderboard numbers, logged-in state), so keep a fetched copy only briefly.
    cache[path] = p;
    setTimeout(function () { if (cache[path] === p) delete cache[path]; }, 15000);
    p.catch(function () { delete cache[path]; });
    return p;
  }

  function runScripts(doc) {
    doc.querySelectorAll("script[src]").forEach(function (old) {
      var src = old.getAttribute("src");
      if (/site-nav\.js/.test(src)) return;
      var s = document.createElement("script");
      s.src = src + (src.indexOf("?") === -1 ? "?" : "&") + "r=" + Date.now();
      document.body.appendChild(s);
    });
  }

  function apply(doc, path) {
    // Turnstile and other head scripts only exist on some pages: fall back to a full load.
    if (doc.querySelector('head script[src*="turnstile"]')) { location.href = path; return; }
    document.title = doc.title;
    document.body.className = doc.body.className;
    Array.prototype.slice.call(document.body.childNodes).forEach(function (n) { if (!(n.tagName === "SCRIPT" && /site-nav\.js/.test(n.src))) n.remove(); });
    Array.prototype.slice.call(doc.body.childNodes).forEach(function (n) { if (n.tagName !== "SCRIPT") document.body.appendChild(document.importNode(n, true)); });
    runScripts(doc);
    current = path;
    window.scrollTo(0, 0);
  }

  function go(path, push) {
    document.documentElement.classList.add("nav-busy");
    return load(path).then(function (doc) {
      document.documentElement.classList.remove("nav-busy");
      var run = function () { apply(doc, path); };
      if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(run);
      else run();
      if (push) history.pushState({ stripesPage: path }, "", location.href);
    }).catch(function () { location.href = path; });
  }

  if (!history.state || !history.state.stripesPage) history.replaceState({ stripesPage: current }, "", location.href);

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    var path = target(a);
    if (!path) return;
    e.preventDefault();
    var href = a.getAttribute("href") || "", hash = (href.match(/#([\w-]+)$/) || [])[1];
    // The address bar does not change, so remember that this visit is about Premium.
    if (/[?&]next=premium/.test(href)) { try { sessionStorage.setItem("stripes_next", "premium"); } catch (err) {} }
    // moving on to any other page drops that intent
    else if (!/^\/(login|signup)(\?|$)/.test(path)) { try { sessionStorage.removeItem("stripes_next"); } catch (err) {} }
    if (path === current) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    go(path, true).then(function () {
      if (!hash) return;
      // a link to a part of the page (like the comparison table) ends up there, not at the top
      setTimeout(function () { var t = document.getElementById(hash); if (t) t.scrollIntoView({ block: "start" }); }, 380);
    });
  });

  // The claim form on the home page ("stripes.lol/<name>" → sign up) also stays in place.
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || (f.getAttribute("method") || "get").toLowerCase() !== "get") return;
    var u = new URL(f.getAttribute("action") || location.pathname, location.href);
    if (u.origin !== location.origin || !PAGES.test(u.pathname)) return;
    e.preventDefault();
    go(u.pathname + "?" + new URLSearchParams(new FormData(f)).toString(), true);
  });

  document.addEventListener("pointerover", function (e) {
    var path = target(e.target.closest && e.target.closest("a[href]"));
    if (path && path !== current) load(path).catch(function () {});
  });

  window.addEventListener("popstate", function (e) {
    if (e.state && e.state.stripesPage && e.state.stripesPage !== current) go(e.state.stripesPage, false);
  });
})();
