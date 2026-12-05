// "Get premium" button: asks the server for a checkout page (Square, or Stripe as a fallback) and goes there.
(function () {
  var buy = document.getElementById("buy");
  if (!buy) return;
  var err = buy.parentElement.querySelector(".form-error");
  buy.addEventListener("click", function () {
    buy.disabled = true;
    fetch("/api/premium/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.url) location.href = res.url;
        else { err.textContent = res.error || "We couldn't open checkout just now. Nothing has been charged. Try again in a minute."; buy.disabled = false; }
      })
      .catch(function () { err.textContent = "Couldn't reach the server."; buy.disabled = false; });
  });
})();
