import { readFileSync } from "node:fs";
import { z } from "zod";
import { AccountError } from "./http-error.mjs";

const pair = (a, b) => (a < b ? [a, b] : [b, a]);
const exceptBlocks =
  "NOT EXISTS (SELECT 1 FROM social_blocks b WHERE (owner=?1 AND target=u.id) OR (owner=u.id AND target=?1))";
const person =
  "u.id, u.username, COALESCE(p.display,u.username) AS display, COALESCE(p.avatar,'knight') AS avatar";
const related =
  " FROM social_friends f JOIN users u ON u.id = CASE WHEN f.low=?1 THEN f.high ELSE f.low END LEFT JOIN social_profiles p ON p.user_id=u.id WHERE (f.low=?1 OR f.high=?1) AND " +
  exceptBlocks;
export function blocked(db, a, b) {
  return !!db
    .prepare("SELECT 1 FROM social_blocks WHERE (owner=? AND target=?) OR (owner=? AND target=?)")
    .get(a, b, b, a);
}
export function friends(db, a, b) {
  return (
    !!db.prepare("SELECT 1 FROM social_friends WHERE low=? AND high=? AND accepted=1").get(...pair(a, b)) &&
    !blocked(db, a, b)
  );
}
export function friendList(db, a) {
  return db.prepare("SELECT " + person + related + " AND f.accepted=1 ORDER BY u.username").all({ "?1": a });
}

const reject = (code = 400, message = "invalid") => {
  throw new AccountError(code, message);
};
const hidden = () => reject(404, "missing");
const parse = (schema, body) => {
  const result = schema.safeParse(body);
  if (!result.success) reject();
  return result.data;
};
const profile = z.strictObject({
  display: z
    .string()
    .trim()
    .min(1)
    .max(40)
    .regex(/^[\p{L}\p{N}_-][\p{L}\p{M}\p{N} .'_-]*$/u),
  avatar: z.enum(["knight", "rook", "king", "bishop"]),
  discoverable: z.boolean(),
  shareProgress: z.boolean(),
  revision: z.int().nonnegative(),
});
const search = z.strictObject({
  query: z
    .string()
    .trim()
    .regex(/^[a-z0-9_-]{3,32}$/i),
});
const target = z.strictObject({ id: z.int().positive() });
const report = target.extend({ reason: z.enum(["spam", "abuse", "impersonation"]) });

// The router binds the session after body upload and wraps every operation in one transaction.
export function relations(db) {
  db.exec(readFileSync(new URL("./relations.sql", import.meta.url), "utf8"));
  const getProfile = db.prepare(
    "SELECT display,avatar,discoverable,share_progress,revision FROM social_profiles WHERE user_id=?",
  );
  const contacts = db.prepare(
    "SELECT " +
      person +
      ",f.requester,f.accepted,CASE WHEN f.accepted=1 AND p.share_progress=1 AND json_type(u.snapshot,'$.study.history')='array' THEN json_array_length(u.snapshot,'$.study.history') END AS attempts" +
      related +
      " ORDER BY u.username",
  );
  const lookup = db.prepare(
    "SELECT " +
      person +
      " FROM users u JOIN social_profiles p ON p.user_id=u.id WHERE p.discoverable=1 AND u.id<>?1 AND u.username GLOB ?2 AND " +
      exceptBlocks +
      " ORDER BY u.username LIMIT 20",
  );
  const blocks = db.prepare(
    "SELECT u.id,u.username FROM social_blocks b JOIN users u ON u.id=b.target WHERE owner=? ORDER BY u.username",
  );
  const relation = db.prepare("SELECT requester,accepted FROM social_friends WHERE low=? AND high=?");
  const remove = db.prepare("DELETE FROM social_friends WHERE low=? AND high=?");
  const list = ({ id, username }) => {
    const p = getProfile.get(id);
    const state = {
      profile: {
        display: p?.display ?? username,
        avatar: p?.avatar ?? "knight",
        discoverable: !!p?.discoverable,
        shareProgress: !!p?.share_progress,
        revision: p?.revision ?? 0,
      },
      blocked: blocks.all(id),
      friends: [],
      incoming: [],
      outgoing: [],
    };
    for (const { accepted, requester, attempts, ...who } of contacts.all({ "?1": id })) {
      if (accepted) state.friends.push(attempts == null ? who : { ...who, attempts });
      else state[requester === id ? "outgoing" : "incoming"].push(who);
    }
    return state;
  };
  return (op, body, user) => {
    if (!user) reject(401, "expired");
    const me = user.id;
    if (op === "list") {
      parse(z.strictObject({}), body);
      return list(user);
    }
    if (op === "profile") {
      const next = parse(profile, body),
        previous = list(user);
      const current = previous.profile;
      if (
        current.revision !== 0 &&
        current.display === next.display &&
        current.avatar === next.avatar &&
        current.discoverable === next.discoverable &&
        current.shareProgress === next.shareProgress
      )
        return previous;
      if (current.revision !== next.revision) reject(409, "conflict");
      db.prepare(
        "INSERT INTO social_profiles(user_id,display,avatar,discoverable,share_progress) VALUES(?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET display=excluded.display, avatar=excluded.avatar, discoverable=excluded.discoverable, share_progress=excluded.share_progress, revision=revision+1",
      ).run(me, next.display, next.avatar, +next.discoverable, +next.shareProgress);
      // Leaving discovery closes unsolicited requests. Accepted contacts are unaffected.
      if (!next.discoverable)
        db.prepare("DELETE FROM social_friends WHERE (low=? OR high=?) AND accepted=0 AND requester<>?").run(
          me,
          me,
          me,
        );
      return list(user);
    }
    if (op === "search") {
      const { query } = parse(search, body);
      return { items: lookup.all({ "?1": me, "?2": query.toLowerCase() + "*" }) };
    }
    const { id, reason } = parse(op === "report" ? report : target, body);
    if (id === me) reject();
    const ids = pair(me, id),
      edge = relation.get(...ids);
    const ownBlock = !!db.prepare("SELECT 1 FROM social_blocks WHERE owner=? AND target=?").get(me, id);
    if (op === "unblock") {
      db.prepare("DELETE FROM social_blocks WHERE owner=? AND target=?").run(me, id);
      return list(user);
    }
    if ((!ownBlock && blocked(db, me, id)) || (!edge && !ownBlock && !getProfile.get(id)?.discoverable))
      hidden();
    switch (op) {
      case "block":
        remove.run(...ids);
        db.prepare("INSERT INTO social_blocks(owner,target) VALUES(?,?) ON CONFLICT DO NOTHING").run(me, id);
        break;
      case "report":
        db.prepare(
          "INSERT INTO social_reports(reporter,target,reason,created_at) VALUES(?,?,?,?) ON CONFLICT(reporter,target) DO UPDATE SET reason=excluded.reason WHERE reason<>excluded.reason",
        ).run(me, id, reason, Date.now());
        break;
      case "request":
        if (ownBlock || !getProfile.get(id)?.discoverable) hidden();
        if (edge && edge.requester !== me && !edge.accepted) reject(409, "conflict");
        if (!edge) {
          if (
            db
              .prepare("SELECT count(*) AS count FROM social_friends WHERE requester=? AND accepted=0")
              .get(me).count >= 40
          )
            reject(429, "rate");
          db.prepare("INSERT INTO social_friends(low,high,requester) VALUES(?,?,?)").run(...ids, me);
        }
        break;
      case "accept":
        if (!edge || edge.requester === me) hidden();
        db.prepare("UPDATE social_friends SET accepted=1 WHERE low=? AND high=?").run(...ids);
        break;
      case "cancel":
      case "reject":
      case "remove":
        if (
          !edge ||
          !!edge.accepted !== (op === "remove") ||
          (op !== "remove" && (edge.requester === me) !== (op === "cancel"))
        )
          hidden();
        remove.run(...ids);
        break;
      default:
        reject(404, "unavailable");
    }
    return list(user);
  };
}
