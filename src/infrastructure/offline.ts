import { installedVersion } from "./appUpdate";
const engineName = "tempofoil-stockfish-19-lite-single";
const source = "/engine/stockfish-19-lite-single.";
const assets = [
  ["js", "2ecba87750dc4dbd47085c1975610980f0cedba87ebab2e47a91f43ba5c3404c"],
  ["wasm", "ee4f115bdb2d32cadf96cada104a05b5ec257d7ad6f57582190b49bc71f096de"],
] as const;
async function genuine(response: Response | undefined, digest: string) {
  if (response?.status !== 200) return false;
  const bytes = await response.clone().arrayBuffer();
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, "0")).join("") === digest;
}
export async function inventory() {
  const version = installedVersion();
  if (!version || !("caches" in window)) throw Error("storage");
  const app = await caches.open(version);
  const files = await app.keys();
  const manifest = await app.match("/offline-inventory.txt");
  const list: string[] = manifest ? await manifest.json() : [];
  const saved = new Set(files.map((f) => new URL(f.url).pathname));
  const cache = await caches.open(engineName);
  const space = await navigator.storage?.estimate?.().catch(() => undefined);
  return {
    app: list.length > 0 && list.every((f) => saved.has(f)) && !!navigator.serviceWorker?.controller,
    engine: (
      await Promise.all(assets.map(async ([ext, hash]) => genuine(await cache.match(source + ext), hash)))
    ).every(Boolean),
    free: space?.quota === undefined ? undefined : Math.floor((space.quota - (space.usage ?? 0)) / 1048576),
  };
}
export async function downloadEngine(signal: AbortSignal, step: (n: number) => void) {
  const cache = await caches.open(engineName);
  for (const [i, [ext, hash]] of assets.entries()) {
    const path = source + ext;
    signal.throwIfAborted();
    if (!(await genuine(await cache.match(path), hash))) {
      const response = await fetch(path + "?offline-verify=1", {
        cache: "no-store",
        signal,
        redirect: "error",
      });
      if (!(await genuine(response, hash))) throw Error("invalid");
      signal.throwIfAborted();
      await cache.put(path, response);
    }
    step(i + 1);
  }
}
