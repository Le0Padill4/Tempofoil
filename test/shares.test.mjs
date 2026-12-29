import { once } from "node:events";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, test, expect } from "vitest";
import { createApp } from "../server/index.mjs";
import { makeLine, importBranches } from "../src/domain/repertoire";
import {
  editPublicAnnotation,
  publicBranch,
  prepareShare,
  sharedCopies,
  sharedPgn,
} from "../src/application/sharing";
const clean = [];
afterEach(async () => {
  while (clean.length) await clean.pop()();
});
async function app(directory = ":memory:") {
  const s = createApp({ archiveServices: true, dataDir: directory });
  s.listen(0, "127.0.0.1");
  await once(s, "listening");
  const stop = async () => {
    if (s.listening) {
      s.close();
      await once(s, "close");
    }
  };
  clean.push(stop);
  const origin = "http://127.0.0.1:" + s.address().port;
  async function call(method, path, body, cookie = "") {
    const r = await fetch(origin + "/api/" + path, {
      method,
      headers: {
        "content-type": "application/json",
        "X-Tempofoil": "1",
        ...(path === "logout" ? { "X-Tempofoil-Account": owner.username } : {}),
        origin,
        cookie,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    expect(r.headers.get("cache-control")).toBe("no-store");
    return { code: r.status, body: await r.json(), cookie: r.headers.get("set-cookie")?.split(";")[0] };
  }
  return { call, stop };
}
const owner = { username: "owner", password: "safe-testing-only-123" };
const second = { username: "other", password: "other-testing-only-123" };
const data = {
  format: 1,
  title: "Study",
  lines: [
    { color: "w", moves: ["e4", "c5"], annotations: [{ ply: 1, comment: "Public", arrows: ["c7c5"] }] },
  ],
};
const change = { username: owner.username, data };
test("selection and PGN omit private metadata and carry only deliberate public annotations", () => {
  const line = makeLine("SECRET TITLE", "b", ["e4", "c5"]);
  line.marks.push({ ply: 1, note: "SECRET NOTE", arrows: ["b7b5"] });
  const branch = editPublicAnnotation(publicBranch(line), {
    ply: 2,
    comment: "Inspect d4",
    arrows: ["c5d4"],
  });
  const payload = prepareShare("Public", [branch]);
  const pgn = sharedPgn(payload);
  for (const s of [JSON.stringify(payload), pgn]) {
    expect(s).not.toContain("SECRET");
    expect(s).not.toContain(line.id);
    expect(s).not.toContain("b7b5");
  }
  expect(sharedCopies(payload)[0].id).not.toBe(line.id);
  const [copy] = importBranches(pgn, "w", "fallback");
  expect(copy).toMatchObject({
    color: "b",
    moves: line.moves,
    marks: [{ ply: 2, note: "Inspect d4", arrows: ["c5d4"] }],
  });
});
test("owner-only updates, read-only anonymous access, revision race, rotation, revocation and deletion", async () => {
  const { call } = await app();
  const alice = (await call("POST", "register", owner)).cookie;
  const bob = (await call("POST", "register", second)).cookie;
  expect((await call("POST", "shares", change)).code).toBe(401);
  expect((await call("POST", "shares", change, bob)).code).toBe(409);
  const published = await call("POST", "shares", change, alice);
  expect(published.code).toBe(200);
  const { id, version, token } = published.body;
  const query = { username: owner.username, id, version };
  expect(version).toBe(1);
  expect((await call("POST", "shares/read", { token })).body).toEqual({ data, version });
  expect((await call("GET", "shares", undefined, bob)).body.items).toEqual([]);
  expect((await call("DELETE", "shares", { ...query, username: second.username }, bob)).code).toBe(409);
  expect((await call("PUT", "shares", { ...query, username: second.username, data }, bob)).code).toBe(409);
  const list = await call("GET", "shares", undefined, alice);
  expect(list.body.items[0].token).toBeUndefined();
  const updates = await Promise.all(
    ["A", "B"].map((title) => call("PUT", "shares", { ...query, data: { ...data, title } }, alice)),
  );
  expect(updates.map((r) => r.code).sort()).toEqual([200, 409]);
  expect((await call("POST", "shares/read", { token })).body.version).toBe(2);
  expect((await call("DELETE", "shares", query, alice)).code).toBe(409);
  const renewed = await call("POST", "shares/rotate", { ...query, version: 2 }, alice);
  expect(renewed.body.token).not.toBe(token);
  expect((await call("POST", "shares/read", { token })).code).toBe(404);
  expect((await call("POST", "shares/read", { token: renewed.body.token })).body.version).toBe(3);
  expect((await call("DELETE", "shares", { ...query, version: 3 }, alice)).code).toBe(200);
  expect((await call("POST", "shares/read", { token: renewed.body.token })).code).toBe(404);
  const another = await call("POST", "shares", change, alice);
  expect((await call("DELETE", "account", owner, alice)).code).toBe(200);
  expect((await call("POST", "shares/read", { token: another.body.token })).code).toBe(404);
});
test("rejects extra snapshot fields, invalid SAN, guessed read tokens and invalid annotations", async () => {
  const { call } = await app();
  const cookie = (await call("POST", "register", owner)).cookie;
  const line = data.lines[0];
  for (const patch of [
    { moves: ["e5"] },
    { moves: ["--", "e5"] },
    { moves: ["e2e4"] },
    { notes: "hidden" },
    { annotations: [{ ply: 3, comment: "off", arrows: [] }] },
    { annotations: [{ ply: 1, comment: "off", arrows: ["a1a1"] }] },
  ])
    expect(
      (await call("POST", "shares", { ...change, data: { ...data, lines: [{ ...line, ...patch }] } }, cookie))
        .code,
    ).toBe(400);
  expect((await call("POST", "shares", { ...change, data: { ...data, games: [] } }, cookie)).code).toBe(400);
  expect((await call("POST", "shares/read", { token: "missing" })).code).toBe(400);
  expect((await call("POST", "shares/read", { token: "a".repeat(43) })).code).toBe(404);
  expect((await call("GET", "shares", undefined, cookie)).body.items).toEqual([]);
});
test("additive migration and restart preserve the owner, revocation and token confidentiality", async () => {
  const directory = mkdtempSync(join(tmpdir(), "study-share-"));
  clean.push(() => rmSync(directory, { recursive: true, force: true }));
  const file = join(directory, "tempofoil.sqlite");
  const old = new DatabaseSync(file);
  old.exec(readFileSync("server/schema.sql", "utf8"));
  old.close();
  const one = await app(directory);
  const cookie = (await one.call("POST", "register", owner)).cookie;
  const { body } = await one.call("POST", "shares", change, cookie);
  await one.stop();
  expect(readFileSync(file).includes(Buffer.from(body.token))).toBe(false);
  const two = await app(directory);
  expect((await two.call("POST", "shares/read", { token: body.token })).body.data).toEqual(data);
  expect(
    (await two.call("DELETE", "shares", { id: body.id, username: owner.username, version: 1 }, cookie)).code,
  ).toBe(200);
  await two.stop();
  const three = await app(directory);
  expect((await three.call("POST", "shares/read", { token: body.token })).code).toBe(404);
});
test("revision polling requires a session and never sends the snapshot", async () => {
  const { call } = await app();
  const { cookie } = await call("POST", "register", owner);
  expect((await call("GET", "account/revision")).code).toBe(401);
  expect((await call("GET", "account/revision", undefined, cookie)).body).toEqual({
    username: owner.username,
    revision: 0,
  });
  await call(
    "PUT",
    "account",
    { username: owner.username, revision: 0, data: { private: "private history" } },
    cookie,
  );
  expect((await call("GET", "account/revision", undefined, cookie)).body).toEqual({
    username: owner.username,
    revision: 1,
  });
  await call("POST", "logout", {}, cookie);
  expect((await call("GET", "account/revision", undefined, cookie)).code).toBe(401);
});
