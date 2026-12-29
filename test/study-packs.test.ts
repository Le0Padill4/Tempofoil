import { readFileSync } from "node:fs";
import { afterEach, expect, test, vi } from "vitest";
import { downloadPacks, loadPack, offlinePacks, packages } from "../src/infrastructure/study-packs";

const origin = "https://study.test";
const item = packages[0];
const path = "/study/" + item.id + ".gz";
const current = origin + path + "?v=" + item.hash;
const older = origin + path + "?v=" + "a".repeat(64);
const newer = origin + path + "?v=" + "b".repeat(64);
const bytes = new Uint8Array(readFileSync("public" + path)).buffer;
const damaged = bytes.slice(0);
new Uint8Array(damaged)[damaged.byteLength - 1] ^= 1;
const download = () => downloadPacks([item], vi.fn(), new AbortController().signal);

function fixture() {
  const entries = new Map<string, ArrayBuffer>([[older, bytes]]);
  const key = (input: Request | string) =>
    typeof input === "string" ? new URL(input, origin).href : input.url;
  const cache = {
    keys: vi.fn(async (path?: string, options?: CacheQueryOptions) =>
      Array.from(entries.keys())
        .filter(
          (entry) =>
            !path ||
            (options?.ignoreSearch
              ? new URL(entry).pathname === new URL(path, origin).pathname
              : entry === key(path)),
        )
        .map((url) => new Request(url)),
    ),
    match: vi.fn(async (input: Request | string) => {
      const body = entries.get(key(input));
      return body && new Response(body);
    }),
    put: vi.fn(async (input: string, response: Response) => {
      const body = await response.arrayBuffer();
      entries.delete(key(input));
      entries.set(key(input), body);
    }),
    delete: vi.fn(async (input: Request | string) => entries.delete(key(input))),
  };
  const http = vi.fn(async () => new Response(bytes));
  vi.stubGlobal("location", new URL(origin));
  vi.stubGlobal("caches", { open: vi.fn(async () => cache) });
  vi.stubGlobal("fetch", http);
  return { entries, cache, http };
}
afterEach(() => vi.unstubAllGlobals());

test("the download list verifies actual bytes without downloading missing or damaged packs", async () => {
  const { entries, cache, http } = fixture();
  expect(await offlinePacks()).toEqual([]);
  expect(cache.match).not.toHaveBeenCalled();
  entries.set(current, damaged);
  expect(await offlinePacks()).toEqual([]);
  entries.set(current, bytes.slice(0, 9));
  expect(await offlinePacks()).toEqual([]);
  expect(entries.has(older)).toBe(true);
  expect(http).not.toHaveBeenCalled();
  expect(cache.delete).not.toHaveBeenCalled();
});

test("restore corrupt downloads before pruning only older versions of the same pack", async () => {
  const { entries, cache, http } = fixture();
  const others = [
    older.replace(origin, "https://other.test"),
    older.replace(path, "/study/999.gz"),
    older + "&user=1",
  ];
  for (const other of others) entries.set(other, bytes);
  entries.set(current, damaged);
  await download();
  expect(entries.has(older)).toBe(false);
  expect(entries.get(current)).toEqual(bytes);
  expect(cache.delete).toHaveBeenCalledTimes(1);
  expect(cache.match.mock.invocationCallOrder.at(-1)).toBeLessThan(cache.delete.mock.invocationCallOrder[0]);
  for (const other of others) expect(entries.has(other)).toBe(true);
  expect(await offlinePacks()).toEqual([item]);
  expect(http).toHaveBeenCalledTimes(1);
});

test("a previous installation survives network, checksum, quota and read-back failures", async () => {
  const { entries, cache, http } = fixture();
  http.mockResolvedValueOnce(new Response(null, { status: 503 }));
  await expect(download()).rejects.toThrow("network");
  http.mockResolvedValueOnce(new Response(damaged));
  await expect(download()).rejects.toThrow("invalid");
  expect(cache.put).not.toHaveBeenCalled();
  cache.put.mockRejectedValueOnce(new Error("quota"));
  await expect(download()).rejects.toThrow("quota");
  cache.put.mockImplementationOnce(async () => {
    entries.set(current, damaged);
  });
  await expect(download()).rejects.toThrow("storage");
  expect(entries.get(older)).toEqual(bytes);
  expect(cache.delete).not.toHaveBeenCalled();
  expect(await offlinePacks()).toEqual([]);
});

test("inventory removes stale copies from earlier releases and leaves later writes intact", async () => {
  const { entries, http } = fixture();
  entries.set(current, bytes);
  entries.set(newer, bytes);
  expect(await offlinePacks()).toEqual([item]);
  expect([...entries.keys()]).toEqual([current, newer]);
  entries.set(current, damaged);
  expect(await offlinePacks()).toEqual([]);
  expect(entries.has(newer)).toBe(true);
  expect(http).not.toHaveBeenCalled();
});

test("a warm pack serves all its lines without more reads, scans or network requests", async () => {
  const { entries, cache, http } = fixture();
  entries.set(current, bytes);
  const first = await loadPack(item.lines[0], true);
  expect(await loadPack(item.lines[1])).toBe(first);
  expect(await loadPack(item.lines[0])).toBe(first);
  expect(cache.match).toHaveBeenCalledTimes(1);
  expect(cache.keys).not.toHaveBeenCalled();
  expect(http).not.toHaveBeenCalled();
});
