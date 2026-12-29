import { once } from "node:events";
import { mkdtempSync, rmSync, writeFileSync, symlinkSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it, afterEach, expect } from "vitest";
import { createApp } from "../server/index.mjs";

const resources = [];
afterEach(async () => {
  while (resources.length) await resources.pop()();
});
function temp() {
  const folder = mkdtempSync(join(tmpdir(), "tempofoil-test-"));
  resources.push(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}
async function start(config = {}) {
  const app = createApp({ dataDir: ":memory:", ...config });
  app.listen(0, "127.0.0.1");
  await once(app, "listening");
  const origin = `http://127.0.0.1:${app.address().port}`;
  const stop = async () => {
    if (app.listening) {
      app.close();
      await once(app, "close");
    }
  };
  resources.push(stop);
  async function api(method, path = "account", body, cookie = "", headers = {}) {
    const res = await fetch(`${origin}/api/${path}`, {
      method,
      headers: { origin, cookie, "X-Tempofoil": "1", "Content-Type": "application/json", ...headers },
      body: body && JSON.stringify(body),
    });
    const setCookie = res.headers.get("set-cookie");
    return {
      code: res.status,
      json: await res.json(),
      cookie: setCookie?.split(";")[0],
      headers: res.headers,
    };
  }
  return { origin, api, stop };
}
const alice = { username: "alice", password: "local-only-fixture-password" };
const bob = { username: "bob", password: "very-distinct-local-fixture" };
const change = {
  username: "alice",
  revision: 0,
  data: { xp: 72, lessons: ["endgame"], games: [{ id: "game1" }] },
};
it("stores an isolated snapshot, prevents stale writes, supports login on another device, export and deletion", async () => {
  const { api } = await start();
  const a = await api("POST", "register", alice);
  const b = await api("POST", "register", bob);
  expect(a.code).toBe(200);
  expect(a.headers.get("set-cookie")).toContain("HttpOnly; SameSite=Strict");
  expect(a.headers.get("cache-control")).toBe("no-store");
  expect(a.json).toEqual({ username: "alice", revision: 0, data: null });
  expect((await api("POST", "register", alice)).code).toBe(409);
  expect((await api("POST", "login", { ...alice, password: bob.password })).code).toBe(401);
  expect((await api("PUT", "account", change, b.cookie)).code).toBe(409);
  expect((await api("PUT", "account", change, a.cookie)).json).toEqual({ ...change, revision: 1 });
  expect((await api("PUT", "account", change, a.cookie)).json.error).toBe("conflict");
  expect((await api("GET", "account", null, b.cookie)).json.data).toBeNull();
  const second = await api("POST", "login", alice);
  expect(second.json).toEqual({ ...change, revision: 1 });
  expect(second.cookie).not.toBe(a.cookie);
  const concurrent = await Promise.all(
    [a, second].map(({ cookie }) => api("PUT", "account", { ...change, revision: 1 }, cookie)),
  );
  expect(concurrent.map((r) => r.code).sort()).toEqual([200, 409]);
  expect((await api("GET", "account", null, a.cookie)).json).toEqual({ ...change, revision: 2 });
  expect((await api("DELETE", "account", alice, b.cookie)).code).toBe(409);
  expect((await api("DELETE", "account", { ...alice, password: bob.password }, a.cookie)).code).toBe(401);
  expect((await api("DELETE", "account", alice, a.cookie)).code).toBe(200);
  expect((await api("GET", "account", null, second.cookie)).code).toBe(401);
  expect((await api("POST", "login", alice)).code).toBe(401);
  expect((await api("GET", "account", null, b.cookie)).code).toBe(200);
  expect((await api("POST", "logout", {}, b.cookie, { "X-Tempofoil-Account": alice.username })).code).toBe(
    401,
  );
  expect((await api("GET", "account", null, b.cookie)).code).toBe(200);
  await api("POST", "logout", {}, b.cookie, { "X-Tempofoil-Account": bob.username });
  expect((await api("GET", "account", null, b.cookie)).code).toBe(401);
});
it("persists through restart and initializes schema idempotently", async () => {
  const dataDir = temp();
  const one = await start({ dataDir });
  const { cookie } = await one.api("POST", "register", alice);
  await one.api("PUT", "account", change, cookie);
  await one.stop();
  const two = await start({ dataDir });
  expect((await two.api("GET", "account", null, cookie)).json.data).toEqual(change.data);
});
it("rejects non-origin writes, unsafe content, oversize bodies, and unauthenticated reads", async () => {
  const { api } = await start();
  expect((await api("GET")).code).toBe(401);
  expect((await api("POST", "register", alice, "", { origin: "https://other.invalid" })).code).toBe(403);
  expect((await api("POST", "register", alice, "", { "x-tempofoil": "" })).code).toBe(403);
  expect((await api("POST", "register", alice, "", { "content-type": "text/plain" })).code).toBe(415);
  expect((await api("POST", "register", { ...alice, password: "short" })).code).toBe(400);
  expect((await api("POST", "register", { ...alice, username: "'" })).code).toBe(400);
  expect((await api("POST", "register", { ...alice, extra: "a".repeat(2048) })).code).toBe(413);
  expect((await api("PUT", "account", { data: { prototype: "x" } })).code).toBe(400);
});
it("limits authentication attempts even for malformed requests", async () => {
  const { api } = await start();
  for (let i = 0; i < 12; i++) expect((await api("POST", "login", {})).code).toBe(400);
  const denied = await api("POST", "login", {});
  expect(denied.code).toBe(429);
  expect(denied.headers.get("retry-after")).toBe("60");
});
it("restricts static assets by directory, type, and CSP", async () => {
  const dir = temp();
  const dist = join(dir, "dist");
  mkdirSync(dist);
  writeFileSync(join(dir, "outside.txt"), "outside");
  symlinkSync(join(dir, "outside.txt"), join(dist, "link.txt"));
  writeFileSync(join(dist, "index.html"), "<title>App</title>");
  writeFileSync(join(dist, "bundle.wasm"), "fake-wasm-fixture");
  writeFileSync(join(dist, "test.sqlite"), "fake-database-fixture");
  const { origin } = await start({ dist });
  const app = await fetch(`${origin}/games`);
  expect(await app.text()).toContain("App");
  expect(app.headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
  expect((await fetch(`${origin}/bundle.wasm`)).headers.get("content-type")).toBe("application/wasm");
  expect((await fetch(`${origin}/link.txt`)).status).toBe(404);
  expect((await fetch(`${origin}/test.sqlite`)).status).toBe(404);
});
it("requests only completed game archives and strips cookies and credentials", async () => {
  const calls = [];
  const { api } = await start({
    archiveFetch: async (url, opts) => {
      calls.push({ url, opts });
      return Response.json({ archives: [] });
    },
  });
  const path = "public/chess/pub/player/learner/games/archives";
  const good = await api("GET", path, null, "tempofoil-local=private", { Authorization: "private" });
  expect(good.code).toBe(200);
  expect(good.json).toEqual({ archives: [] });
  expect(calls[0].url).toBe("https://api.chess.com/pub/player/learner/games/archives");
  expect(calls[0].opts).toMatchObject({ redirect: "error", credentials: "omit" });
  expect(JSON.stringify(calls)).not.toContain("private");
  for (const invalid of [
    "public/chess/pub/player/learner/games",
    "public/chess/pub/player/learner/games/2025/13",
    "public/chess/pub/player/learner/games/archives?redirect=invalid",
    "public/lichess/api/games/user/learner?max=3&ongoing=true",
    "public/lichess/api/games/user/learner?max=100000",
  ])
    expect((await api("GET", invalid)).code).toBe(400);
  expect(calls.length).toBe(1);
});
it("propagates provider cooldowns and never retries permanently rejected requests", async () => {
  let count = 0;
  const { api } = await start({
    archiveFetch: async () => {
      count++;
      return new Response(null, { status: 429 });
    },
  });
  const path = "public/chess/pub/player/learner/games/archives";
  expect((await api("GET", path)).code).toBe(429);
  expect((await api("GET", path)).code).toBe(429);
  expect(count).toBe(1);
});

it("atomically checks sparse updates and revokes other sessions only for the correct account", async () => {
  const { api } = await start();
  const a = await api("POST", "register", alice),
    other = await api("POST", "login", alice),
    b = await api("POST", "register", bob);
  const initial = {
    version: 2,
    study: { memory: {}, history: [{ xp: 10 }] },
    games: [{ id: "one" }],
    analyses: { one: { depth: 7 } },
    bookmarks: {},
    tempo: "rapid",
  };
  const data = { username: alice.username, revision: 0, data: initial };
  expect((await api("PUT", "account", data, a.cookie)).code).toBe(200);
  const patch = {
    set: { elo: 1395 },
    unset: ["tempo"],
    memory: { two: { reps: 1 } },
    append: [{ xp: 0 }],
    analyses: {},
    bookmarks: { one: [1] },
  };
  const input = { username: alice.username, revision: 1, patch };
  expect((await api("PATCH", "account", input, b.cookie)).code).toBe(409);
  expect(
    (await api("PATCH", "account", { ...input, patch: { ...patch, unset: ["version"] } }, other.cookie)).code,
  ).toBe(400);
  const both = await Promise.all([a, other].map(({ cookie }) => api("PATCH", "account", input, cookie)));
  expect(both.map((r) => r.code).sort()).toEqual([200, 409]);
  const after = await api("GET", "account", null, a.cookie);
  expect(after.json.revision).toBe(2);
  expect(after.json.data).toEqual({
    version: 2,
    elo: 1395,
    games: initial.games,
    analyses: initial.analyses,
    study: { memory: patch.memory, history: [{ xp: 10 }, { xp: 0 }] },
    bookmarks: patch.bookmarks,
  });
  expect((await api("POST", "account/revoke", { username: bob.username }, a.cookie)).code).toBe(409);
  expect((await api("POST", "account/revoke", { username: alice.username }, a.cookie)).json).toEqual({
    revoked: 1,
  });
  expect((await api("GET", "account", null, other.cookie)).code).toBe(401);
  expect((await api("GET", "account", null, a.cookie)).code).toBe(200);
  expect((await api("GET", "account", null, b.cookie)).code).toBe(200);
});
