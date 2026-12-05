// Admin: see Premium purchases, find users, grant premium, ban, reset views, handle reports.
(function () {
  var root = document.getElementById("admin");
  if (!root) return;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function api(method, path, body) {
    return fetch(path, { method: method, headers: body ? { "content-type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || "Failed"); return d; }); });
  }

  root.innerHTML =
    '<h1 class="adm-title">Admin</h1>' +
    '<section class="adm-sec"><div class="adm-head"><h2>Purchases</h2><button class="btn btn-sm" id="buy-refresh" type="button">Refresh</button></div>' +
    '<div id="buys"><p class="muted small">Loading purchases…</p></div></section>' +
    '<section class="adm-sec"><div class="adm-head"><h2>Storage</h2></div><div id="store"><p class="muted small">Loading…</p></div></section>' +
    '<section class="adm-sec"><h2>Users</h2>' +
    '<input type="search" id="q" placeholder="Search username or UID"><div id="users" style="margin-top:12px;overflow-x:auto"></div></section>' +
    '<section class="panel"><h2>Open reports</h2><div id="reports"></div></section>';

  function users() {
    api("GET", "/api/admin/users?q=" + encodeURIComponent(document.getElementById("q").value.trim())).then(function (rows) {
      document.getElementById("users").innerHTML =
        '<table class="admin-table"><tr><th>UID</th><th>Name</th><th>Views</th><th>Status</th><th></th></tr>' +
        rows.map(function (u) {
          return "<tr><td>" + u.id + '</td><td><a href="/' + esc(u.username) + '" target="_blank">@' + esc(u.username) + "</a></td><td>" + u.views + "</td><td>" +
            (u.premium ? "premium " : "") + (u.banned ? "banned " : "") + (u.is_admin ? "admin" : "") + "</td><td>" +
            (u.is_admin ? "" :
              '<button class="btn btn-sm" data-id="' + u.id + '" data-set="premium" data-v="' + (u.premium ? 0 : 1) + '">' + (u.premium ? "Remove premium" : "Give premium") + "</button> " +
              '<button class="btn btn-sm btn-danger" data-id="' + u.id + '" data-set="banned" data-v="' + (u.banned ? 0 : 1) + '">' + (u.banned ? "Unban" : "Ban") + "</button> " +
              '<button class="btn btn-sm" data-id="' + u.id + '" data-set="resetViews" data-v="1">Reset views</button>') +
            "</td></tr>";
        }).join("") + "</table>";
    });
  }
  function money(cents) { return "$" + (Number(cents || 0) / 100).toFixed(2); }
  // Square purchases are stored as "square:<payment id>"; older ones are Stripe checkout ids.
  function payLink(id) {
    id = String(id || "");
    if (id.indexOf("square:") === 0) {
      var pid = id.slice(7);
      return '<a class="btn btn-sm" href="https://app.squareup.com/dashboard/sales/transactions" target="_blank" rel="noopener noreferrer" title="Square payment ' + esc(pid) + '">Open in Square</a>';
    }
    return '<a class="btn btn-sm" href="https://dashboard.stripe.com/search?query=' + encodeURIComponent(id) + '" target="_blank" rel="noopener noreferrer">Open in Stripe</a>';
  }
  function when(sec) {
    if (!sec) return "";
    return new Date(sec * 1000).toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }
  function who(row, id) {
    if (!row.username) return '<span class="muted">Deleted account</span> <span class="muted small">UID ' + id + "</span>";
    return '<a href="/' + esc(row.username) + '" target="_blank" rel="noopener">@' + esc(row.username) + '</a> <span class="muted small">UID ' + id + "</span>";
  }
  function purchases() {
    var box = document.getElementById("buys");
    api("GET", "/api/admin/purchases").then(function (d) {
      var t = d.totals || {};
      var html =
        '<div class="adm-stats">' +
        '<div class="stat-card"><b>' + money(t.total) + "</b><span>Earned in total</span></div>" +
        '<div class="stat-card"><b>' + (t.count || 0) + "</b><span>Purchases</span></div>" +
        '<div class="stat-card"><b>' + money(t.month) + "</b><span>This month (" + (t.monthCount || 0) + ")</span></div>" +
        '<div class="stat-card"><b>' + d.granted.length + "</b><span>Given Premium free</span></div>" +
        "</div>" +
        '<p class="muted small adm-note">Amounts are what buyers paid, before fees. Open a purchase in Square (or Stripe, for older ones) to see the buyer’s details, fees or to refund it.</p>';
      if (d.purchases.length) {
        html += '<div class="adm-scroll"><table class="admin-table"><tr><th>Date</th><th>Paid</th><th>Account</th><th>Premium now</th><th></th></tr>' +
          d.purchases.map(function (p) {
            var status = !p.username ? '<span class="muted">—</span>' : p.banned ? '<span class="adm-pill bad">Banned</span>' : p.premium ? '<span class="adm-pill ok">Active</span>' : '<span class="adm-pill bad">Removed</span>';
            return "<tr><td>" + esc(when(p.created_at)) + "</td><td><b>" + money(p.amount) + "</b></td><td>" + who(p, p.user_id) + "</td><td>" + status + "</td>" +
              '<td>' + payLink(p.session_id) + '</td></tr>';
          }).join("") + "</table></div>";
      } else {
        html += '<p class="muted small">No purchases yet. They show up here as soon as a payment is confirmed.</p>';
      }
      if (d.granted.length) {
        html += '<h3 class="adm-sub">Given Premium free</h3><div class="adm-scroll"><table class="admin-table"><tr><th>Since</th><th>Account</th></tr>' +
          d.granted.map(function (g) { return "<tr><td>" + esc(when(g.premium_at)) + "</td><td>" + who(g, g.id) + "</td></tr>"; }).join("") +
          "</table></div>";
      }
      box.innerHTML = html;
    }).catch(function (er) { box.innerHTML = '<p class="muted small">Couldn’t load purchases: ' + esc(er.message) + "</p>"; });
  }
  function reports() {
    api("GET", "/api/admin/reports").then(function (rows) {
      document.getElementById("reports").innerHTML = rows.length
        ? rows.map(function (r) {
            var link = r.kind === "file" ? "/f/" + esc(r.target) : "/" + esc(r.target);
            return '<div class="file-item"><div><div class="fname"><a href="' + link + '" target="_blank">' + esc(r.kind) + ": " + esc(r.target) + '</a></div><div class="muted small">' + esc(r.reason) + "</div></div>" +
              '<div class="file-actions">' + (r.kind === "file" ? '<button class="btn btn-sm btn-danger" data-delfile="' + esc(r.target) + '">Delete file</button>' : "") +
              '<button class="btn btn-sm" data-resolve="' + r.id + '">Done</button></div></div>';
          }).join("")
        : '<p class="muted small">No open reports.</p>';
    });
  }
  // Copying files from KV to R2. Copies only: nothing in KV is changed or deleted, and every
  // file keeps its address, so profiles keep working the whole time.
  function gb(b) { return (Number(b || 0) / 1073741824).toFixed(2) + " GB"; }
  function storage(note) {
    api("GET", "/api/admin/storage").then(function (s) {
      var left = s.files - s.copied;
      var html = '<div class="adm-stats">' +
        '<div class="stat-card"><b>' + (s.r2 ? "R2" : "KV") + "</b><span>New uploads go to</span></div>" +
        '<div class="stat-card"><b>' + gb(s.bytes) + "</b><span>" + s.files + " files stored</span></div>" +
        '<div class="stat-card"><b>' + (s.r2 ? s.copied + " / " + s.files : "—") + "</b><span>Copied to R2 (" + gb(s.copiedBytes) + ")</span></div>" +
        "</div>";
      if (!s.r2) html += '<p class="muted small adm-note">R2 isn’t connected, so files are still in KV only.</p>';
      else {
        html += '<p class="muted small adm-note">Copying keeps every file in KV as a backup and doesn’t change any profile. Files not copied yet are still read from KV.' +
          (s.broken ? " " + s.broken + " file(s) had no data in KV to copy (they were already broken)." : "") + "</p>" +
          (left ? '<p class="muted small">' + left + " file(s) not copied yet.</p>" : "") +
          '<p><button class="btn btn-sm" id="r2-check" type="button"' + (s.copied ? "" : " disabled") + ">Check copies</button></p>";
      }
      if (note) html += '<p class="small" id="r2-note">' + note + "</p>";
      document.getElementById("store").innerHTML = html;
    }).catch(function (er) { document.getElementById("store").innerHTML = '<p class="muted small">Couldn’t load storage: ' + esc(er.message) + "</p>"; });
  }
  function checkAll(btn) {
    btn.disabled = true;
    var bad = [], checked = 0;
    (function step(offset) {
      api("GET", "/api/admin/storage/check?offset=" + offset).then(function (r) {
        checked += r.checked; bad = bad.concat(r.bad);
        btn.textContent = "Checking… " + checked;
        if (r.next != null) step(r.next);
        else storage(bad.length ? "Problems: " + esc(bad.slice(0, 20).join("; ")) : "All " + checked + " copied files are in R2 at the right size.");
      }).catch(function (er) { storage("Check stopped: " + esc(er.message)); });
    })(0);
  }
  root.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.id === "buy-refresh") { purchases(); return; }
    if (b.id === "r2-check") { checkAll(b); return; }
    if (b.dataset.set) {
      // Anything that takes something away from an account asks first: one slip should not ban someone.
      var row = b.closest("tr"), cell = row && row.children[1];
      var who = cell ? cell.textContent.trim() : "this account";
      var ask = b.dataset.set === "resetViews" ? "Reset all views for " + who + "? This cannot be undone."
        : b.dataset.set === "banned" && b.dataset.v === "1" ? "Ban " + who + "? Their page goes offline until you unban them."
        : b.dataset.set === "premium" && b.dataset.v !== "1" ? "Remove Premium from " + who + "?" : "";
      if (ask && !confirm(ask)) return;
      var body = { id: Number(b.dataset.id) };
      body[b.dataset.set] = b.dataset.v === "1";
      api("POST", "/api/admin/user", body).then(function () { users(); purchases(); }).catch(function (er) { alert(er.message); });
    } else if (b.dataset.resolve) {
      api("POST", "/api/admin/reports/" + b.dataset.resolve, {}).then(reports);
    } else if (b.dataset.delfile && confirm("Delete this file?")) {
      api("DELETE", "/api/admin/files/" + b.dataset.delfile).then(reports).catch(function (er) { alert(er.message); });
    }
  });
  document.getElementById("q").addEventListener("input", function () { clearTimeout(this._t); this._t = setTimeout(users, 250); });
  purchases();
  storage();
  users();
  reports();
})();
