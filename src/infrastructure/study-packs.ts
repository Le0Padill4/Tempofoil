import manifest from "./study-manifest.json" with { type: "json" };
import type { Pack } from "../domain/deep-study";

export const packages = manifest.packs;
export const edition = manifest.pipeline;
export const studyVersion = manifest.version;
type Item = (typeof packages)[number];
const byId = new Map(packages.flatMap((p) => p.lines.map((id) => [id, p] as const)));
const memory = new Map<number, Promise<Pack>>();
const url = (p: Item) => "/study/" + p.id + ".gz?v=" + p.hash;
const storage = async () => {
  try {
    return await caches.open("tempofoil-study-v1");
  } catch {
    return undefined;
  }
};
async function valid(p: Item, bytes: ArrayBuffer) {
  if (bytes.byteLength !== p.size) return false;
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("") === p.hash;
}
// Only return bytes whose contents still match the active manifest. A cached
// URL alone is not evidence that the body survived eviction or interruption.
async function verified(cache: Cache, p: Item) {
  try {
    const saved = await cache.match(url(p));
    if (saved?.ok) {
      const bytes = await saved.arrayBuffer();
      if (await valid(p, bytes)) return bytes;
    }
  } catch {
    // A read error must not block an ordinary online lesson.
  }
}

// Cache.keys() returns insertion order. Another tab may already have written
// a newer release. Only retire recognized versions preceding our own entry.
function previous(p: Item, keys: readonly Request[]) {
  const target = new URL(url(p), location.origin);
  const old: Request[] = [];
  for (const request of keys) {
    if (request.url === target.href) return old;
    const candidate = new URL(request.url);
    if (
      candidate.origin === target.origin &&
      candidate.pathname === target.pathname &&
      /^\?v=[a-f0-9]{64}$/.test(candidate.search)
    )
      old.push(request);
  }
  return [];
}

async function retire(cache: Cache, list: Request[]) {
  // Cleanup is opportunistic. Failure must not reject a working download.
  for (const request of list) await cache.delete(request).catch(() => false);
}

async function bytesFor(p: Item, offline: boolean, signal?: AbortSignal) {
  const cache = await storage();
  const path = url(p);
  const saved = cache && (await verified(cache, p));
  if (saved) return saved;
  const response = await fetch(path, { cache: "no-store", redirect: "error", signal });
  if (!response.ok) throw Error("network");
  const bytes = await response.arrayBuffer();
  if (!(await valid(p, bytes))) throw Error("invalid");
  try {
    if (!cache) throw Error("storage");
    await cache.put(path, new Response(bytes));
    const keys = await cache.keys(path, { ignoreSearch: true }).catch(() => []);
    const old = previous(p, keys);
    if (old.length) {
      // Keep the last working version until both the network response and
      // the new persisted bytes pass verification.
      if (!(await verified(cache, p))) throw Error("storage");
      await retire(cache, old);
    }
  } catch (e) {
    if (offline) throw e;
  }
  return bytes;
}
export function loadPack(id: string, refresh = false): Promise<Pack> {
  const p = byId.get(id);
  if (!p) return Promise.reject(Error("catalog"));
  const hit = memory.get(p.id);
  if (hit && !refresh) return hit;
  const promise = bytesFor(p, false)
    .then(async (bytes) => {
      const body = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      const data: Pack = await new Response(body).json();
      if (data.schema !== 1 || !data.lines[id]) throw Error("format");
      return data;
    })
    .catch((e) => {
      memory.delete(p.id);
      throw e;
    });
  if (memory.size >= 3) memory.delete(memory.keys().next().value as number);
  memory.set(p.id, promise);
  return promise;
}
export async function offlinePacks() {
  const cache = await storage();
  if (!cache) return [];
  const keys = await cache.keys().catch(() => []);
  const stored = new Set<string>();
  const versions = new Map<string, Request[]>();
  for (const request of keys) {
    const entry = new URL(request.url);
    if (entry.origin !== location.origin) continue;
    stored.add(entry.pathname + entry.search);
    const group = versions.get(entry.pathname) ?? [];
    group.push(request);
    versions.set(entry.pathname, group);
  }
  const present = packages.filter((p) => stored.has(url(p)));
  const ready: Item[] = [];
  // Downloads and offline random practice need a fresh inventory. Bound concurrent body
  // reads, avoid decompression, and never fetch missing packages here.
  for (let i = 0; i < present.length; i += 4) {
    const group = present.slice(i, i + 4);
    const checked = await Promise.all(
      group.map(async (p) => {
        if (!(await verified(cache, p))) return false;
        const siblings = versions.get(new URL(url(p), location.origin).pathname);
        if (siblings && siblings.length > 1) await retire(cache, previous(p, siblings));
        return true;
      }),
    );
    ready.push(...group.filter((_, index) => checked[index]));
  }
  return ready;
}
export async function downloadPacks(list: Item[], onProgress: (done: number) => void, signal: AbortSignal) {
  for (const [i, p] of list.entries()) {
    signal.throwIfAborted();
    await bytesFor(p, true, signal);
    onProgress(i + 1);
  }
}
