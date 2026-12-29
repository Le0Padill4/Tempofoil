import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it, afterEach, expect, vi } from "vitest";
import { createApp } from "../server/index.mjs";
import { fixture } from "./contests-fixture.mjs";

const cleanup = [];
afterEach(async () => {
  vi.useRealTimers();
  while (cleanup.length) await cleanup.pop()();
});
const now = Date.UTC(2026, 11, 28, 12);
const offer = (id = "puzzle") => ({ id, version: "test-1" });
async function run(competitionPolicy, dataDir = ":memory:") {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(now);
  const app = createApp({ archiveServices: true, dataDir, competitionPolicy });
  app.listen(0, "127.0.0.1");
  await once(app, "listening");
  const origin = "http://127.0.0.1:" + app.address().port;
  const stop = async () => {
    if (app.listening) {
      app.close();
      await once(app, "close");
    }
  };
  cleanup.push(stop);
  async function account(username, login = false) {
    let cookie = "";
    const hit = async (route, body, status = 200) => {
      const headers = {
        origin,
        cookie,
        "X-Tempofoil": "1",
        "Content-Type": "application/json",
        "X-Tempofoil-Account": username,
      };
      const r = await fetch(origin + "/api/" + route, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });
      const data = await r.json();
      expect(r.status, route + " " + JSON.stringify(data)).toBe(status);
      if (r.headers.has("set-cookie")) cookie = r.headers.get("set-cookie").split(";")[0];
      return data;
    };
    await hit(login ? "login" : "register", { username, password: "private-test-password" });
    return (op, body = {}, status) =>
      hit("social/" + (op.includes("/") ? op : "contests/" + op), body, status);
  }
  return { account, stop };
}
it("rejects ranked actions with absent, incomplete or incompatible authority", async () => {
  for (const provider of [undefined, { version: 1, policy: "x" }, { ...fixture(now), version: 2 }]) {
    const { account } = await run(provider);
    const a = await account("alice");
    expect(await a("list")).toEqual({ available: false, audience: "private" });
    await a("register", offer(), 503);
  }
});
it("pins one event, validates versioned server results and persists registration across a restart", async () => {
  const policy = fixture(now);
  const folder = mkdtempSync(join(tmpdir(), "test-contest-"));
  cleanup.push(() => rmSync(folder, { force: true, recursive: true }));
  const { account, stop } = await run(policy, folder);
  const a = await account("alice"),
    b = await account("bravo");
  const { event } = await a("register", offer());
  expect(await b("register", offer())).toEqual({ event });
  expect(await a("register", offer())).toEqual({ event });
  await a("submit", { event, answer: ["e4"] }, 409);
  const start = await a("start", { event });
  expect(await b("start", { event })).toEqual(start);
  expect(JSON.stringify(start)).not.toMatch(/e4|solution|valid|answer/);
  await stop();
  const server = await run(policy, folder);
  const again = await server.account("alice", true);
  await again("submit", { event, answer: ["e4"], score: 999, xp: 9 }, 400);
  await again("submit", { event, answer: ["e5"] }, 400);
  await again("submit", { event, answer: ["e4", "e5"] }, 400);
  const score = policy.calculateChallengeScore;
  policy.calculateChallengeScore = () => ({ id: event, version: "test-1", policy: "stale", score: 99 });
  await again("submit", { event, answer: ["e4"] }, 503);
  policy.calculateChallengeScore = score;
  expect(await again("submit", { event, answer: ["e4"] })).toEqual({ valid: true, score: 28 });
  await again("submit", { event, answer: ["d4"] }, 409);
  await again("review", { event, lang: "es" }, 409);
  expect((await again("ranking", { board: "weekly" })).rows).toEqual([]);
  await again("privacy", { audience: "public" });
  const weekly = await again("ranking", { board: "weekly" });
  expect(weekly.rows).toEqual([{ username: "alice", rank: 1, score: 28 }]);
  expect(weekly.start).toBe(now - 43200000);
  expect(weekly.end - weekly.start).toBe(604800000);
  vi.setSystemTime(now + 610000);
  expect((await again("review", { event, lang: "es" })).review.summary).toContain("e4");
  vi.setSystemTime(weekly.end);
  expect((await again("ranking", { board: "weekly" })).rows).toEqual([]);
});
it("checks friend-only assignments, rankings, expiration, blocking, opt-out and third-party access", async () => {
  const policy = fixture(now);
  const { account } = await run(policy);
  const a = await account("alice"),
    b = await account("bravo"),
    c = await account("charlie");
  await b("friends/profile", {
    display: "Bravo",
    avatar: "rook",
    discoverable: true,
    shareProgress: false,
    revision: 0,
  });
  const friend = (await a("friends/search", { query: "bravo" })).items[0].id;
  await a("create", { ...offer("recall"), friend }, 404);
  await a("friends/request", { id: friend });
  const actor = (await b("friends/list")).incoming[0].id;
  await b("friends/accept", { id: actor });
  const { event } = await a("create", { ...offer("recall"), friend });
  expect((await b("list")).events[0].incoming).toBe(true);
  expect((await c("list")).events).toEqual([]);
  for (const op of ["start", "rematch", "submit"])
    await c(op, op === "submit" ? { event, answer: ["e4"] } : { event }, 404);
  await a("start", { event });
  await a("submit", { event, answer: ["d4"] });
  expect((await b("list")).events[0].comparison).toEqual([]);
  await b("start", { event });
  await b("submit", { event, answer: ["e4"] });
  expect((await a("list")).events[0].comparison).toEqual([{ username: "bravo", score: 28 }]);
  const next = await b("rematch", { event });
  expect(next.event).not.toBe(event);
  expect(await a("rematch", { event })).toEqual(next);
  const started = await a("start", next);
  vi.setSystemTime(now + 59000);
  expect((await a("start", next)).until).toBe(started.until);
  vi.setSystemTime(now + 60000);
  await a("submit", { ...next, answer: ["e4"] }, 409);
  for (const key of ["puzzle", "continuation", "recognition"]) {
    const joined = await b("register", offer(key));
    await b("start", joined);
    await b("submit", { ...joined, answer: key === "recognition" ? "A" : ["e4"] });
  }
  await b("privacy", { audience: "friends" });
  for (const board of ["weekly", "independent", "challenges", "friends", "openings"]) {
    expect((await c("ranking", { board })).rows).toEqual([]);
    expect((await a("ranking", { board })).rows[0].username).toBe("bravo");
  }
  await b("privacy", { audience: "private" });
  expect((await a("ranking", { board: "weekly" })).rows).toEqual([]);
  await b("privacy", { audience: "public" });
  await b("friends/block", { id: actor });
  expect((await a("ranking", { board: "weekly" })).rows).toEqual([]);
  await a("start", next, 404);
  expect((await a("list")).events).toEqual([]);
});
it("refuses leaked solutions, mismatched versions, premature starts and unverified rankings", async () => {
  const p = fixture(now);
  const scheduled = p.listChallenges()[1];
  scheduled.startsAt = now + 1000;
  const { account } = await run(p);
  const a = await account("alice");
  const request = offer("continuation");
  const assign = p.generateChallenge;
  p.generateChallenge = async () => {
    throw Error("asynchronous policy");
  };
  await a("register", request, 503);
  p.generateChallenge = (args) => {
    const result = assign(args);
    result.exercise.demonstration = ["e4"];
    return result;
  };
  await a("register", request, 503);
  expect((await a("list")).events).toEqual([]);
  p.generateChallenge = assign;
  const event = await a("register", request);
  await a("start", event, 409);
  scheduled.startsAt = now;
  await a("register", request, 409);
  await a("start", event, 409);
  vi.setSystemTime(now + 1000);
  await a("start", event);
  const validate = p.validateChallengeAnswer;
  p.validateChallengeAnswer = (args) => ({ ...validate(args), version: "unknown" });
  const answer = { ...event, answer: ["e4"] };
  await a("submit", answer, 503);
  p.validateChallengeAnswer = validate;
  await a("submit", answer);
  await a("privacy", { audience: "public" });
  const board = { ...event, board: "openings" };
  expect((await a("ranking", board)).rows[0].username).toBe("alice");
  p.rankChallenges = () => [{ member: 100, score: 999, rank: 1 }];
  await a("ranking", board, 503);
  delete p.rankChallenges;
  expect((await a("list")).ranking).toBe(false);
  await a("ranking", board, 503);
});
