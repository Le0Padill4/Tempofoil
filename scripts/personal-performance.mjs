// Run after npm run build. The server and both mobile contexts are disposable.
// The measured application runs unmodified, including its real service worker.
import assert from "node:assert/strict";
import { once } from "node:events";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, webkit } from "@playwright/test";
import { createApp } from "../server/index.mjs";

const trials = Number(process.env.PERF_RUNS ?? 3);
assert(Number.isInteger(trials) && trials >= 1 && trials <= 10);
const viewport = { width: 390, height: 844 };
const route = "study/f21db3f039822f3d/w";
const output = "output/personal/performance.json";
const sample = [
  ["name", "Caro-Kann", "Caro-Kann"],
  ["spanish", "Apertura italiana", "italiana"],
  ["moves", "1.e4 c5 2.Cf3 d6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 a6", "Najdorf"],
  ["eco", "C54", "C54"],
];
const round = (n) => Math.round(n * 100) / 100;
const stats = (values) => {
  const a = values.toSorted((x, y) => x - y);
  return {
    n: a.length,
    min: a[0],
    median: round((a[Math.floor(a.length / 2)] + a[Math.floor((a.length - 1) / 2)]) / 2),
    max: a.at(-1),
  };
};

async function files(dir) {
  const read = (name) => readFile(join(dir, name), "utf8");
  const sizes = async (paths) => Promise.all(paths.map(async (name) => (await stat(join(dir, name))).size));
  const sum = (values) => values.reduce((total, n) => total + n, 0);
  const release = (await read("index.html")).match(/name="tempofoil-version" content="([^"]+)"/)?.[1];
  assert(release && (await read("sw.js")).includes(release), "Build and service worker must agree");
  const inventory = [...JSON.parse(await read("offline-inventory.txt")), "/offline-inventory.txt"];
  const packages = (await readdir(join(dir, "study")))
    .filter((f) => f.endsWith(".gz"))
    .map((f) => "study/" + f);
  const engine = (await readdir(join(dir, "engine")))
    .filter((f) => /\.(wasm|js)$/.test(f))
    .map((f) => "engine/" + f);
  const compressed = await sizes(packages);
  assert(compressed.length > 0);
  return {
    release,
    shellEntries: inventory.length,
    shellBytes: sum(await sizes(inventory)),
    engineBytes: sum(await sizes(engine)),
    packageBytes: stats(compressed),
    allPackagesBytes: sum(compressed),
  };
}

// Observe native CacheStorage reads from the application context. The worker's
// own cache is intentionally outside this probe. Never synthesize a response.
function observe() {
  const readings = { lookups: [], input: 0, touched: 0, moveFrame: 0 };
  window.studyMeasurements = readings;
  const original = Cache.prototype.match;
  Cache.prototype.match = async function (...args) {
    const result = await original.apply(this, args);
    const path = new URL(args[0]?.url ?? args[0], location.href).pathname;
    if (path.startsWith("/study/")) readings.lookups.push({ path, hit: !!result });
    return result;
  };
  document.addEventListener(
    "input",
    (event) => {
      if (event.target.closest(".atl-search")) readings.input = performance.now();
    },
    true,
  );
  document.addEventListener(
    "pointerup",
    (event) => {
      // Both measured moves land on empty squares. The lesson's data-ply
      // advances only after feedback, later than the actual board update.
      const destination = event.target.closest(".ds [data-square]");
      if (!destination || destination.querySelector(".piece")) return;
      const start = performance.now();
      readings.touched = start;
      const expected = '.ds [data-square="' + destination.dataset.square + '"] .piece.w';
      const observer = new MutationObserver(() => {
        if (!document.querySelector(expected)) return;
        observer.disconnect();
        requestAnimationFrame(() => {
          if (readings.touched === start) readings.moveFrame = performance.now() - start;
        });
      });
      observer.observe(document.body, { subtree: true, childList: true });
      setTimeout(() => observer.disconnect(), 5000);
    },
    true,
  );
}
async function wait(page, selector, text = "") {
  const ready = await page.waitForFunction(
    ([selector, text]) => {
      const element = document.querySelector(selector);
      return element?.getClientRects().length &&
        element.textContent.toLowerCase().includes(text.toLowerCase())
        ? performance.now()
        : false;
    },
    [selector, text],
    { timeout: 15000 },
  );
  return await ready.jsonValue();
}
async function navigate(page, hash, selector) {
  const at = await page.evaluate((hash) => {
    const start = performance.now();
    location.hash = hash;
    return start;
  }, hash);
  return round((await wait(page, selector)) - at);
}
async function readMemory(cdp) {
  if (!cdp) return null;
  const { usedSize, totalSize, backingStorageSize } = await cdp.send("Runtime.getHeapUsage");
  return { usedSize, totalSize, backingStorageSize };
}
async function stop(server) {
  if (!server.listening) return;
  const stopped = once(server, "close");
  server.close();
  server.closeAllConnections();
  await stopped;
}

async function run(browser, chromiumRun, assets, directory) {
  const requests = [];
  const server = createApp({ dist: directory, dataDir: ":memory:" });
  server.prependListener("request", (req) => requests.push(req.url.split("?")[0]));
  const context = await browser.newContext({ viewport, locale: "es-EC", hasTouch: true, isMobile: true });
  try {
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const url = "http://127.0.0.1:" + server.address().port + "/";
    await context.addInitScript(observe);
    const p = await context.newPage();
    p.setDefaultTimeout(15000);
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    const cdp = chromiumRun ? await context.newCDPSession(p) : undefined;
    const cursor = requests.length;
    const traffic = () => requests.slice(cursor);
    const packs = () => traffic().filter((name) => name.startsWith("/study/"));
    const ply = (n) => '.ds[data-ply="' + n + '"] .chess [data-square="e4"]';
    const search = ".atl-search input";
    const times = {};
    await p.goto(url, { waitUntil: "commit" });
    times.firstUse = round(await wait(p, ".rating-options button"));
    const heap = { startup: await readMemory(cdp) };
    await p.waitForFunction(() => !!navigator.serviceWorker.controller);
    times.workerControl = round(await p.evaluate(() => performance.now()));
    const initial = await p.evaluate(() => ({
      version: document.querySelector('meta[name="tempofoil-version"]')?.content,
      firstPaint: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null,
      domReady: performance.getEntriesByType("navigation")[0]?.domContentLoadedEventEnd ?? null,
    }));
    assert.equal(initial.version, assets.release);
    initial.networkRequests = traffic().length;
    initial.packs = packs().length;
    initial.engineRequests = traffic().filter((path) => path.startsWith("/engine/")).length;
    assert.equal(initial.packs, 0);
    assert.equal(initial.engineRequests, 0);
    times.explorer = await navigate(p, "openings", search);
    for (const [label, input, expected] of sample) {
      // A stale first result must not satisfy a new query.
      const previous = await p.locator(".atl-result").first().innerText();
      assert(!previous.toLowerCase().includes(expected.toLowerCase()), "Ambiguous search probe " + input);
      await p.locator(search).fill(input);
      const first = await wait(p, ".atl-result", expected);
      const start = await p.evaluate(() => window.studyMeasurements.input);
      assert(start > 0 && first >= start);
      times["search_" + label] = round(first - start);
    }
    heap.explorer = await readMemory(cdp);
    assert.equal(packs().length, 0);
    const cacheRecord = () => p.evaluate(() => window.studyMeasurements.lookups);
    times.firstLesson = await navigate(p, route, ply(0));
    const cold = await cacheRecord();
    assert.equal(packs().length, 1);
    assert.deepEqual(
      cold.map((e) => e.hit),
      [false],
    );
    heap.lesson = await readMemory(cdp);
    await navigate(p, "openings", search);
    times.reopenSamePage = await navigate(p, route, ply(0));
    assert.deepEqual(await cacheRecord(), cold);
    assert.equal(packs().length, 1);
    await p.reload({ waitUntil: "commit" });
    times.reloadOnline = round(await wait(p, ply(0)));
    const warm = await cacheRecord();
    assert.deepEqual(
      warm.map((e) => e.hit),
      [true],
    );
    assert.equal(packs().length, 1);
    await p.getByRole("button", { name: "Practicar", exact: true }).tap();
    await wait(p, ".ds[data-ply='0'] .chess");
    async function play(from, to, target) {
      const sq = (s) => p.locator('.ds [data-square="' + s + '"]');
      await sq(from).tap();
      await p.evaluate(() => {
        window.studyMeasurements.moveFrame = 0;
      });
      await sq(to).tap();
      const ready = await wait(p, ply(target));
      await p.waitForFunction(() => window.studyMeasurements.moveFrame > 0);
      const { moveFrame, touched } = await p.evaluate(() => window.studyMeasurements);
      return { firstFrame: round(moveFrame), replyReady: round(ready - touched) };
    }
    const online = await play("e2", "e4", 2);
    const layout = await p.evaluate(() => {
      const box = document.querySelector(".ds .chess").getBoundingClientRect();
      return {
        boardWidth: box.width,
        boardHeight: box.height,
        screenWidth: innerWidth,
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
    assert.equal(layout.overflow, 0);
    assert(layout.boardWidth <= viewport.width && layout.boardWidth > 240);
    await context.setOffline(true);
    await stop(server);
    const network = traffic().length;
    await p.reload({ waitUntil: "commit" });
    times.reloadOffline = round(await wait(p, ply(2)));
    const saved = await cacheRecord();
    assert.deepEqual(
      saved.map((e) => e.hit),
      [true],
    );
    const offline = await play("g1", "f3", 4);
    assert.equal(packs().length, 1);
    heap.offline = await readMemory(cdp);
    const storage = await p.evaluate(async () => {
      const estimate = await navigator.storage?.estimate?.().catch(() => undefined);
      const cachesByName = [];
      for (const key of await caches.keys()) {
        const cache = await caches.open(key);
        const entries = await cache.keys();
        let bytes = 0;
        for (const req of entries) bytes += (await (await cache.match(req)).arrayBuffer()).byteLength;
        cachesByName.push({ name: key, entries: entries.length, bytes });
      }
      return { cachesByName, originBytes: estimate?.usage ?? null, quotaBytes: estimate?.quota ?? null };
    });
    const shell = storage.cachesByName.find((item) => item.name === assets.release);
    const course = storage.cachesByName.find((item) => item.name === "tempofoil-study-v1");
    assert.equal(shell?.entries, assets.shellEntries);
    assert.equal(shell?.bytes, assets.shellBytes);
    assert.equal(course?.entries, 1);
    assert.equal(course?.bytes, (await stat(join(directory, packs()[0]))).size);
    assert.equal(traffic().length, network);
    const reads = [...cold, ...warm, ...saved];
    assert.deepEqual(errors, []);
    return {
      times,
      initial,
      heap: cdp ? heap : null,
      layout,
      touch: { online, offline },
      storage,
      cache: {
        reads,
        hits: reads.filter((e) => e.hit).length,
        requests: packs().length,
        samePageExtraRead: false,
        offlineServerRequests: traffic().length - network,
        offlinePly: 4,
      },
    };
  } finally {
    await stop(server);
    await context.close();
  }
}
function summary(runs) {
  const durations = Object.fromEntries(
    Object.keys(runs[0].times).map((key) => [key, stats(runs.map((r) => r.times[key]))]),
  );
  durations.allSearches = stats(runs.flatMap((r) => sample.map(([key]) => r.times["search_" + key])));
  const heapUsedBytes = runs[0].heap
    ? Object.fromEntries(
        Object.keys(runs[0].heap).map((name) => [name, stats(runs.map((r) => r.heap[name].usedSize))]),
      )
    : null;
  const touch = Object.fromEntries(
    ["online", "offline"].map((mode) => [
      mode,
      {
        firstFrame: stats(runs.map((r) => r.touch[mode].firstFrame)),
        replyReady: stats(runs.map((r) => r.touch[mode].replyReady)),
      },
    ]),
  );
  const reads = runs.reduce((n, r) => n + r.cache.reads.length, 0);
  const hits = runs.reduce((n, r) => n + r.cache.hits, 0);
  return {
    durations,
    heapUsedBytes,
    touch,
    packHits: hits,
    packLookups: reads,
    hitPercent: round((100 * hits) / reads),
    offlinePasses: runs.length,
  };
}

const directory = await mkdtemp(join(tmpdir(), "tempofoil-measure-"));
try {
  await cp("dist", directory, { recursive: true });
  const assets = await files(directory);
  const result = {
    generatedAt: new Date().toISOString(),
    environment: {
      trials,
      viewport,
      route,
      sample,
      platform: process.platform,
      arch: process.arch,
      node: process.version,
    },
    assets,
    browsers: {},
  };
  for (const type of [chromium, webkit]) {
    const browser = await type.launch();
    try {
      const runs = [];
      for (let i = 0; i < trials; i++) {
        console.log(type.name(), i + 1, "/", trials);
        runs.push(await run(browser, type === chromium, assets, directory));
      }
      result.browsers[type.name()] = { version: browser.version(), summary: summary(runs), runs };
    } finally {
      await browser.close();
    }
  }
  await mkdir("output/personal", { recursive: true });
  await writeFile(output, JSON.stringify(result, null, 2) + "\n");
  console.log(output, assets.release);
} finally {
  await rm(directory, { recursive: true, force: true });
}
