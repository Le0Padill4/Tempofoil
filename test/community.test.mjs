import { once } from "node:events";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import { afterEach, test, expect } from "vitest";
import { createApp } from "../server/index.mjs";
import { moderate } from "../server/community-moderation.mjs";
import { prepareShare, publicBranch } from "../src/application/sharing";
import { makeLine } from "../src/domain/repertoire";

const clean = [];
afterEach(async () => {
  while (clean.length) await clean.pop()();
});
const data = prepareShare("Línea de prueba", [
  publicBranch({
    ...makeLine("PrivateName", "w", ["e4", "c5", "Nf3"]),
    marks: [{ ply: 1, note: "PrivateNote", arrows: ["c7c5"] }],
  }),
]);
const publication = () => ({ data, requestId: randomUUID(), consent: true });
const guest = {};
const password = "synthetic:test-12345";
const group = "social/community/";
async function launch(dataDir = ":memory:") {
  const app = createApp({ archiveServices: true, dataDir });
  app.listen(0, "127.0.0.1");
  await once(app, "listening");
  const stop = async () => {
    if (app.listening) {
      app.close();
      await once(app, "close");
    }
  };
  clean.push(stop);
  const origin = "http://127.0.0.1:" + app.address().port;
  async function call(actor, path, body = {}, status = 200, method = "POST") {
    const result = await fetch(origin + "/api/" + path, {
      method,
      body: JSON.stringify(body),
      headers: {
        "content-type": "application/json",
        origin,
        "x-tempofoil": "1",
        ...(actor.cookie ? { cookie: actor.cookie } : {}),
        ...(actor.username ? { "x-tempofoil-account": actor.username } : {}),
      },
    });
    const payload = await result.json();
    expect(result.headers.get("cache-control")).toBe("no-store");
    expect(result.status, [path, JSON.stringify(payload)].join(" ")).toBe(status);
    return path === "register"
      ? { username: body.username, cookie: result.headers.get("set-cookie")?.split(";")[0] }
      : payload;
  }
  const register = (username) => call(guest, "register", { username, password });
  const send = (actor, op, ...args) => call(actor, group + op, ...args);
  return { call, register, send, stop };
}
test("public read, consent, strict allowlist, nonce, member favorites and owner-only revocation", async () => {
  const { send, call, register } = await launch();
  const owner = await register("author");
  const friend = await register("reader");
  const other = await register("outsider");
  const body = publication();
  await call(owner, "shares", { username: owner.username, data });
  expect((await send(guest, "list")).items).toEqual([]);
  await send(guest, "publish", body, 401);
  await send({ ...other, username: owner.username }, "publish", body, 401);
  await send(owner, "publish", { ...body, consent: false }, 400);
  await send(owner, "publish", { ...body, owner: 42 }, 400);
  const line = data.lines[0];
  for (const patch of [
    { games: [] },
    { title: " \n " },
    { title: "title\u202E" },
    { lines: [{ ...line, moves: ["e5"] }] },
    { lines: [{ ...line, moves: ["--"] }] },
    { lines: [{ ...line, marks: [] }] },
    { lines: [{ ...line, annotations: [{ ply: 1, comment: "Private", arrows: [] }] }] },
  ])
    await send(owner, "publish", { ...body, data: { ...data, ...patch } }, 400);
  const [item, retry] = await Promise.all([send(owner, "publish", body), send(owner, "publish", body)]);
  expect(retry).toEqual(item);
  await send(owner, "publish", { ...body, data: { ...data, title: "Replacement" } }, 409);
  for (const query of ["linea", "NF3", "@author", "e4 C5"]) {
    const list = await send(guest, "list", { query });
    expect(list.items).toHaveLength(1);
    expect(list.items[0]).toMatchObject({ ...item, author: owner.username, favorite: false });
  }
  expect((await send(guest, "list", { query: "%" })).items).toEqual([]);
  const read = await send(guest, "read", item);
  expect(read.data).toEqual(data);
  expect(JSON.stringify(read)).not.toMatch(/Private|requestId|digest|owner/);
  await send(guest, "list", { scope: "favorites" }, 401);
  await send(guest, "favorite", { ...item, value: true }, 401);
  for (let i = 0; i < 2; i++) await send(friend, "favorite", { ...item, value: true });
  expect((await send(friend, "list", { scope: "favorites" })).items).toHaveLength(1);
  expect((await send(other, "list", { scope: "favorites" })).items).toHaveLength(0);
  expect((await send(guest, "read", item)).item.favorite).toBe(false);
  await send(friend, "favorite", { ...item, value: false });
  expect((await send(friend, "list", { scope: "favorites" })).items).toHaveLength(0);
  await send(other, "revoke", item, 404);
  await send(other, "hide", item, 404);
  await call(owner, "social/friends/profile", {
    display: "Test",
    avatar: "rook",
    discoverable: true,
    shareProgress: false,
    revision: 0,
  });
  const { items } = await call(other, "social/friends/search", { query: "author" });
  await call(other, "social/friends/block", { id: items[0].id });
  await send(other, "read", item, 404);
  expect((await send(other, "list")).items).toEqual([]);
  expect((await send(guest, "read", item)).data).toEqual(data);
  await send(owner, "revoke", item);
  await send(owner, "revoke", item);
  await send(owner, "publish", body, 409);
  await send(guest, "read", item, 404);
  expect((await send(owner, "list", { scope: "mine" })).items).toEqual([]);
}, 15000);
test("additive schema, pagination, reports, operator-only moderation and deletion survive restart", async () => {
  const directory = mkdtempSync(join(tmpdir(), "community-"));
  clean.push(() => rmSync(directory, { recursive: true, force: true }));
  const file = join(directory, "tempofoil.sqlite");
  const db = new DatabaseSync(file);
  clean.push(() => db.close());
  db.exec(readFileSync("server/schema.sql", "utf8"));
  const one = await launch(directory);
  const owner = await one.register("fixture");
  const reader = await one.register("reader");
  const item = await one.send(owner, "publish", publication());
  for (let i = 0; i < 20; i++) await one.send(owner, "publish", publication());
  const a = await one.send(guest, "list"),
    b = await one.send(guest, "list", { offset: 20 });
  expect(a.more).toBe(true);
  expect(b.more).toBe(false);
  expect(new Set([...a.items, ...b.items].map((x) => x.id)).size).toBe(21);
  const issue = { ...item, reason: "privacy" };
  await one.send(owner, "report", issue, 400);
  await one.send(guest, "report", issue, 401);
  await one.send(reader, "favorite", { ...item, value: true });
  for (let i = 0; i < 2; i++) await one.send(reader, "report", issue);
  await one.stop();
  expect(moderate(db, "queue")).toMatchObject([{ ...item, reports: 1, reason: "privacy" }]);
  expect(moderate(db, "view", item.id).study).toEqual(data);
  moderate(db, "hide", item.id);
  expect(moderate(db, "queue")).toEqual([]);
  const two = await launch(directory);
  await two.send(guest, "read", item, 404);
  await two.send(reader, "read", item, 404);
  expect((await two.send(reader, "list", { scope: "favorites" })).items).toHaveLength(0);
  expect((await two.send(owner, "read", item)).item.hidden).toBe(true);
  moderate(db, "restore", item.id);
  expect((await two.send(reader, "read", item)).item.favorite).toBe(true);
  await two.call(owner, "account", { username: owner.username, password }, 200, "DELETE");
  await two.send(guest, "read", item, 404);
  for (const table of ["community_posts", "community_favorites", "community_reports"])
    expect(db.prepare("SELECT count(*) AS n FROM " + table).get().n).toBe(0);
}, 15000);
