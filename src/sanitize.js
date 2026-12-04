// Cleans Premium custom HTML and CSS before it is saved.
//
// The rules:
//  - No JavaScript of any kind: no <script>, no on* attributes, no javascript: links. The profile
//    page also sends a Content-Security-Policy that refuses inline scripts, so even something this
//    cleaner missed could not run.
//  - No forms, inputs, iframes, embeds or objects (no fake login boxes, no hidden pages).
//  - Images, videos and CSS url()s may only point at the owner's own stripes.lol uploads. Outside
//    images are how IP loggers grab visitors' addresses, so they are not allowed.
//  - No id or name attributes (they could clash with the page's own elements); use classes.
//  - Links open in a new tab with rel="noopener nofollow ugc", and some kinds of link are refused
//    (see moderation.js).

export const MAX_HTML = 30000;
export const MAX_CSS = 30000;

const ALLOWED = new Set(
  ("a abbr article aside b blockquote br caption center cite code col colgroup dd del details dfn div dl dt em " +
    "figcaption figure footer h1 h2 h3 h4 h5 h6 header hr i img ins kbd li main mark marquee nav ol p pre q s " +
    "section small span strong sub summary sup table tbody td tfoot th thead time tr u ul video").split(" ")
);
// Removed together with everything inside them.
const DROP = new Set(
  ("script style iframe frame frameset object embed applet form input button select textarea option optgroup " +
    "datalist output link meta base svg math template noscript noembed noframes canvas audio source track " +
    "portal xmp plaintext title head dialog slot param picture map area").split(" ")
);
const GLOBAL_ATTRS = new Set(["class", "title", "style", "dir", "lang", "aria-label", "aria-hidden"]);
const TAG_ATTRS = {
  a: ["href"],
  img: ["src", "alt", "width", "height", "loading"],
  video: ["src", "poster", "autoplay", "loop", "muted", "playsinline", "controls", "width", "height"],
  td: ["colspan", "rowspan"],
  th: ["colspan", "rowspan"],
  col: ["span"],
  colgroup: ["span"],
  ol: ["start", "reversed"],
  time: ["datetime"],
  details: ["open"],
  marquee: ["direction", "scrollamount", "behavior", "loop"],
};

const MEDIA = /^\/m\/([A-Za-z0-9]{6,40})$/;

function mediaOk(src, owned) {
  const v = String(src || "").trim();
  if (v.startsWith("/assets/") && !v.includes("..")) return true;
  const m = MEDIA.exec(v);
  return !!(m && owned.has(m[1]));
}

// Checks CSS. Returns { css, problems } where problems are reasons it can't be saved.
export function checkCss(css, owned, { inline = false } = {}) {
  const problems = [];
  const src = String(css || "").replace(/\/\*[\s\S]*?\*\//g, "");
  if (!inline && src.length > MAX_CSS) problems.push(`CSS is longer than ${MAX_CSS.toLocaleString()} characters.`);
  if (src.includes("<")) problems.push("CSS can't contain the < character.");
  if (src.includes("\\")) problems.push("CSS can't contain backslash escapes.");
  if (/@(import|charset|namespace|document|-moz-document|layer)\b/i.test(src)) problems.push("@import, @layer and similar rules aren't allowed.");
  if (/expression\s*\(|behaviou?r\s*:|-moz-binding|javascript:|vbscript:|data:|-webkit-image-set|image\(|element\(/i.test(src)) problems.push("CSS has something that isn't allowed (scripts, data: URLs or element()).");
  const urls = [...src.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)].map((m) => m[2]);
  if (urls.some((u) => !mediaOk(u, owned))) problems.push("CSS url() can only use your own stripes.lol uploads, like url(/m/AbC123xYz0).");
  if (/url\(/i.test(src) && urls.length !== (src.match(/url\(/gi) || []).length) problems.push("A CSS url() couldn't be read.");
  // Flashing faster than about 3 times a second can trigger seizures.
  const anim = [...src.matchAll(/animation(?:-duration)?\s*:([^;}]*)/gi)].map((m) => m[1]);
  for (const a of anim) {
    for (const t of a.matchAll(/(\d*\.?\d+)\s*(ms|s)\b/gi)) {
      const sec = t[2].toLowerCase() === "ms" ? Number(t[1]) / 1000 : Number(t[1]);
      if (sec > 0 && sec < 0.3) { problems.push("Animations faster than 0.3s aren't allowed (flashing can cause seizures)."); break; }
    }
  }
  return { css: src.trim(), problems: [...new Set(problems)] };
}

// Text that CSS puts on the page (content: "..."), for the content checks.
export function cssText(css) {
  return [...String(css || "").matchAll(/content\s*:\s*(['"])(.*?)\1/gi)].map((m) => m[2]).join(" ");
}

// Cleans HTML with Cloudflare's HTMLRewriter. Returns { html, removed, text, links }.
export async function cleanHtml(html, owned) {
  const removed = new Set();
  const links = [];
  const textParts = [];
  let styleProblem = "";
  const rewriter = new HTMLRewriter()
    .onDocument({
      comments(c) { c.remove(); },
      doctype() {},
    })
    .on("*", {
      element(el) {
        const tag = el.tagName.toLowerCase();
        if (DROP.has(tag)) { removed.add(`<${tag}>`); el.remove(); return; }
        if (!ALLOWED.has(tag)) { if (!["html", "body"].includes(tag)) removed.add(`<${tag}>`); el.removeAndKeepContent(); return; }
        const allowed = new Set([...GLOBAL_ATTRS, ...(TAG_ATTRS[tag] || [])]);
        for (const [name, value] of [...el.attributes]) {
          const n = name.toLowerCase();
          if (!allowed.has(n)) {
            el.removeAttribute(name);
            removed.add(n.startsWith("on") ? "event handlers (on…)" : `${n}="…"`);
            continue;
          }
          if (n === "style") {
            // Entities (&#40; …) could hide url( or other tricks from the check, so none are allowed here.
            const r = /&/.test(value) ? { problems: ["Style attributes can't use & entities."] } : checkCss(value, owned, { inline: true });
            if (r.problems.length) { el.removeAttribute(name); styleProblem = r.problems[0]; removed.add('a style="…" that broke the rules'); }
            else textParts.push(cssText(value));
          }
          if (n === "title" || n === "alt" || n === "aria-label") textParts.push(value);
        }
        if (tag === "a") {
          const raw = (el.getAttribute("href") || "").trim();
          const href = raw.replace(/&amp;/g, "&");
          if (raw) {
            const encoded = /&#|&[a-z]+;|\\|[\x00-\x20]/i.test(href); // entities, backslashes or control characters could disguise the real target
            const safeRel = /^\/(?!\/)[\w\-./?=#%&+~]*$/.test(href);
            if (!encoded && (/^(https?:\/\/|mailto:)/i.test(href) || safeRel)) {
              links.push(href);
              if (/^https?:/i.test(href)) {
                el.setAttribute("target", "_blank");
                el.setAttribute("rel", "noopener nofollow ugc");
              }
            } else {
              el.removeAttribute("href");
              removed.add("a link that wasn't http, https or mailto");
            }
          }
        }
        if (tag === "img" || tag === "video") {
          for (const a of tag === "video" ? ["src", "poster"] : ["src"]) {
            const v = el.getAttribute(a);
            if (v != null && !mediaOk(v, owned)) { el.removeAttribute(a); removed.add(`a ${tag} that wasn't one of your uploads`); }
          }
          if (tag === "video") { el.setAttribute("muted", ""); el.setAttribute("playsinline", ""); }
          if (tag === "img") el.setAttribute("loading", "lazy");
        }
      },
      text(t) { textParts.push(t.text); },
    });
  let out = await rewriter.transform(new Response(String(html || ""), { headers: { "content-type": "text/html" } })).text();
  // Stray closing tags of dropped elements (</template>, </script>…) have no element to remove,
  // so take them out here; the page also escapes </template> when it renders.
  out = out.replace(/<\/(?:template|script|style|textarea|title|xmp|plaintext|noscript|iframe|noembed|noframes|svg|math|head|body|html)\b[^>]*>/gi, "");
  return { html: out.trim(), removed: [...removed], text: textParts.join(" ").replace(/\s+/g, " ").trim(), links, styleProblem };
}
