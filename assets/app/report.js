// Flag buttons on pages and file pages. Uses a small in-page box instead of prompt(),
// which some browsers (and in-app browsers) block.
(function () {
  var box = null, opener = null;

  function close() {
    if (!box) return;
    box.remove();
    box = null;
    if (opener && opener.focus && document.body.contains(opener)) opener.focus({ preventScroll: true });
    opener = null;
  }

  function open(kind, target) {
    close();
    opener = document.activeElement;
    box = document.createElement("div");
    box.className = "report-box";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Report");
    box.setAttribute("aria-modal", "true");
    // Tab goes round the three controls instead of out to the page behind.
    box.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = box.querySelectorAll("textarea, button:not([disabled])");
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    box.innerHTML =
      '<form class="report-card">' +
      "<b>Report this " + (kind === "file" ? "file" : "page") + "</b>" +
      '<p class="report-hint">Tell us what breaks the rules. Only the stripes.lol team sees this.</p>' +
      '<textarea maxlength="500" required placeholder="What\'s wrong with it?"></textarea>' +
      '<p class="report-msg" role="status"></p>' +
      '<div class="report-actions"><button type="button" class="report-cancel">Cancel</button><button type="submit" class="report-send">Send report</button></div>' +
      "</form>";
    document.body.appendChild(box);
    var form = box.querySelector("form");
    var area = box.querySelector("textarea");
    var msg = box.querySelector(".report-msg");
    area.focus();
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    box.querySelector(".report-cancel").addEventListener("click", close);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var reason = area.value.trim();
      if (reason.length < 3) { msg.textContent = "Say a little more."; return; }
      area.focus(); // a button that gets disabled drops focus to the page behind
      form.querySelector(".report-send").disabled = true;
      var mine = box;
      fetch("/api/report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: kind, target: target, reason: reason }),
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          msg.textContent = res.error || "Thanks, the report was sent.";
          if (!res.error) setTimeout(function () { if (box === mine) close(); }, 1400);
          else form.querySelector(".report-send").disabled = false;
        })
        .catch(function () { msg.textContent = "Couldn't send it. Try again later."; form.querySelector(".report-send").disabled = false; });
    });
  }

  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".report");
    if (b) open(b.dataset.kind, b.dataset.target);
  });

  var css = document.createElement("style");
  css.textContent =
    ".report-box{position:fixed;inset:0;z-index:20000;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.66);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}" +
    ".report-card{display:grid;gap:14px;width:min(460px,100%);padding:28px;border:1px solid rgba(255,255,255,.12);border-radius:22px;background:#141418;color:#e4e4e7;font-family:Outfit,Inter,system-ui,sans-serif;box-shadow:0 30px 80px -30px #000}" +
    ".report-card b{color:#fafafa;font-size:1.2rem;font-weight:600;letter-spacing:-.01em}" +
    ".report-hint{margin:-8px 0 2px;color:#a1a1aa;font-size:.9rem;line-height:1.5}" +
    ".report-card textarea{min-height:124px;padding:14px 16px;border:1px solid rgba(255,255,255,.1);border-radius:14px;background:#0d0d10;color:#fafafa;font:inherit;font-size:.94rem;line-height:1.5;resize:vertical;outline:none;transition:border-color .2s,box-shadow .2s}" +
    ".report-card textarea:focus{border-color:rgba(239,68,68,.6);box-shadow:0 0 0 4px rgba(239,68,68,.12)}" +
    ".report-msg{margin:0;font-size:.9rem;color:#a1a1aa}" +
    ".report-msg:empty{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}" +
    ".report-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:4px}" +
    ".report-actions button{height:44px;padding:0 20px;border:1px solid rgba(255,255,255,.12);border-radius:12px;background:#1d1d22;color:#fafafa;font:600 .94rem Outfit,Inter,system-ui,sans-serif;cursor:pointer;transition:background .15s,filter .15s}" +
    ".report-actions button:hover{background:#26262c}" +
    ".report-actions .report-send{background:#ef4444;border-color:#ef4444;color:#fff}" +
    ".report-actions .report-send:hover{background:#ef4444;filter:brightness(1.1)}" +
    ".report-actions button:disabled{opacity:.6;cursor:default}" +
    "@media (max-width:480px){.report-card{padding:22px}.report-actions button{flex:1}}";
  document.head.appendChild(css);
})();
