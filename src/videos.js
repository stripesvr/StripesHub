// Premium video library: search Pixabay's free videos and use one as a page background.
//
// Pixabay asks API users to cache searches for 24 hours and not to link straight to their
// files, so searches are cached and a chosen video is copied into the owner's own storage
// (the same chunked storage as uploads) before it becomes their background.
// The API key is a Worker secret: `npx wrangler secret put PIXABAY_KEY`.

const API = "https://pixabay.com/api/videos/";
const DAY = 86400;
const MAX_BYTES = 80 * 1024 * 1024; // a background video never needs more than this
const ORDERS = new Set(["popular", "latest"]);
const CATEGORIES = new Set(["backgrounds", "nature", "science", "places", "animals", "travel", "buildings", "computer", "music", "industry"]);

function base(env) {
  return env.PIXABAY_API || API;
}

export function libraryReady(env) {
  return !!env.PIXABAY_KEY;
}

// One call to Pixabay, cached for a day. The cache key leaves the API key out.
async function pixabay(env, params) {
  const qs = new URLSearchParams(params);
  const cacheKey = new Request("https://pixabay-cache.stripes.lol/videos?" + qs.toString());
  const cache = typeof caches !== "undefined" ? caches.default : null;
  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) return hit.json();
  }
  qs.set("key", env.PIXABAY_KEY);
  const res = await fetch(base(env) + "?" + qs.toString(), { headers: { accept: "application/json" } });
  if (res.status === 429) throw Object.assign(new Error("The video library is busy. Try again in a minute."), { status: 429 });
  if (!res.ok) throw Object.assign(new Error("The video library isn't answering right now. Try again soon."), { status: 502 });
  const data = await res.json();
  if (cache) await cache.put(cacheKey, new Response(JSON.stringify(data), { headers: { "content-type": "application/json", "cache-control": `public, max-age=${DAY}` } }));
  return data;
}

function pick(hit) {
  const v = hit.videos || {};
  // Backgrounds are seen full-screen, so prefer HD (medium is usually 1280 wide), then smaller.
  return [v.medium, v.small, v.tiny].find((x) => x && x.url && (!x.size || x.size <= MAX_BYTES)) || null;
}

function slim(hit) {
  const v = hit.videos || {};
  const thumb = (v.small && v.small.thumbnail) || (v.tiny && v.tiny.thumbnail) || (v.medium && v.medium.thumbnail) || "";
  return {
    id: Number(hit.id) || 0,
    tags: String(hit.tags || "").slice(0, 120),
    duration: hit.duration || 0,
    user: String(hit.user || "").slice(0, 60),
    page: hit.pageURL || "",
    thumb,
    preview: (v.tiny && v.tiny.url) || (v.small && v.small.url) || "",
    width: (v.medium && v.medium.width) || (v.small && v.small.width) || 0,
  };
}

export async function searchVideos(env, url) {
  const q = String(url.searchParams.get("q") || "").replace(/\s+/g, " ").trim().slice(0, 90);
  const page = Math.min(20, Math.max(1, Math.floor(Number(url.searchParams.get("page")) || 1)));
  const order = ORDERS.has(url.searchParams.get("order")) ? url.searchParams.get("order") : "popular";
  const cat = CATEGORIES.has(url.searchParams.get("category")) ? url.searchParams.get("category") : "";
  const params = { safesearch: "true", per_page: "24", page: String(page), order, video_type: "all" };
  if (q) params.q = q;
  if (cat) params.category = cat;
  const data = await pixabay(env, params);
  const hits = (data.hits || []).filter(pick).map(slim);
  return { videos: hits, page, more: page * 24 < Math.min(500, Number(data.totalHits) || 0), total: Number(data.totalHits) || 0 };
}

// Find the video, copy it into storage in CHUNK-sized pieces and return what was stored.
// `room` is how many bytes the account has left; `put` writes one chunk.
export async function fetchVideo(env, id, room, chunk, put, newId) {
  const data = await pixabay(env, { id: String(id) });
  const hit = (data.hits || [])[0];
  const file = hit && pick(hit);
  if (!file) throw Object.assign(new Error("That video isn't available any more. Pick another one."), { status: 404 });
  const res = await fetch(file.url);
  if (!res.ok || !res.body) throw Object.assign(new Error("Couldn't download that video. Try another one."), { status: 502 });
  const announced = Number(res.headers.get("content-length")) || file.size || 0;
  if (announced > MAX_BYTES) throw Object.assign(new Error("That video is too big to use as a background. Pick another one."), { status: 413 });
  if (announced > room) throw Object.assign(new Error(`Not enough space for this video (${Math.ceil(announced / 1048576)} MB). Delete some files first.`), { status: 413 });

  const fid = newId();
  const reader = res.body.getReader();
  let buf = new Uint8Array(Math.min(chunk, Math.max(announced, 1024 * 1024)));
  let fill = 0, n = 0, total = 0;
  const flush = async () => {
    if (!fill) return;
    await put(`f/${fid}/${n}`, buf.slice(0, fill));
    n += 1; fill = 0;
  };
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BYTES || total > room) throw Object.assign(new Error("That video is too big to use. Pick another one."), { status: 413 });
      let off = 0;
      while (off < value.byteLength) {
        if (fill === buf.length) {
          if (buf.length < chunk) { const big = new Uint8Array(chunk); big.set(buf.subarray(0, fill)); buf = big; }
          else await flush();
        }
        const take = Math.min(buf.length - fill, value.byteLength - off);
        buf.set(value.subarray(off, off + take), fill);
        fill += take; off += take;
      }
    }
    await flush();
  } catch (e) {
    try { await reader.cancel(); } catch {}
    e.partial = { fid, chunks: n + 1 };
    throw e;
  }
  if (!total) throw Object.assign(new Error("Couldn't download that video. Try another one."), { status: 502 });
  const credit = hit.user ? `Video by ${String(hit.user).slice(0, 40)} on Pixabay` : "Video from Pixabay";
  return { id: fid, size: total, chunks: n, name: credit };
}
