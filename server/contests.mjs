import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { blocked, friends, friendList } from "./relations.mjs";
import {
  adjudicate,
  assign,
  available,
  compatible,
  parse,
  rank,
  reject,
  reviewAfter,
} from "./contests-contract.mjs";

const day = 86400000;
function week(now) {
  const start = Math.floor(now / day) * day - ((new Date(now).getUTCDay() + 6) % 7) * day;
  return { start, end: start + 7 * day };
}
function unpack(row) {
  return { ...row, offering: JSON.parse(row.offering), definition: JSON.parse(row.definition) };
}
function deadline(event, entry) {
  const { seconds } = event.offering;
  return seconds && entry?.started ? Math.min(event.ends, entry.started + seconds * 1000) : event.ends;
}
const slot = (p, o, pair, round) => JSON.stringify([p.policy, o.id, o.version, pair, round]);

// Called under the authenticated social router's write transaction, including all provider calls.
// Event definitions and server clocks are pinned before any response is shown to a participant.
export function contests(db, policy) {
  db.exec(readFileSync(new URL("./contests.sql", import.meta.url), "utf8"));
  const get = db.prepare("SELECT * FROM contest_events WHERE id=?");
  const bySlot = db.prepare("SELECT * FROM contest_events WHERE slot=?");
  const entry = db.prepare("SELECT * FROM contest_entries WHERE event=? AND member=?");
  const register = db.prepare(
    "INSERT INTO contest_entries(event,member,registered) VALUES(?,?,?) ON CONFLICT DO NOTHING",
  );
  const history = db.prepare(`SELECT e.* FROM contest_events e WHERE e.sender=? OR e.recipient=? OR
    EXISTS(SELECT 1 FROM contest_entries x WHERE x.event=e.id AND x.member=?) ORDER BY ends DESC, rowid DESC LIMIT 100`);
  const consent = db.prepare("SELECT audience FROM contest_opt_in WHERE member=?");
  const opponents = db.prepare(`SELECT c.member,u.username,c.score,c.valid FROM contest_entries c
    JOIN users u ON u.id=c.member WHERE c.event=? AND c.member<>? AND c.submitted IS NOT NULL`);
  const competing = db.prepare(`SELECT c.member,c.event,c.score,c.valid,c.submitted,u.username,o.audience,
    e.offering,json_extract(e.definition,'$.id') AS challenge
    FROM contest_entries c JOIN contest_events e ON e.id=c.event
    JOIN users u ON u.id=c.member JOIN contest_opt_in o ON o.member=c.member
    WHERE c.submitted>=? AND c.submitted<? AND e.sender IS NULL AND o.audience<>'private'
    AND json_extract(e.definition,'$.policy')=?`);
  function authorize(event, actor) {
    if (!event.sender) return true;
    if (event.sender !== actor && event.recipient !== actor) return false;
    return friends(db, event.sender, event.recipient);
  }
  function find(id, actor) {
    const raw = get.get(id);
    if (!raw || !authorize(raw, actor)) reject(404, "unavailable");
    return unpack(raw);
  }
  function rating(input, actor, now, peers) {
    if (typeof policy.rankChallenges !== "function") reject(503, "unavailable");
    const range = week(now);
    if (input.event) {
      const e = find(input.event, actor);
      if (e.sender || !entry.get(e.id, actor)) reject(404, "unavailable");
      range.start = e.offering.startsAt;
      range.end = e.ends;
    }
    const verified = [];
    const names = new Map();
    for (const r of competing.all(range.start, range.end, policy.policy)) {
      if (input.event && input.event !== r.event) continue;
      const peer = peers.has(r.member);
      if (
        r.member !== actor &&
        (((input.board === "friends" || r.audience === "friends") && !peer) || blocked(db, actor, r.member))
      )
        continue;
      const { id, version, scope, category, difficulty } = JSON.parse(r.offering);
      if (
        (input.board === "openings" && scope !== "opening") ||
        (input.board === "independent" && scope !== "exercise") ||
        (input.board === "challenges" && scope !== "daily")
      )
        continue;
      names.set(r.member, r.username);
      verified.push({
        member: r.member,
        event: r.event,
        challenge: r.challenge,
        id,
        version,
        scope,
        category,
        difficulty,
        valid: Boolean(r.valid),
        score: r.score,
        submitted: r.submitted,
      });
    }
    return {
      ...range,
      rows: verified.length
        ? rank(policy, { ...range, policy: policy.policy, board: input.board, verified }, names)
        : [],
    };
  }
  function issue(offer, actor, now, rival, round) {
    if (rival !== undefined && !friends(db, actor, rival)) reject(404, "unavailable");
    if (now >= offer.expiresAt) reject();
    const key = slot(policy, offer, rival ? [Math.min(actor, rival), Math.max(actor, rival)] : null, round);
    const prior = bySlot.get(key);
    let event;
    if (prior) {
      event = unpack(prior);
      if (!isDeepStrictEqual(offer, event.offering)) reject();
    } else {
      const id = randomUUID();
      const definition = assign(policy, offer, id);
      db.prepare(
        "INSERT INTO contest_events(id,slot,offering,definition,sender,recipient,ends) VALUES(?,?,?,?,?,?,?)",
      ).run(
        id,
        key,
        JSON.stringify(offer),
        JSON.stringify(definition),
        rival ? actor : null,
        rival ?? null,
        offer.expiresAt,
      );
      event = { id };
    }
    register.run(event.id, actor, now);
    return { event: event.id };
  }
  return (op, body, user) => {
    if (!user) reject(401, "expired");
    const input = parse(op, body);
    const now = Date.now();
    const actor = user.id;
    if (op === "privacy") {
      db.prepare(
        "INSERT INTO contest_opt_in VALUES(?,?) ON CONFLICT(member) DO UPDATE SET audience=excluded.audience",
      ).run(actor, input.audience);
      return { ok: true };
    }
    const audience = consent.get(actor)?.audience ?? "private";
    const active = compatible(policy);
    if (op === "list" && !active) return { available: false, audience };
    if (!active) reject(503, "unavailable");
    const peers = new Map(friendList(db, actor).map(({ id, username }) => [id, username]));
    if (op === "ranking") return rating(input, actor, now, peers);
    const offerings = () => available(policy, now);
    if (op === "list") {
      const options = offerings();
      const events = history
        .all(actor, actor, actor)
        .filter((e) => authorize(e, actor))
        .map(unpack)
        .map((e) => {
          const mine = entry.get(e.id, actor);
          const rival = e.sender === actor ? e.recipient : e.sender;
          const result = mine?.submitted
            ? { valid: Boolean(mine.valid), score: mine.score, submitted: mine.submitted }
            : null;
          const until = deadline(e, mine);
          const supported = policy.policy === e.definition.policy;
          const comparison = result
            ? opponents
                .all(e.id, actor)
                .filter(
                  (r) =>
                    r.member === rival ||
                    (peers.has(r.member) && ["public", "friends"].includes(consent.get(r.member)?.audience)),
                )
                .map(({ username, score }) => ({ username, score }))
            : [];
          return {
            event: e.id,
            offering: e.offering,
            until,
            started: mine?.started ?? null,
            result,
            comparison,
            rival: peers.get(rival),
            incoming: e.recipient === actor,
            supported,
            review: !!(supported && result && now >= e.ends && typeof policy.reviewChallenge === "function"),
            rematch: !!(
              rival &&
              options.some((o) => o.id === e.offering.id && o.scope === "friend") &&
              mine?.submitted &&
              entry.get(e.id, rival)?.submitted
            ),
          };
        });
      return {
        available: true,
        ranking: typeof policy.rankChallenges === "function",
        audience,
        now,
        offerings: options,
        events,
        friends: [...peers].map(([id, username]) => ({ id, username })),
      };
    }
    if (op === "register" || op === "create") {
      const offer = offerings().find((x) => x.id === input.id && x.version === input.version);
      if (!offer || (op === "create") !== (offer.scope === "friend")) reject(400, "invalid");
      return issue(offer, actor, now, input.friend, null);
    }
    const event = find(input.event, actor);
    const mine = entry.get(event.id, actor);
    const definition = event.definition;
    if (op === "rematch") {
      const rival = event.sender === actor ? event.recipient : event.sender;
      if (!rival || !mine?.submitted || !entry.get(event.id, rival)?.submitted) reject();
      const offer = offerings().find((o) => o.id === event.offering.id && o.scope === "friend");
      if (!offer) reject();
      return issue(offer, actor, now, rival, event.id);
    }
    if (definition.policy !== policy.policy) reject(503, "unavailable");
    if (op === "review") {
      if (!mine?.submitted || now < event.ends) reject();
      return {
        review: reviewAfter(policy, { definition, answer: JSON.parse(mine.answer), lang: input.lang }),
      };
    }
    if (
      now < event.offering.startsAt ||
      now >= deadline(event, mine) ||
      mine?.submitted ||
      (!event.sender && !mine)
    )
      reject();
    if (op === "start") {
      register.run(event.id, actor, now);
      db.prepare("UPDATE contest_entries SET started=coalesce(started,?) WHERE event=? AND member=?").run(
        now,
        event.id,
        actor,
      );
      return { exercise: definition.exercise, now, until: deadline(event, entry.get(event.id, actor)) };
    }
    if (!mine?.started || now < mine.started) reject();
    const { score, valid } = adjudicate(policy, definition, input.answer, now - mine.started);
    const saved = db
      .prepare(`UPDATE contest_entries SET submitted=?,answer=?,valid=?,score=?
      WHERE event=? AND member=? AND submitted IS NULL AND started IS NOT NULL`)
      .run(now, JSON.stringify(input.answer), Number(valid), score, event.id, actor);
    if (!saved.changes) reject();
    return { score, valid };
  };
}
