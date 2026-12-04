// Uploaded files live in R2 when a FILES bucket is bound, otherwise in Workers KV.
//
// Files are stored in chunks (f/<id>/0, f/<id>/1, …) so a single file can be any size up to
// the account's storage: KV caps one value at 25 MB and a Worker request body at 100 MB, so
// the browser sends the file in CHUNK-sized pieces and downloads stream them back in order.
// Files uploaded before chunking (chunks = 0) are a single value at f/<id>.

const MB = 1024 * 1024;
export const CHUNK = 20 * MB;
export const STORAGE_PER_ACCOUNT = 1024 * MB; // 1 GB for everyone, no per-file limit

export function usingR2(env) {
  return !!env.FILES;
}

export function limits(env, premium) {
  return {
    total: STORAGE_PER_ACCOUNT,
    perFile: STORAGE_PER_ACCOUNT,
    chunk: CHUNK,
    links: premium ? 20 : 6,
  };
}

export async function put(env, key, body, type) {
  if (usingR2(env)) await env.FILES.put(key, body, { httpMetadata: { contentType: type } });
  else await env.FILES_KV.put(key, body, { metadata: { type } });
}

export async function get(env, key) {
  if (usingR2(env)) {
    const obj = await env.FILES.get(key);
    return obj ? obj.body : null;
  }
  return env.FILES_KV.get(key, { type: "stream" });
}

export async function remove(env, key) {
  if (usingR2(env)) await env.FILES.delete(key);
  else await env.FILES_KV.delete(key);
}

function chunkKeys(file) {
  if (!file.chunks) return [`f/${file.id}`];
  return Array.from({ length: file.chunks }, (_, n) => `f/${file.id}/${n}`);
}

// One stream of the whole file, read chunk by chunk so memory stays small.
export function readFile(env, ctx, file) {
  const keys = chunkKeys(file);
  if (keys.length === 1) return get(env, keys[0]);
  const { readable, writable } = new TransformStream();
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
