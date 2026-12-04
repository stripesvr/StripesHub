// Flag buttons on pages and file pages. Uses a small in-page box instead of prompt(),
// which some browsers (and in-app browsers) block.
(function () {
  var box = null;

  function close() {
    if (box) box.remove();
    box = null;
  }

  function open(kind, target) {
    close();
    box = document.createElement("div");
    box.className = "report-box";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Report");
    box.innerHTML =
      '<form class="report-card">' +
      "<b>Report this " + (kind === "file" ? "file" : "page") + "</b>" +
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
      form.querySelector(".report-send").disabled = true;
      fetch("/api/report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: kind, target: target, reason: reason }),
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          msg.textContent = res.error || "Thanks, the report was sent.";
          if (!res.error) setTimeout(close, 1400);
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
    ".report-box{position:fixed;inset:0;z-index:20000;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.6);backdrop-filter:blur(6px)}" +
    ".report-card{display:grid;gap:10px;width:min(420px,100%);padding:20px;border:1px solid rgba(255,255,255,.12);border-radius:18px;background:#141418;color:#e4e4e7;font-family:Inter,system-ui,sans-serif}" +
    ".report-card b{color:#fafafa}" +
    ".report-card textarea{min-height:96px;padding:10px 12px;border:1px solid rgba(255,255,255,.1);border-radius:12px;background:#0d0d10;color:#fafafa;font:inherit;resize:vertical}" +
    ".report-msg{min-height:1.2em;margin:0;font-size:.85rem;color:#a1a1aa}" +
    ".report-actions{display:flex;justify-content:flex-end;gap:8px}" +
    ".report-actions button{height:38px;padding:0 16px;border:1px solid rgba(255,255,255,.12);border-radius:12px;background:#1d1d22;color:#fafafa;font:600 .88rem Inter,system-ui,sans-serif;cursor:pointer}" +
    ".report-actions .report-send{background:#ef4444;border-color:#ef4444;color:#fff}";
  document.head.appendChild(css);
})();
