// The browser owns persistent HTTP caching. Keep a small, bounded in-memory
// revalidation window for the relay and for environments without an HTTP
// cache. Never send provider validators across URLs, users or origins.
type Entry = { body: string; etag?: string; modified?: string; freshUntil: number; policy: string };
const rows = new Map<string, Entry>();
const capacity = 4 * 1024 * 1024;
let chars = 0;
function remove(url: string) {
  chars -= rows.get(url)?.body.length ?? 0;
  rows.delete(url);
}
export function archiveCache(endpoint: string) {
  const entry = rows.get(endpoint);
  const headers: Record<string, string> = {};
  if (entry?.etag) headers["If-None-Match"] = entry.etag;
  if (entry?.modified) headers["If-Modified-Since"] = entry.modified;
  return {
    headers,
    freshUntil: entry?.freshUntil ?? 0,
    fresh: entry && entry.freshUntil > Date.now() ? entry.body : undefined,
    body: entry?.body,
    store(response: Response, body: string) {
      const old = response.status === 304 ? entry : undefined;
      const h = response.headers;
      const policy = h.get("cache-control") ?? old?.policy ?? "";
      const etag = h.get("etag") ?? old?.etag;
      const modified = h.get("last-modified") ?? old?.modified;
      const maxAge = Number(/(?:^|,)\s*max-age\s*=\s*"?(\d+)"?\s*(?:,|$)/i.exec(policy)?.[1] ?? 0);
      const age = Math.max(0, Number(h.get("age")) || 0);
      const ttl = /\bno-cache\b/i.test(policy) ? 0 : Math.max(0, maxAge - age);
      remove(endpoint);
      if (body.length > capacity || /\bno-store\b/i.test(policy) || !(ttl || etag || modified)) return;
      for (const key of rows.keys()) {
        if (rows.size < 8 && chars + body.length <= capacity) break;
        remove(key);
      }
      chars += body.length;
      rows.set(endpoint, {
        body,
        policy,
        etag,
        modified,
        freshUntil: Date.now() + Math.min(ttl, 2147483647) * 1000,
      });
    },
  };
}
