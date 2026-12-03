// Shared behavior: copy buttons, copy-all, share link, live search, pointer sheen, scroll progress, toast.
(function () {
  var toastEl = null;
  var toastTimer = null;
  var progressEl = document.querySelector(".progress");

  // Background video: one looping rainy-night clip behind every page. It sits outside #app,
  // so it keeps playing across soft navigation. Reduced motion gets the still poster instead.
  (function () {
    if (document.querySelector(".bg-video")) return;
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var el;
    if (still) {
      el = document.createElement("div");
    } else {
      el = document.createElement("video");
      el.muted = true;
      el.loop = true;
      el.autoplay = true;
      el.playsInline = true;
      el.setAttribute("muted", "");
      el.setAttribute("playsinline", "");
      el.preload = "auto";
      el.poster = "assets/video/rain.jpg";
      el.src = "assets/video/rain.mp4";
    }
    el.className = "bg-video";
    el.setAttribute("aria-hidden", "true");
    document.body.insertBefore(el, document.body.firstChild);
  })();

  // Click sound: the same soft tap as the guns.lol profile, on every link, button and row.
  // Decoded once and played through Web Audio so quick taps can overlap.
  (function () {
    var SRC = "assets/audio/click.mp3";
    var VOLUME = 0.5;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ctx = null;
    var buffer = null;
    var loading = false;

    function play() {
      if (!buffer) return;
      var source = ctx.createBufferSource();
      var gain = ctx.createGain();
      source.buffer = buffer;
      source.playbackRate.value = 0.96 + Math.random() * 0.08;
      gain.gain.value = VOLUME;
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start();
    }

    function load() {
      if (loading) return;
      loading = true;
      fetch(SRC)
        .then(function (res) { return res.arrayBuffer(); })
        .then(function (data) {
          return new Promise(function (resolve, reject) { ctx.decodeAudioData(data, resolve, reject); });
        })
        .then(function (decoded) { buffer = decoded; play(); })
        .catch(function () { loading = false; });
    }

    document.addEventListener("pointerdown", function (event) {
      if (event.button) return;
      var target = event.target.closest && event.target.closest("a, button, .row, .intro-overlay, [role='button']");
      if (!target) return;
      if (!ctx) ctx = new AC();
      if (ctx.state === "suspended") ctx.resume();
      if (buffer) play(); else load();
    }, true);
  })();

  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML =
      '<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
    toastEl.appendChild(document.createTextNode(message));
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 1900);
  }

  function copyText(text) {
    if (!navigator.clipboard) {
      return Promise.reject(new Error("Clipboard unavailable"));
    }
    return navigator.clipboard.writeText(text);
  }

  function setLabel(button, label, done) {
    var span = button.querySelector("span");
    if (!span) return;
    span.textContent = label;
    button.classList.toggle("is-done", !!done);
    clearTimeout(button._resetTimer);
    button._resetTimer = setTimeout(function () {
      span.textContent = "Copy";
      button.classList.remove("is-done");
    }, 1600);
  }

  document.addEventListener("click", function (event) {
    var copyBtn = event.target.closest(".btn-copy");
    if (copyBtn) {
      var row = copyBtn.closest(".cmd");
      var code = row && row.querySelector("code");
      if (!code) return;
      copyText(code.textContent.trim()).then(
        function () {
          setLabel(copyBtn, "Copied", true);
          toast("Command copied");
        },
        function () {
          setLabel(copyBtn, "Failed", false);
          toast("Copy failed. Select the text instead.");
        }
      );
      return;
    }

    var allBtn = event.target.closest("[data-copy-all]");
    if (allBtn) {
      var group = document.querySelector(allBtn.getAttribute("data-copy-all"));
      if (!group) return;
      var lines = Array.prototype.map.call(group.querySelectorAll("code"), function (c) {
        return c.textContent.trim();
      });
      copyText(lines.join("\n")).then(
        function () {
          toast("All " + lines.length + " commands copied");
        },
        function () {
          toast("Copy failed. Select the text instead.");
        }
      );
      return;
    }

    // Any element with data-copy-text copies that text. Links keep their default action,
    // so a "download + copy" link still downloads while it copies.
    var textBtn = event.target.closest("[data-copy-text]");
    if (textBtn) {
      copyText(textBtn.getAttribute("data-copy-text")).then(
        function () {
          toast("Copied to clipboard");
        },
        function () {
          toast("Copy failed. Select the text instead.");
        }
      );
      return;
    }

    var linkBtn = event.target.closest("[data-copy-link]");
    if (linkBtn) {
      copyText(window.location.href).then(
        function () {
          toast("Link copied");
        },
        function () {
          toast("Copy failed. Use the address bar instead.");
        }
      );
    }
  });

  // Live search: any input with data-filter filters the elements marked data-search inside its target.
  // Delegated, so it keeps working on pages swapped in by soft navigation.
  function applySearch(input) {
    var items = document.querySelectorAll(input.getAttribute("data-filter") + " [data-search]");
    var empty = document.querySelector("[data-empty]");
    var query = input.value.trim().toLowerCase();
    var shown = 0;
    Array.prototype.forEach.call(items, function (el) {
      var hit = !query || el.getAttribute("data-search").indexOf(query) !== -1;
      el.hidden = !hit;
      if (hit) shown++;
    });
    if (empty) empty.classList.toggle("show", shown === 0);
  }

  document.addEventListener("input", function (event) {
    if (event.target.matches && event.target.matches("[data-filter]")) applySearch(event.target);
  });

  document.addEventListener("keydown", function (event) {
    var active = document.activeElement;
    var typing = active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName);
    if (event.key === "/" && !typing) {
      var search = document.querySelector("[data-filter]");
      if (search) {
        event.preventDefault();
        search.focus();
      }
    } else if (event.key === "Escape" && active && active.matches && active.matches("[data-filter]")) {
      active.value = "";
      applySearch(active);
      active.blur();
    }
  });

  // Scroll progress bar. Looked up on each update, so it follows soft navigation.
  function updateProgress() {
    var bar = document.querySelector(".progress");
    if (!bar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.scrollY / max : 0;
    bar.style.setProperty("--p", Math.min(1, Math.max(0, ratio)).toFixed(4));
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  document.addEventListener("stripes:navigated", updateProgress);
  updateProgress();

  // 3D tilt: buttons, rows, and cards lean toward the mouse. Mouse only; reduced motion stays flat.
  (function () {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var SELECTOR = ".row, .card, .btn";
    var current = null;

    function reset(el) {
      if (!el) return;
      el.style.removeProperty("--tx");
      el.style.removeProperty("--ty");
      if (current === el) current = null;
    }

    // The Meta Quest browser's controller and hand rays do not always report as a mouse,
    // so there every pointer type counts. Elsewhere touch is still left out.
    var QUEST = /OculusBrowser|Quest/i.test(navigator.userAgent);
    var sawPointer = false;

    function tilt(clientX, clientY, target) {
      var el = target && target.closest && target.closest(SELECTOR);
      if (current && current !== el) reset(current);
      if (!el) return;

      current = el;
      var box = el.getBoundingClientRect();
      var tx = ((clientX - box.left) / box.width) * 2 - 1;
      var ty = ((clientY - box.top) / box.height) * 2 - 1;
      el.style.setProperty("--tx", Math.max(-1, Math.min(1, tx)).toFixed(3));
      el.style.setProperty("--ty", Math.max(-1, Math.min(1, ty)).toFixed(3));
    }

    document.addEventListener("pointermove", function (event) {
      if (!QUEST && event.pointerType === "touch") return;
      sawPointer = true;
      tilt(event.clientX, event.clientY, event.target);
    });

    // Fallback for browsers that send mouse events without pointer events.
    document.addEventListener("mousemove", function (event) {
      if (sawPointer) return;
      tilt(event.clientX, event.clientY, event.target);
    });

    // A ray that lifts off (trigger released, hand dropped) leaves the element flat again.
    document.addEventListener("pointerup", function (event) {
      if (event.pointerType !== "mouse") reset(current);
    });
    document.addEventListener("pointercancel", function () {
      reset(current);
    });

    document.documentElement.addEventListener("mouseleave", function () {
      reset(current);
    });
  })();

  // Scroll progress bar.
  if (progressEl) {
    var updateProgress = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? window.scrollY / max : 0;
      progressEl.style.setProperty("--p", Math.min(1, Math.max(0, ratio)).toFixed(4));
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  }
})();
