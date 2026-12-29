import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { z } from "zod";
import { shareId, sharedStudy, shareBytes } from "../src/domain/share.ts";
import { blocked } from "./relations.mjs";
import { AccountError } from "./http-error.mjs";

const publish = z.strictObject({
  consent: z.literal(true),
  requestId: shareId,
  data: sharedStudy.refine(
    ({ title, lines }) => !/[\p{Cc}\p{Cf}]/u.test(title) && lines.every((l) => !l.annotations.length),
  ),
});
const search = z.strictObject({
  query: z.string().trim().max(100).default(""),
  scope: z.enum(["mine", "favorites", "all"]).default("all"),
  offset: z.int().nonnegative().default(0),
});
const byId = z.strictObject({ id: shareId });
const schemas = new Map([
  ["read", byId],
  ["revoke", byId],
  ["favorite", byId.extend({ value: z.boolean() })],
  ["report", byId.extend({ reason: z.enum(["spam", "abuse", "privacy", "other"]) })],
]);
const reject = (status = 404, code = "missing") => {
  throw new AccountError(status, code);
};
const parse = (schema, body) => {
  const value = schema.safeParse(body);
  return value.success ? value.data : reject(400, "invalid");
};
const normalize = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
const pageSize = 20;
const fields = `c.id, c.owner, c.created AS createdAt, c.hidden, u.username AS author,
  json_extract(c.payload,'$.title') AS title, json_array_length(c.payload,'$.lines') AS count,
  EXISTS(SELECT 1 FROM community_favorites f WHERE f.user_id=$actor AND f.post=c.id) AS favorite`;
const metadata = ({ id, createdAt, author, title, count, hidden, favorite }) => ({
  id,
  createdAt,
  author,
  title,
  count,
  hidden: !!hidden,
  favorite: !!favorite,
});

export function community(db) {
  db.exec(readFileSync(new URL("./community.sql", import.meta.url), "utf8"));
  const one = db.prepare(`SELECT ${fields}, c.payload FROM community_posts c JOIN users u ON u.id=c.owner
    WHERE c.id=$id AND c.payload IS NOT NULL AND (c.hidden=0 OR c.owner=$actor)`);
  const list = db.prepare(`SELECT ${fields} FROM community_posts c JOIN users u ON u.id=c.owner
    WHERE c.payload IS NOT NULL AND (c.hidden=0 OR $scope='mine')
    AND ($scope!='mine' OR c.owner=$actor)
    AND ($scope!='favorites' OR EXISTS(SELECT 1 FROM community_favorites f WHERE f.user_id=$actor AND f.post=c.id))
    AND NOT EXISTS (SELECT 1 FROM social_blocks WHERE (owner=$actor AND target=c.owner) OR (owner=c.owner AND target=$actor))
    AND ($query='' OR instr(c.search_key,$query)>0 OR instr('@'||u.username,$query)>0)
    ORDER BY c.created DESC,c.id LIMIT ${pageSize + 1} OFFSET $offset`);
  // The outer social router authenticates again after upload and wraps each operation in one transaction.
  return (op, body, user) => {
    const actor = user?.id ?? null;
    if (!actor && op !== "read" && op !== "list") reject(401, "expired");
    if (op === "list") {
      const { query, scope, offset } = parse(search, body);
      if (scope !== "all" && !actor) reject(401, "expired");
      const rows = list.all({ actor, query: normalize(query), scope, offset });
      return { items: rows.slice(0, pageSize).map(metadata), more: rows.length > pageSize };
    }
    if (op === "publish") {
      const { requestId, data } = parse(publish, body);
      const payload = JSON.stringify(data);
      if (Buffer.byteLength(payload) > shareBytes) reject(413, "tooLarge");
      const existing = db
        .prepare("SELECT id,payload FROM community_posts WHERE owner=? AND request_id=?")
        .get(actor, requestId);
      if (existing) return existing.payload === payload ? { id: existing.id } : reject(409, "conflict");
      const id = randomUUID();
      const key = normalize([data.title, ...data.lines.map((l) => l.moves.join(" "))].join("\n"));
      db.prepare(
        "INSERT INTO community_posts(id,owner,request_id,created,payload,search_key) VALUES(?,?,?,?,?,?)",
      ).run(id, actor, requestId, Date.now(), payload, key);
      return { id };
    }
    const schema = schemas.get(op);
    if (!schema) reject();
    const { id, value, reason } = parse(schema, body);
    if (op === "revoke") {
      // Keep only the request ID tombstone to prevent accidental replay after revocation.
      if (
        !db
          .prepare("UPDATE community_posts SET payload=NULL, search_key=NULL WHERE id=? AND owner=?")
          .run(id, actor).changes
      )
        reject();
      db.prepare("DELETE FROM community_favorites WHERE post=?").run(id);
      db.prepare("DELETE FROM community_reports WHERE post=?").run(id);
      return { ok: true };
    }
    const row = one.get({ id, actor });
    if (!row || (actor && blocked(db, actor, row.owner))) reject();
    if (op === "read") return { item: metadata(row), data: JSON.parse(row.payload) };
    if (op === "favorite") {
      if (value)
        db.prepare("INSERT INTO community_favorites(user_id,post) VALUES(?,?) ON CONFLICT DO NOTHING").run(
          actor,
          id,
        );
      else db.prepare("DELETE FROM community_favorites WHERE user_id=? AND post=?").run(actor, id);
    } else {
      if (actor === row.owner) reject(400, "invalid");
      db.prepare(
        "INSERT INTO community_reports(post,reporter,reason,created) VALUES(?,?,?,?) ON CONFLICT DO NOTHING",
      ).run(id, actor, reason, Date.now());
    }
    return { ok: true };
  };
}
