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
async function bytesFor(p: Item, offline: boolean, signal?: AbortSignal) {
  const cache = await storage();
  const path = url(p);
  const saved = await cache?.match(path);
  if (saved) {
    const bytes = await saved.arrayBuffer();
    if (await valid(p, bytes)) return bytes;
    await cache?.delete(path);
  }
  const response = await fetch(path, { cache: "no-store", redirect: "error", signal });
  if (!response.ok) throw Error("network");
  const bytes = await response.arrayBuffer();
  if (!(await valid(p, bytes))) throw Error("invalid");
  try {
    if (!cache) throw Error("storage");
    await cache.put(path, new Response(bytes));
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
  const keys = new Set((await cache?.keys())?.map((k) => new URL(k.url).pathname + new URL(k.url).search));
  return packages.filter((p) => keys.has(url(p)));
}
export async function downloadPacks(list: Item[], onProgress: (done: number) => void, signal: AbortSignal) {
  for (const [i, p] of list.entries()) {
    signal.throwIfAborted();
    await bytesFor(p, true, signal);
    onProgress(i + 1);
  }
}
