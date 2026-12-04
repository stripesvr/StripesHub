// Pages with Premium custom code:
//  1. Copies the owner's (already cleaned) HTML out of its <template> into the page.
//  2. Adds a Report button the owner's CSS can't reach: it lives in a closed shadow root, so page
//     styles don't apply inside it, and it is shown as a popover, which puts it in the browser's
//     top layer above anything on the page. The page's safety CSS keeps the host itself visible.
(function () {
  "use strict";
  var tpl = document.getElementById("custom-html");
  var zone = document.querySelector(".custom-zone");
  if (tpl && zone) zone.appendChild(tpl.content.cloneNode(true));

  var data = {};
  try { data = JSON.parse(document.getElementById("pdata").textContent); } catch (e) {}
  var target = data.user || location.pathname.slice(1).split("/")[0];

  var host = document.createElement("div");
  host.id = "sl-safe";
  var root = host.attachShadow({ mode: "closed" });
  root.innerHTML =
    "<style>" +
    ":host{all:initial}" +
    "*{box-sizing:border-box;font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif}" +
    ".pill{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border:1px solid rgba(255,255,255,.22);border-radius:999px;background:rgba(10,10,12,.82);color:#f3f3f5;font-size:12px;font-weight:600;cursor:pointer;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 8px 24px -10px #000}" +
    ".pill:hover{background:rgba(30,30,34,.92)}" +
    ".pill svg{width:13px;height:13px}" +
    ".card{position:fixed;right:0;bottom:40px;width:min(320px,calc(100vw - 28px));padding:16px;border:1px solid rgba(255,255,255,.16);border-radius:14px;background:#141416;color:#f3f3f5;box-shadow:0 24px 60px -20px #000}" +
    ".card[hidden]{display:none}" +
    "b{display:block;margin-bottom:4px;font-size:14px}" +
    "p{margin:0 0 10px;color:#a1a1aa;font-size:12px;line-height:1.45}" +
    "textarea{width:100%;min-height:84px;padding:9px 10px;border:1px solid rgba(255,255,255,.18);border-radius:10px;background:#0b0b0c;color:#f3f3f5;font-size:13px;resize:vertical}" +
    ".row{display:flex;justify-content:flex-end;gap:8px;margin-top:10px}" +
    "button.b{height:32px;padding:0 13px;border-radius:9px;border:1px solid rgba(255,255,255,.18);background:#1d1d20;color:#f3f3f5;font-size:12.5px;font-weight:600;cursor:pointer}" +
    "button.send{background:#dc2626;border-color:#dc2626}" +
    ".msg{min-height:16px;margin:8px 0 0;color:#fca5a5}" +
    "</style>" +
    '<button class="pill" type="button" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 22V4a1 1 0 0 1 1-1h12l-2 5 2 5H5"/></svg>Report</button>' +
    '<div class="card" role="dialog" aria-label="Report this page" hidden>' +
    "<b>Report this page</b><p>This page has its own custom design. If it has hateful, sexual, scary or scam content, or someone's personal info, tell us.</p>" +
    '<textarea maxlength="500" placeholder="What\'s wrong with it?"></textarea>' +
    '<p class="msg" role="status"></p>' +
    '<div class="row"><button class="b cancel" type="button">Cancel</button><button class="b send" type="button">Send report</button></div></div>';

  var pill = root.querySelector(".pill"), card = root.querySelector(".card"), area = root.querySelector("textarea"), msg = root.querySelector(".msg"), send = root.querySelector(".send");
  pill.addEventListener("click", function () { card.hidden = !card.hidden; if (!card.hidden) area.focus(); });
  root.querySelector(".cancel").addEventListener("click", function () { card.hidden = true; });
  send.addEventListener("click", function () {
    var reason = area.value.trim();
    if (reason.length < 3) { msg.textContent = "Say a little more."; return; }
    send.disabled = true;
    fetch("/api/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "profile", target: target, reason: "[custom code] " + reason }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { var e = new Error(d.error || "Couldn't send that. Try again in a moment."); e.fromServer = true; throw e; } }); })
      .then(function () { msg.style.color = "#86efac"; msg.textContent = "Thanks. A moderator will look at it."; area.value = ""; setTimeout(function () { card.hidden = true; msg.textContent = ""; msg.style.color = ""; }, 1800); })
      .catch(function (e) { msg.textContent = e.fromServer ? e.message : "Couldn't send that. Check your connection and try again."; })
      .finally(function () { send.disabled = false; });
  });

  document.body.appendChild(host);
  // Top layer: nothing the page draws can cover it.
  if (host.showPopover) {
    host.setAttribute("popover", "manual");
    try { host.showPopover(); } catch (e) {}
  }
  // If anything removes it, put it back.
  new MutationObserver(function () {
    if (!host.isConnected) {
      document.body.appendChild(host);
      if (host.showPopover) try { host.showPopover(); } catch (e) {}
    }
  }).observe(document.body, { childList: true });
})();
