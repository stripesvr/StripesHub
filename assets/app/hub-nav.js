// Profile pages: links to the site's sub pages (/iistupid.html, /stripesadb.html, …) open inside
// this page instead of loading a new one. The address bar stays on stripes.lol/<name>, the music
// keeps playing, and the browser's back button returns to the links.
(function () {
  "use strict";
  var page = document.querySelector("#site-content .page");
  if (!page) return;
  var home = location.pathname; // e.g. /stripes
  var homeTitle = document.title;
  var view = document.createElement("section");
  view.className = "subview";
  view.hidden = true;
  page.appendChild(view);
  var cache = {};
  var ALLOWED_SCRIPTS = /\/assets\/js\/(site|cursor|player)\.js$/;

  function isSubPage(a) {
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return false;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#") return false;
    var u = new URL(href, location.href);
    return u.origin === location.origin && /^\/[a-z0-9_-]+\.html$/i.test(u.pathname);
  }
  function isHome(a) {
    if (!a || !a.getAttribute("href")) return false;
    var u = new URL(a.getAttribute("href"), location.href);
    return u.origin === location.origin && (u.pathname === home || u.pathname === "/index.html" || u.pathname === "/mods");
  }

  // Fetches a sub page and keeps only its title and content. Pages with their own scripts
  // (tools like the builder) can't be shown in place, so they open normally.
  function load(url) {
    if (cache[url]) return Promise.resolve(cache[url]);
    var abs = new URL(url, location.href).href; // relative paths inside the page resolve against this
    return fetch(abs, { credentials: "same-origin" }).then(function (r) {
      if (!r.ok) throw new Error("bad status");
      return r.text();
    }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, "text/html");
      var scripts = Array.prototype.slice.call(doc.querySelectorAll("script"));
      if (scripts.some(function (s) { return !s.src || !ALLOWED_SCRIPTS.test(new URL(s.getAttribute("src"), abs).pathname); })) return null;
      var header = doc.querySelector(".header"), main = doc.querySelector("main");
      if (!main) return null;
      [header, main].forEach(function (root) {
        if (!root) return;
        root.querySelectorAll("[href],[src]").forEach(function (el) {
          ["href", "src"].forEach(function (attr) {
            var v = el.getAttribute(attr);
            if (v && v.charAt(0) !== "#" && !/^(mailto|tel|javascript):/i.test(v)) el.setAttribute(attr, new URL(v, abs).href.replace(location.origin, ""));
          });
        });
      });
      var out = { title: doc.title, header: header ? header.innerHTML : "", main: main.innerHTML };
      cache[url] = out;
      return out;
    });
  }

  var BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>';

  function swap(fn) {
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(fn);
    else fn();
  }

  function show(url, push) {
    page.classList.add("sub-loading");
    return load(url).then(function (data) {
      page.classList.remove("sub-loading");
      if (!data) { location.href = url; return; }
      swap(function () {
        view.innerHTML =
          '<button class="sub-back" type="button">' + BACK + "<span>Back</span></button>" +
          '<header class="header sub-head">' + data.header + "</header><div class=\"sub-main\">" + data.main + "</div>";
        view.hidden = false;
        page.classList.add("in-sub");
        document.title = (data.title || "stripes.lol") + " · " + homeTitle.split(" · ").pop();
        view.querySelector(".sub-back").addEventListener("click", function () { history.back(); });
      });
      if (push) history.pushState({ stripesSub: url }, "", location.href);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }).catch(function () {
      page.classList.remove("sub-loading");
      location.href = url;
    });
  }

  function back() {
    swap(function () {
      page.classList.remove("in-sub");
      view.hidden = true;
      view.innerHTML = "";
      document.title = homeTitle;
    });
  }

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    if (isSubPage(a)) { e.preventDefault(); show(new URL(a.getAttribute("href"), location.href).pathname, true); return; }
    if (page.classList.contains("in-sub") && isHome(a)) { e.preventDefault(); history.back(); }
  });

  // Hovering a link starts loading it, so the switch is instant.
  document.addEventListener("pointerover", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (a && isSubPage(a)) load(new URL(a.getAttribute("href"), location.href).pathname).catch(function () {});
  });

  window.addEventListener("popstate", function (e) {
    if (e.state && e.state.stripesSub) show(e.state.stripesSub, false);
    else if (page.classList.contains("in-sub")) back();
  });
})();
