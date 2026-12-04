// Admin: find users, grant premium, ban, reset views, handle reports.
(function () {
  var root = document.getElementById("admin");
  if (!root) return;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function api(method, path, body) {
    return fetch(path, { method: method, headers: body ? { "content-type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || "Failed"); return d; }); });
  }

  root.innerHTML =
    '<section class="panel"><div class="panel-head"><h1>Admin</h1></div>' +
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
  root.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.set) {
      var body = { id: Number(b.dataset.id) };
      body[b.dataset.set] = b.dataset.v === "1";
      api("POST", "/api/admin/user", body).then(users).catch(function (er) { alert(er.message); });
    } else if (b.dataset.resolve) {
      api("POST", "/api/admin/reports/" + b.dataset.resolve, {}).then(reports);
    } else if (b.dataset.delfile && confirm("Delete this file?")) {
      api("DELETE", "/api/admin/files/" + b.dataset.delfile).then(reports).catch(function (er) { alert(er.message); });
    }
  });
  document.getElementById("q").addEventListener("input", function () { clearTimeout(this._t); this._t = setTimeout(users, 250); });
  users();
  reports();
})();
