// Uploaded files live in R2 when a FILES bucket is bound, otherwise in Workers KV.
// While files are being copied from KV to R2, every read tries R2 first and falls back to KV,
// so nothing goes missing mid-copy. KV copies are kept as a backup until removed on purpose.
//
// Files are stored in chunks (f/<id>/0, f/<id>/1, …) so a single file can be any size up to
// the account's storage: KV caps one value at 25 MB and a Worker request body at 100 MB, so
// the browser sends the file in CHUNK-sized pieces and downloads stream them back in order.
// Files uploaded before chunking (chunks = 0) are a single value at f/<id>.

const MB = 1024 * 1024;
export const CHUNK = 20 * MB;
export const STORAGE_PER_ACCOUNT = 1024 * MB; // 1 GB on the free plan, no per-file limit
export const STORAGE_PREMIUM = 5 * 1024 * MB; // 5 GB with Premium

export function usingR2(env) {
  return !!env.FILES;
}

export function limits(env, premium) {
  return {
    total: premium ? STORAGE_PREMIUM : STORAGE_PER_ACCOUNT,
    perFile: premium ? STORAGE_PREMIUM : STORAGE_PER_ACCOUNT,
    chunk: CHUNK,
    links: premium ? 25 : 12,
  };
}

export async function put(env, key, body, type) {
  if (usingR2(env)) await env.FILES.put(key, body, { httpMetadata: { contentType: type } });
  else await env.FILES_KV.put(key, body, { metadata: { type } });
}

export async function get(env, key) {
  if (usingR2(env)) {
    const obj = await env.FILES.get(key);
    if (obj) return obj.body;
    if (!env.FILES_KV) return null;
  }
  return env.FILES_KV.get(key, { type: "stream" });
}

// Deletes from both stores, so a file removed during the KV -> R2 copy doesn't linger in either.
export async function remove(env, key) {
  if (usingR2(env)) await env.FILES.delete(key);
  if (env.FILES_KV) await env.FILES_KV.delete(key);
}

function chunkKeys(file) {
  if (!file.chunks) return [`f/${file.id}`];
  return Array.from({ length: file.chunks }, (_, n) => `f/${file.id}/${n}`);
}

// Bytes start..end (inclusive) of a file, for HTTP Range requests. Videos need these: browsers
// jump to the end of an MP4 for its index and seek around while looping, and without ranges a
// 100 MB background has to download completely before it shows. Returns at most one stored
// chunk, so the reply may be shorter than asked; browsers then ask for the rest.
export async function readRange(env, file, start, end) {
  const keys = chunkKeys(file);
  const per = file.chunks ? CHUNK : file.size;
  const n = Math.min(keys.length - 1, Math.floor(start / per));
  const chunkStart = n * per;
  const chunkEnd = Math.min(file.size, chunkStart + per) - 1;
  end = Math.min(end, chunkEnd);
  const from = start - chunkStart, len = end - start + 1;
  let buf;
  const obj = usingR2(env) ? await env.FILES.get(keys[n], { range: { offset: from, length: len } }) : null;
  if (obj) {
    buf = await obj.arrayBuffer();
  } else {
    if (!env.FILES_KV) return null;
    const whole = await env.FILES_KV.get(keys[n], { type: "arrayBuffer", cacheTtl: 3600 });
    if (!whole) return null;
    buf = whole.slice(from, from + len);
  }
  return { body: buf, start, end };
}

// One stream of the whole file, read chunk by chunk so memory stays small.
// FixedLengthStream is a native stream: piping stored pieces into it costs almost no Worker CPU.
// A plain TransformStream runs in JavaScript, and on big files that went over the CPU limit and
// cut downloads off partway.
export function readFile(env, ctx, file) {
  const keys = chunkKeys(file);
  if (keys.length === 1) return get(env, keys[0]);
  const { readable, writable } = new FixedLengthStream(file.size);
  ctx.waitUntil(
    (async () => {
      try {
        for (const key of keys) {
          const part = await get(env, key);
          if (!part) throw new Error("missing chunk " + key);
          await part.pipeTo(writable, { preventClose: true });
        }
        await writable.close();
      } catch (e) {
        await writable.abort(e).catch(() => {});
      }
    })()
  );
  return Promise.resolve(readable);
}

export async function removeFile(env, file) {
  for (const key of chunkKeys(file)) await remove(env, key);
}

export async function removeChunks(env, id, count) {
  for (let n = 0; n < count; n++) await remove(env, `f/${id}/${n}`);
}

// ---------- one-time copy from KV to R2 ----------
// The copy itself runs outside the Worker (it would go over the CPU limit here): a script reads
// each piece from KV with wrangler, writes it to R2, downloads it back to compare SHA-256, and
// records the file in r2_moved. KV is never changed. This check only reads R2 sizes.

// Checks every copied piece: it must be in R2 with exactly the same size as in KV.
export async function checkR2(env, offset = 0, limit = 60) {
  const { results } = await env.DB.prepare(
    "SELECT f.id, f.size, f.chunks FROM files f JOIN r2_moved m ON m.id = f.id AND m.ok = 1 ORDER BY f.id LIMIT ? OFFSET ?"
  ).bind(limit, offset).all();
  const bad = [];
  for (const file of results) {
    let total = 0;
    for (const key of chunkKeys(file)) {
      const head = await env.FILES.head(key);
      if (!head) { bad.push(key + " missing in R2"); continue; }
      total += head.size;
    }
    if (total !== file.size) bad.push(file.id + " size " + total + " != " + file.size);
  }
  return { checked: results.length, bad, next: results.length === limit ? offset + limit : null };
}
