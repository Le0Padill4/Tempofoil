import { afterEach, it, expect } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { once } from "node:events";
import { relations, blocked, friends, friendList } from "../server/relations.mjs";
import { createApp } from "../server/index.mjs";

const clean = [];
afterEach(async () => {
  while (clean.length) await clean.pop()();
});
const visible = {
  display: "Peón Ágil",
  avatar: "rook",
  discoverable: true,
  shareProgress: false,
  revision: 0,
};
function setup() {
  const db = new DatabaseSync(":memory:");
  clean.push(() => db.close());
  db.exec("PRAGMA foreign_keys=ON;");
  db.exec(readFileSync(new URL("../server/schema.sql", import.meta.url), "utf8"));
  const insert = db.prepare(
    "INSERT INTO users(username,salt,verifier,snapshot) VALUES(?,zeroblob(16),zeroblob(32),?)",
  );
  for (const name of ["alice", "bob", "amy", "a_c", "abc"])
    insert.run(
      name,
      JSON.stringify({ games: ["private"], study: { history: [{ mistake: "private" }, {}] } }),
    );
  const handler = relations(db);
  const use =
    (id) =>
    (op, body = {}) =>
      handler(op, body, db.prepare("SELECT id,username FROM users WHERE id=?").get(id));
  return { db, a: use(1), b: use(2), c: use(3), use };
}

it("keeps discovery opt-in, validates identity and handles revision conflicts across devices", () => {
  const { db, a, b, c, use } = setup();
  expect(() => use(99)("list")).toThrow("expired");
  expect(a("list").profile).toMatchObject({ discoverable: false, shareProgress: false, revision: 0 });
  expect(a("search", { query: "bob" }).items).toEqual([]);
  expect(() => a("request", { id: 2 })).toThrow("missing");
  expect(() => a("block", { id: 2 })).toThrow("missing");
  expect(() => a("request", { id: 1 })).toThrow("invalid");
  expect(() => a("profile", { ...visible, id: 2 })).toThrow("invalid");
  expect(() => a("profile", { ...visible, display: "<embed>" })).toThrow("invalid");
  expect(() => a("profile", { ...visible, avatar: "evil" })).toThrow("invalid");
  expect(() => a("profile", { ...visible, display: "name\u202Eabc" })).toThrow("invalid");
  expect(() => a("search", { query: "bo*" })).toThrow("invalid");
  expect(() => a("search", { query: "bo" })).toThrow("invalid");
  expect(b("profile", visible).profile.revision).toBe(1);
  expect(b("profile", visible).profile.revision).toBe(1);
  expect(() => b("profile", { ...visible, shareProgress: true })).toThrow("conflict");
  expect(c("search", { query: "BOB" }).items).toEqual([
    { id: 2, username: "bob", display: "Peón Ágil", avatar: "rook" },
  ]);
  use(4)("profile", visible);
  use(5)("profile", visible);
  expect(c("search", { query: "a_c" }).items.map((x) => x.username)).toEqual(["a_c"]);
  relations(db);
  expect(b("list").profile.display).toBe("Peón Ágil");
});

it("enforces direction, distinct pending states, idempotent consent and revocable progress sharing", () => {
  const { db, a, b, c } = setup();
  b("profile", { ...visible, shareProgress: true });
  a("profile", visible);
  a("request", { id: 2 });
  expect(a("request", { id: 2 }).outgoing).toHaveLength(1);
  expect(b("list").incoming).toHaveLength(1);
  expect(() => a("accept", { id: 2 })).toThrow("missing");
  expect(() => a("reject", { id: 2 })).toThrow("missing");
  expect(() => b("cancel", { id: 1 })).toThrow("missing");
  expect(() => b("request", { id: 1 })).toThrow("conflict");
  expect(() => c("accept", { id: 1 })).toThrow("missing");
  expect(() => c("remove", { id: 2 })).toThrow("missing");
  expect(a("list").outgoing[0]).not.toHaveProperty("attempts");
  b("reject", { id: 1 });
  expect(a("list").outgoing).toHaveLength(0);
  a("request", { id: 2 });
  a("cancel", { id: 2 });
  expect(b("list").incoming).toHaveLength(0);
  a("request", { id: 2 });
  expect(b("accept", { id: 1 }).friends[0]).not.toHaveProperty("attempts");
  expect(b("accept", { id: 1 }).friends).toHaveLength(1);
  expect(friends(db, 1, 2)).toBe(true);
  expect(friends(db, 2, 1)).toBe(true);
  expect(friendList(db, 1)).toEqual([{ id: 2, username: "bob", display: "Peón Ágil", avatar: "rook" }]);
  expect(a("list").friends[0].attempts).toBe(2);
  expect(JSON.stringify(a("list"))).not.toContain("private");
  expect(c("search", { query: "bob" }).items[0]).not.toHaveProperty("attempts");
  b("profile", { ...visible, revision: 1 });
  expect(a("list").friends[0]).not.toHaveProperty("attempts");
  expect(() => a("cancel", { id: 2 })).toThrow("missing");
  a("remove", { id: 2 });
  expect(friendList(db, 2)).toEqual([]);
  a("request", { id: 2 });
  b("profile", { ...visible, revision: 2, discoverable: false });
  expect(a("list").outgoing).toEqual([]);
});

it("removes friendships on block, prevents rediscovery and cascades reports and links on deletion", () => {
  const { db, a, b } = setup();
  a("profile", visible);
  b("profile", visible);
  b("request", { id: 1 });
  a("accept", { id: 2 });
  b("report", { id: 1, reason: "abuse" });
  b("report", { id: 1, reason: "abuse" });
  expect(() => a("report", { id: 2, reason: "other" })).toThrow("invalid");
  expect(db.prepare("SELECT count(*) AS count FROM social_reports").get().count).toBe(1);
  expect(a("list")).not.toHaveProperty("reports");
  b("block", { id: 1 });
  expect(b("block", { id: 1 }).blocked).toEqual([{ id: 1, username: "alice" }]);
  expect(blocked(db, 1, 2)).toBe(true);
  expect(blocked(db, 2, 1)).toBe(true);
  expect(friends(db, 1, 2)).toBe(false);
  expect(friendList(db, 2)).toHaveLength(0);
  expect(a("search", { query: "bob" }).items).toHaveLength(0);
  expect(b("search", { query: "alice" }).items).toHaveLength(0);
  expect(() => a("request", { id: 2 })).toThrow("missing");
  expect(() => b("request", { id: 1 })).toThrow("missing");
  a("unblock", { id: 2 });
  expect(blocked(db, 1, 2)).toBe(true);
  b("unblock", { id: 1 });
  expect(blocked(db, 1, 2)).toBe(false);
  expect(a("list").friends).toHaveLength(0);
  b("request", { id: 1 });
  a("block", { id: 2 });
  db.prepare("DELETE FROM users WHERE id=1").run();
  expect(b("list").blocked).toHaveLength(0);
  for (const table of ["social_blocks", "social_friends", "social_reports"])
    expect(db.prepare("SELECT count(*) AS count FROM " + table).get().count).toBe(0);
  expect(db.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
});

it("binds every HTTP mutation to its authenticated account and isolates a third account", async () => {
  const app = createApp({ archiveServices: true, dataDir: ":memory:" });
  app.listen(0, "127.0.0.1");
  await once(app, "listening");
  clean.push(async () => {
    app.close();
    await once(app, "close");
  });
  const origin = "http://127.0.0.1:" + app.address().port;
  const post = async (path, body, cookie = "", username = "") => {
    const res = await fetch(origin + "/api/" + path, {
      method: "POST",
      headers: {
        origin,
        cookie,
        "X-Tempofoil": "1",
        "Content-Type": "application/json",
        "X-Tempofoil-Account": username,
      },
      body: JSON.stringify(body),
    });
    return { code: res.status, cookie: res.headers.get("set-cookie")?.split(";")[0], data: await res.json() };
  };
  const register = async (username) => {
    const session = await post("register", { username, password: "local-fixture-only-18" });
    expect(session.code).toBe(200);
    return (op, body = {}, actor = username) => post("social/friends/" + op, body, session.cookie, actor);
  };
  const one = await register("alpha"),
    two = await register("bravo"),
    other = await register("charlie");
  expect((await post("social/friends/list", {})).code).toBe(401);
  expect((await other("profile", visible, "bravo")).code).toBe(401);
  expect((await two("profile", visible)).code).toBe(200);
  const id = (await one("search", { query: "bra" })).data.items[0].id;
  expect((await one("request", { id })).code).toBe(200);
  const source = (await two("list")).data.incoming[0].id;
  expect((await other("accept", { id: source })).code).toBe(404);
  expect((await two("accept", { id: source })).code).toBe(200);
  expect((await one("list")).data.friends).toHaveLength(1);
  expect((await two("block", { id: source })).code).toBe(200);
  expect((await one("list")).data.friends).toHaveLength(0);
  expect((await one("request", { id })).code).toBe(404);
});
