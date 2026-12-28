import { randomUUID, randomBytes, createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { z } from "zod";
import { shareToken, shareId, shareVersion, sharedStudy, shareBytes } from "../src/domain/share.ts";
import { AccountError } from "./http-error.mjs";

const identify = z.strictObject({ username: z.string(), id: shareId, version: shareVersion });
const create = z.strictObject({ username: z.string(), data: sharedStudy });
const update = identify.extend({ data: sharedStudy });
const open = z.strictObject({ token: shareToken });
const hash = (token) => createHash("sha256").update(token).digest();
const link = () => randomBytes(32).toString("base64url");
const reject = (status, message) => {
  throw new AccountError(status, message);
};
const parse = (schema, body) => {
  const result = schema.safeParse(body);
  if (!result.success) reject(400, "invalid");
  return result.data;
};
const fields =
  "id, version, updated_at AS updatedAt, json_extract(payload,'$.title') AS title, json_array_length(payload,'$.lines') AS count";

export function sharing(db, readJson) {
  db.exec(readFileSync(new URL("./share-schema.sql", import.meta.url), "utf8"));
  const list = db.prepare(
    "SELECT " + fields + " FROM repertoire_shares WHERE owner=? ORDER BY updated_at DESC",
  );
  const read = db.prepare("SELECT version,payload FROM repertoire_shares WHERE digest=?");
  const insert = db.prepare(
    "INSERT INTO repertoire_shares(id,owner,digest,updated_at,payload) VALUES(?,?,?,?,?) RETURNING " + fields,
  );
  const revise = db.prepare(
    "UPDATE repertoire_shares SET payload=?, version=version+1, updated_at=? WHERE id=? AND owner=? AND version=? RETURNING " +
      fields,
  );
  const rotate = db.prepare(
    "UPDATE repertoire_shares SET digest=?, version=version+1, updated_at=? WHERE id=? AND owner=? AND version=? RETURNING " +
      fields,
  );
  const revoke = db.prepare("DELETE FROM repertoire_shares WHERE id=? AND owner=? AND version=?");
  return async function route(req, action, current) {
    if (action === "POST /api/shares/read") {
      const { token } = parse(open, await readJson(req, 256));
      const row = read.get(hash(token));
      if (!row) reject(404, "missing");
      return { version: row.version, data: JSON.parse(row.payload) };
    }
    if (!current()) reject(401, "expired");
    if (action === "GET /api/shares") {
      const user = current();
      if (!user) reject(401, "expired");
      return { username: user.username, items: list.all(user.id) };
    }
    const schema =
      action === "POST /api/shares"
        ? create
        : action === "PUT /api/shares"
          ? update
          : action === "DELETE /api/shares" || action === "POST /api/shares/rotate"
            ? identify
            : undefined;
    if (!schema) reject(404, "unavailable");
    const body = parse(schema, await readJson(req, shareBytes));
    // Recheck the session after the upload. Anonymous readers can never mutate.
    const user = current();
    if (!user) reject(401, "expired");
    if (user.username !== body.username) reject(409, "conflict");
    if (schema === create) {
      const token = link();
      const item = insert.get(randomUUID(), user.id, hash(token), Date.now(), JSON.stringify(body.data));
      return { ...item, token };
    }
    const guard = [body.id, user.id, body.version];
    // Ownership and revision are predicates of the same atomic statement.
    if (schema === update)
      return revise.get(JSON.stringify(body.data), Date.now(), ...guard) ?? reject(409, "conflict");
    if (action === "DELETE /api/shares") {
      if (!revoke.run(...guard).changes) reject(409, "conflict");
      return { ok: true };
    }
    const token = link();
    const item = rotate.get(hash(token), Date.now(), ...guard);
    if (!item) reject(409, "conflict");
    return { ...item, token };
  };
}
