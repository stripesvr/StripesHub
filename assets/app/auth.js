// Login and sign-up forms. Sign-up also solves a small proof-of-work check in the background
// (see src/antispam.js) so scripts can't mass-create accounts.
(function () {
  var form = document.getElementById("auth-form");
  if (!form) return;
  var err = form.querySelector(".form-error");
  var btn = form.querySelector("button[type=submit]");
  var label = btn.textContent;
  var signup = form.dataset.mode === "signup";
  var solved = null, solving = null;

  // Finds a nonce so sha256(challenge + ":" + nonce) starts with `bits` zero bits. Runs in a worker.
  var WORKER = [
    "var K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];",
    "var W=new Int32Array(64);",
    "function h0(s){var l=s.length,n=(((l+8)>>6)+1)*16,w=new Int32Array(n),i,j,t;",
    "for(i=0;i<l;i++)w[i>>2]|=s.charCodeAt(i)<<(24-(i&3)*8);w[l>>2]|=0x80<<(24-(l&3)*8);w[n-1]=l*8;",
    "var H0=0x6a09e667,H1=0xbb67ae85|0,H2=0x3c6ef372,H3=0xa54ff53a|0,H4=0x510e527f,H5=0x9b05688c|0,H6=0x1f83d9ab,H7=0x5be0cd19;",
    "for(j=0;j<n;j+=16){var a=H0,b=H1,c=H2,d=H3,e=H4,f=H5,g=H6,h=H7;",
    "for(t=0;t<64;t++){if(t<16)W[t]=w[j+t];else{var x=W[t-15],y=W[t-2];",
    "W[t]=(W[t-16]+(((x>>>7)|(x<<25))^((x>>>18)|(x<<14))^(x>>>3))+W[t-7]+(((y>>>17)|(y<<15))^((y>>>19)|(y<<13))^(y>>>10)))|0;}",
    "var t1=(h+(((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7)))+((e&f)^(~e&g))+K[t]+W[t])|0;",
    "var t2=((((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10)))+((a&b)^(a&c)^(b&c)))|0;",
    "h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;}",
    "H0=(H0+a)|0;H1=(H1+b)|0;H2=(H2+c)|0;H3=(H3+d)|0;H4=(H4+e)|0;H5=(H5+f)|0;H6=(H6+g)|0;H7=(H7+h)|0;}",
    "return H0>>>0;}",
    "onmessage=function(m){var c=m.data.c+':',shift=32-m.data.bits;for(var i=0;;i++){if((h0(c+i)>>>shift)===0){postMessage(i);return;}}};",
  ].join("\n");

  function solve() {
    if (solving) return solving;
    solving = fetch("/api/signup/challenge", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (ch) {
        return new Promise(function (resolve, reject) {
          var w;
          try { w = new Worker(URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" }))); } catch (e) { reject(e); return; }
          w.onmessage = function (m) { w.terminate(); solved = { pow: ch.challenge, nonce: String(m.data) }; resolve(solved); };
          w.onerror = function (e) { w.terminate(); reject(e); };
          w.postMessage({ c: ch.challenge, bits: ch.bits });
        });
      });
    solving.catch(function () { solving = null; });
    return solving;
  }
  function fresh() { solved = null; solving = null; solve(); }
  if (signup) solve(); // start straight away, so it's done before the form is filled in

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    err.textContent = "";
    var body = { username: form.username.value.trim(), password: form.password.value };
    if (form.claim) body.claim = form.claim.value.trim();
    if (form.website) body.website = form.website.value;
    var ts = form.querySelector("[name='cf-turnstile-response']");
    if (ts) body.turnstile = ts.value;
    btn.disabled = true;
    var ready = Promise.resolve();
    if (signup) {
      if (!solved) btn.textContent = "Checking you're human…";
      ready = solve().then(function (s) { body.pow = s.pow; body.nonce = s.nonce; });
    }
    ready
      .then(function () {
        return fetch("/api/" + form.dataset.mode, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.ok) { location.href = signup ? "/dashboard?new=1" : "/dashboard"; return; }
        err.textContent = res.error || "Something went wrong.";
        if (res.needsClaim && form.querySelector(".claim-code")) form.querySelector(".claim-code").hidden = false;
        if (window.turnstile) window.turnstile.reset();
        if (signup) fresh(); // each check works once
        btn.disabled = false; btn.textContent = label;
      })
      .catch(function () {
        err.textContent = "Couldn't reach the server.";
        if (signup) fresh();
        btn.disabled = false; btn.textContent = label;
      });
  });
})();
