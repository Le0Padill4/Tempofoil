import { social, atomic } from "./social.mjs";
import { sharing } from "./shares.mjs";
import { applyPatch } from "./snapshot.mjs";
import { AccountError } from "./http-error.mjs";

export { AccountError };

import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { promisify } from "node:util";

const hashPassword = promisify(scrypt);
const sessionLifetime = 7 * 24 * 60 * 60;
const maxSnapshot = 8 * 1024 * 1024;
const maxAuthBody = 2048;
const tokenDigest = (token) => createHash("sha256").update(token).digest();
const snapshot = (row) => ({
  username: row.username,
  revision: row.revision,
  data: JSON.parse(row.snapshot),
});
const reject = (status, code) => {
  throw new AccountError(status, code);
};
function credentials(input) {
  const { username, password } = input;
  if (
    typeof username !== "string" ||
    !/^[a-z0-9_-]{3,32}$/i.test(username) ||
    typeof password !== "string" ||
    password.length < 12 ||
    password.length > 128
  )
    reject(400, "invalid");
  return { username: username.toLowerCase(), password };
}

function validateTree(object, depth = 0) {
  if (!object || typeof object !== "object") return;
  if (depth > 40) reject(400, "invalid");
  for (const key of Object.keys(object)) {
    if (["__proto__", "prototype", "constructor"].includes(key)) reject(400, "invalid");
    validateTree(object[key], depth + 1);
  }
}

async function readJson(req, max) {
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") reject(415, "invalid");
  if (Number(req.headers["content-length"]) > max) reject(413, "tooLarge");
  const chunks = [];
  let length = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    if (length > max) reject(413, "tooLarge");
    chunks.push(chunk);
  }
  let input;
  try {
    input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    reject(400, "invalid");
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) reject(400, "invalid");
  validateTree(input);
  return input;
}

// In-process fixed windows. Trust the socket peer only, never forwarded IPs.
function limiter() {
  const pending = new Map();
  return (id, max) => {
    const now = Date.now();
    const current = pending.get(id);
    if (current && current.until > now) {
      if (++current.count > max) reject(429, "rate");
    } else {
      if (pending.size > 1024) {
        for (const [key, entry] of pending) if (entry.until <= now) pending.delete(key);
        if (pending.size > 1024) reject(429, "rate");
      }
      pending.set(id, { count: 1, until: now + 60_000 });
    }
  };
}

export function accounts(file, secure, policy) {
  const db = new DatabaseSync(file);
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000; PRAGMA secure_delete=ON;");
  const version = db.prepare("PRAGMA user_version").get().user_version;
  if (version === 0) db.exec(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  else if (version !== 1 && version !== 2) throw Error("Unknown account database version");
  const share = sharing(db, readJson);
  const network = social(db, readJson, policy);
  const actor = db.prepare(
    "SELECT users.id, users.username, users.revision FROM users JOIN sessions ON users.id=sessions.user_id WHERE digest=? AND expires>?",
  );
  const lookup = db.prepare("SELECT * FROM users WHERE username=?");
  const session = db.prepare(
    "SELECT users.* FROM users JOIN sessions ON users.id=sessions.user_id WHERE digest=? AND expires>?",
  );
  const create = db.prepare("INSERT INTO users(username,salt,verifier) VALUES(?,?,?) ON CONFLICT DO NOTHING");
  const revoke = db.prepare("DELETE FROM sessions WHERE digest=?");
  const others = db.prepare("DELETE FROM sessions WHERE user_id=? AND digest<>?");
  const issue = db.prepare("INSERT INTO sessions(digest,user_id,expires) VALUES(?,?,?)");
  const prune = db.prepare("DELETE FROM sessions WHERE expires<=?");
  const remove = db.prepare("DELETE FROM users WHERE id=?");
  const save = db.prepare("UPDATE users SET snapshot=?,revision=revision+1 WHERE id=? AND revision=?");
  const limit = limiter();
  const name = secure ? "__Host-tempofoil" : "tempofoil-local";
  const cookie = (res, token) =>
    res.setHeader(
      "Set-Cookie",
      `${name}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${token ? sessionLifetime : 0}${secure ? "; Secure" : ""}`,
    );
  let outstanding = 0;
  const derive = async (password, salt) => {
    if (outstanding >= 2) reject(429, "rate");
    outstanding++;
    try {
      return await hashPassword(password, salt, 32, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 });
    } finally {
      outstanding--;
    }
  };
  async function route(req, res, path) {
    const addr = req.socket.remoteAddress || "unknown";
    limit(`api:${addr}`, 120);
    if (
      req.headers["x-tempofoil"] !== "1" ||
      (req.headers["sec-fetch-site"] && req.headers["sec-fetch-site"] !== "same-origin")
    )
      reject(403, "invalid");
    const token = (req.headers.cookie || "")
      .split(";")
      .map((v) => v.trim())
      .find((v) => v.startsWith(`${name}=`))
      ?.slice(name.length + 1);
    const digest = tokenDigest(token || "");
    const action = `${req.method} ${path}`;
    if (path.startsWith("/api/social/")) return network(req, path, () => actor.get(digest, Date.now()));
    if (path === "/api/shares" || path.startsWith("/api/shares/"))
      return share(req, action, () => actor.get(digest, Date.now()));
    if (action === "GET /api/account/export") {
      limit(`archive:${addr}`, 6);
      const user = session.get(digest, Date.now());
      if (!user || req.headers["x-tempofoil-account"] !== user.username) reject(401, "expired");
      const owned = (sql) => db.prepare(sql).all(user.id);
      const studies = (sql) =>
        owned(sql).map(({ payload, ...row }) => ({ ...row, study: JSON.parse(payload) }));
      return {
        format: "tempofoil-account-v2",
        ...snapshot(user),
        profile: owned(
          "SELECT display,avatar,discoverable,share_progress,revision FROM social_profiles WHERE user_id=?",
        ),
        contacts: db
          .prepare("SELECT low,high,requester,accepted FROM social_friends WHERE low=? OR high=?")
          .all(user.id, user.id),
        blocked: owned("SELECT target FROM social_blocks WHERE owner=?"),
        reports: owned("SELECT target,reason,created_at FROM social_reports WHERE reporter=?"),
        unlisted: studies("SELECT id,version,updated_at,payload FROM repertoire_shares WHERE owner=?"),
        publications: studies(
          "SELECT id,created,hidden,payload FROM community_posts WHERE owner=? AND payload IS NOT NULL",
        ),
        favorites: owned("SELECT post FROM community_favorites WHERE user_id=?"),
        communityReports: owned("SELECT post,reason,created FROM community_reports WHERE reporter=?"),
        visibility: owned("SELECT audience FROM contest_opt_in WHERE member=?"),
        results: owned(
          "SELECT event,offering,ends,registered,started,submitted,answer,valid,score FROM contest_entries JOIN contest_events ON id=event WHERE member=?",
        ),
      };
    }
    if (action === "POST /api/account/code") {
      limit(`auth:${addr}`, 12);
      const { username, password } = credentials(await readJson(req, maxAuthBody));
      const user = session.get(digest, Date.now());
      if (!user || user.username !== username) reject(401, "expired");
      if (!timingSafeEqual(await derive(password, user.salt), user.verifier)) reject(401, "credentials");
      const code = randomBytes(24).toString("base64url");
      return atomic(db, () => {
        if (actor.get(digest, Date.now())?.id !== user.id) reject(401, "expired");
        db.prepare("INSERT OR REPLACE INTO recovery(user_id,digest) VALUES(?,?)").run(
          user.id,
          tokenDigest(code),
        );
        return { code };
      });
    }
    if (action === "POST /api/recover") {
      limit(`auth:${addr}`, 12);
      const body = await readJson(req, maxAuthBody);
      const { username, password } = credentials(body);
      if (typeof body.code !== "string" || !/^[a-zA-Z0-9_-]{32}$/.test(body.code)) reject(401, "credentials");
      const salt = randomBytes(16);
      const verifier = await derive(password, salt);
      return atomic(db, () => {
        const user = lookup.get(username);
        if (
          !user ||
          !db
            .prepare("DELETE FROM recovery WHERE user_id=? AND digest=?")
            .run(user.id, tokenDigest(body.code)).changes
        )
          reject(401, "credentials");
        db.prepare("UPDATE users SET salt=?,verifier=? WHERE id=?").run(salt, verifier, user.id);
        db.prepare("DELETE FROM sessions WHERE user_id=?").run(user.id);
        return { ok: true };
      });
    }
    if (action === "POST /api/register" || action === "POST /api/login") {
      limit(`auth:${addr}`, 12);
      const { username, password } = credentials(await readJson(req, maxAuthBody));
      const row = lookup.get(username);
      const register = action === "POST /api/register";
      const salt = register || !row ? randomBytes(16) : row.salt;
      const verifier = await derive(password, salt);
      if (register) {
        if (!create.run(username, salt, verifier).changes) reject(409, "taken");
      } else if (!row || !timingSafeEqual(row.verifier, verifier)) reject(401, "credentials");
      const user = lookup.get(username);
      if (!user || (!register && (row.id !== user.id || !timingSafeEqual(row.verifier, user.verifier))))
        reject(401, "credentials");
      const fresh = randomBytes(32).toString("base64url");
      prune.run(Date.now());
      revoke.run(digest);
      issue.run(tokenDigest(fresh), user.id, Date.now() + sessionLifetime * 1000);
      cookie(res, fresh);
      return snapshot(user);
    }
    if (action === "POST /api/logout") {
      const user = actor.get(digest, Date.now());
      if (!user || user.username !== req.headers["x-tempofoil-account"]) reject(401, "expired");
      revoke.run(digest);
      cookie(res, "");
      return { ok: true };
    }
    if (action === "GET /api/account/revision") {
      const user = actor.get(digest, Date.now());
      if (!user) reject(401, "expired");
      return { username: user.username, revision: user.revision };
    }
    if (action === "GET /api/account") {
      const user = session.get(digest, Date.now());
      if (!user) reject(401, "expired");
      return snapshot(user);
    }
    if (action === "POST /api/account/revoke") {
      const body = await readJson(req, maxAuthBody);
      const user = session.get(digest, Date.now());
      if (!user) reject(401, "expired");
      if (body.username !== user.username) reject(409, "conflict");
      return { revoked: others.run(user.id, digest).changes };
    }
    if (action === "PATCH /api/account") {
      const body = await readJson(req, maxSnapshot);
      const user = session.get(digest, Date.now());
      if (!user) reject(401, "expired");
      if (body.username !== user.username || body.revision !== user.revision) reject(409, "conflict");
      const next = applyPatch(JSON.parse(user.snapshot), body.patch);
      const payload = JSON.stringify(next);
      if (Buffer.byteLength(payload) > maxSnapshot) reject(413, "tooLarge");
      if (!save.run(payload, user.id, user.revision).changes) reject(409, "conflict");
      return { username: user.username, revision: user.revision + 1 };
    }
    if (action === "PUT /api/account" || action === "DELETE /api/account") {
      const saving = action.startsWith("PUT");
      if (!saving) limit(`auth:${addr}`, 12);
      const body = await readJson(req, saving ? maxSnapshot : maxAuthBody);
      const user = session.get(digest, Date.now());
      if (!user) reject(401, "expired");
      if (body.username !== user.username) reject(409, "conflict");
      if (saving) {
        if (
          !Number.isSafeInteger(body.revision) ||
          body.revision < 0 ||
          !body.data ||
          typeof body.data !== "object" ||
          Array.isArray(body.data)
        )
          reject(400, "invalid");
        const payload = JSON.stringify(body.data);
        if (!save.run(payload, user.id, body.revision).changes) reject(409, "conflict");
        return { username: user.username, revision: body.revision + 1, data: body.data };
      }
      const { password } = credentials(body);
      if (!timingSafeEqual(await derive(password, user.salt), user.verifier)) reject(401, "credentials");
      if (session.get(digest, Date.now())?.id !== user.id) reject(401, "expired");
      remove.run(user.id);
      cookie(res, "");
      return { ok: true };
    }
    reject(404, "unavailable");
  }
  return { route, close: () => db.close() };
}
