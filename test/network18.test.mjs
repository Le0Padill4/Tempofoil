import { it, expect, afterEach } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { once } from "node:events";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { copy } from "../scripts/database-copy.mjs";
import { createApp } from "../server/index.mjs";
const cleanup = [];
afterEach(async () => {
  while (cleanup.length) await cleanup.pop()();
});
async function launch(dataDir = ":memory:") {
  const server = createApp({ archiveServices: true, dataDir });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;
  const stop = async () => {
    if (server.listening) {
      server.close();
      await once(server, "close");
    }
  };
  cleanup.push(stop);
  const api = async (path, body, as = {}, method = "POST") => {
    const r = await fetch(origin + "/api/" + path, {
      method,
      headers: {
        origin,
        "Content-Type": "application/json",
        "X-Tempofoil": "1",
        ...(as.username ? { "X-Tempofoil-Account": as.username } : {}),
        cookie: as.cookie ?? "",
      },
      body: body && JSON.stringify(body),
    });
    expect(r.headers.get("cache-control")).toBe("no-store");
    return { code: r.status, body: await r.json(), cookie: r.headers.get("set-cookie")?.split(";")[0] };
  };
  const join = async (username) => {
    const password = "sample-only-" + randomUUID();
    const { cookie, code } = await api("register", { username, password });
    expect(code).toBe(200);
    return { username, password, cookie };
  };
  return { stop, api, join };
}
const settings = { display: "Faro", discoverable: true, shareProgress: false, avatar: "king", revision: 0 };
it("migrates populated SQLite v1, restores into a separate directory and revokes sessions", async () => {
  const dir = mkdtempSync(join(tmpdir(), "tempofoil-v18-"));
  cleanup.push(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "tempofoil.sqlite");
  const legacy = new DatabaseSync(file);
  legacy.exec(readFileSync("server/schema.sql", "utf8"));
  legacy
    .prepare(
      "INSERT INTO users(username,salt,verifier,revision,snapshot) VALUES(?,zeroblob(16),zeroblob(32),3,?)",
    )
    .run("legacy", JSON.stringify({ private: 42 }));
  legacy.close();
  const { stop, api, join: register } = await launch(dir);
  const user = await register("luna");
  expect((await api("social/friends/profile", settings, user)).code).toBe(200);
  const archive = join(dir, "copy.sqlite"),
    next = join(dir, "next");
  await copy("backup", dir, archive);
  await expect(copy("backup", dir, archive)).rejects.toMatchObject({ code: "EEXIST" });
  await stop();
  await expect(copy("restore", dir, archive)).rejects.toMatchObject({ code: "EEXIST" });
  await copy("restore", next, archive);
  const db = new DatabaseSync(join(next, "tempofoil.sqlite"), { readOnly: true });
  expect(db.prepare("PRAGMA user_version").get().user_version).toBe(2);
  expect(db.prepare("SELECT snapshot,revision FROM users WHERE username='legacy'").get()).toEqual({
    snapshot: '{"private":42}',
    revision: 3,
  });
  db.close();
  const service = await launch(next);
  expect((await service.api("social/friends/list", {}, user)).code).toBe(401);
  const login = await service.api("login", { username: user.username, password: user.password });
  expect(
    (await service.api("social/friends/list", {}, { ...user, cookie: login.cookie })).body.profile.display,
  ).toBe(settings.display);
});
it("rotates a one-time recovery code without disclosing it in export, preserves data and invalidates all sessions", async () => {
  const { api, join } = await launch();
  const one = await join("beta");
  const { password, username } = one;
  const two = await api("login", { username, password });
  expect(
    (await api("account", { username, data: { secret: "personal" }, revision: 0 }, one, "PUT")).code,
  ).toBe(200);
  expect((await api("account/code", { username, password: "wrong-passphrase" }, one)).code).toBe(401);
  const old = (await api("account/code", { username, password }, one)).body.code;
  const code = (await api("account/code", { username, password }, one)).body.code;
  const next = { username, password: "new-password-" + randomUUID(), code };
  expect((await api("recover", { ...next, code: old })).code).toBe(401);
  const exportData = await api("account/export", undefined, one, "GET");
  expect(exportData.body.data).toEqual({ secret: "personal" });
  expect(JSON.stringify(exportData.body)).not.toContain(code);
  expect((await api("account/export", undefined, { ...one, username: "other" }, "GET")).code).toBe(401);
  const race = await Promise.all([api("recover", next), api("recover", next)]);
  expect(race.map((r) => r.code).sort()).toEqual([200, 401]);
  for (const user of [one, two]) expect((await api("account", undefined, user, "GET")).code).toBe(401);
  expect((await api("login", { username, password })).code).toBe(401);
  expect((await api("login", next)).body.data.secret).toBe("personal");
});
it("prevents cross-tab writes, keeps social data separate from snapshots and honors blocks throughout discovery and public links", async () => {
  const { api, join } = await launch();
  const a = await join("north"),
    b = await join("south"),
    c = await join("west");
  const op = (name, as, body = {}) => api("social/" + name, body, as);
  expect((await op("friends/profile", { cookie: b.cookie, username: a.username }, settings)).code).toBe(401);
  expect((await op("friends/profile", a, settings)).code).toBe(200);
  const found = (await op("friends/search", b, { query: "north" })).body.items[0];
  const candidate = await op("friends/request", b, { id: found.id });
  expect(candidate.code).toBe(200);
  const id = (await op("friends/list", a)).body.incoming[0].id;
  expect((await op("friends/accept", c, { id })).code).not.toBe(200);
  expect((await op("friends/accept", a, { id })).body.friends).toHaveLength(1);
  const publication = {
    consent: true,
    requestId: randomUUID(),
    data: {
      format: 1,
      title: "Test repertoire",
      lines: [{ moves: ["e4", "c5"], color: "w", annotations: [] }],
    },
  };
  const ref = (await op("community/publish", a, publication)).body;
  expect(ref.id).toBeTruthy();
  expect((await op("community/revoke", c, ref)).code).not.toBe(200);
  expect((await op("community/read", b, ref)).body.data).toEqual(publication.data);
  expect((await op("contests/list", a)).body.available).toBe(false);
  expect((await op("friends/block", a, { id })).body.friends).toHaveLength(0);
  expect((await op("community/read", b, ref)).code).toBe(404);
  expect((await op("community/list", b)).body.items).toHaveLength(0);
  expect((await op("community/revoke", a, ref)).code).toBe(200);
  expect((await op("community/read", c, ref)).code).toBe(404);
  expect((await api("account", { username: a.username, password: a.password }, a, "DELETE")).code).toBe(200);
  expect((await op("friends/list", a)).code).toBe(401);
});
