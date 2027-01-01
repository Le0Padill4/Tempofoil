import { openDB } from "idb";
import { Chess } from "chess.js";
import { z } from "zod";
import {
  assessmentSchema,
  evaluationSchema,
  settingsSchema,
  ENGINE_VERSION,
  CLASSIFIER_VERSION,
  type Settings,
} from "../domain/analysis";
import type { EvaluatedDecision } from "../domain/review-search";

type Source = { id: string; fen: string; moves: readonly string[]; provider?: string };
const manualSlot = "tempofoil:manual-analysis:v1";
const lifetime = 24 * 3600 * 1000;
const purpose = z.enum(["game", "limited", "rating"]);
export type ReviewPurpose = z.infer<typeof purpose>;
const payload = z.object({
  version: z.literal(ENGINE_VERSION + "+" + CLASSIFIER_VERSION),
  at: z.number().int(),
  generation: z.string().max(80).optional(),
  key: z.string().max(64 * 1024),
  settings: settingsSchema,
  purpose: purpose.optional(),
  retryLimited: z.boolean().optional(),
  rows: z.array(z.object({ root: evaluationSchema, assessment: assessmentSchema })).max(2048),
});
function reviewPurpose(snapshot: { purpose?: ReviewPurpose; retryLimited?: boolean }): ReviewPurpose {
  return snapshot.purpose ?? (snapshot.retryLimited ? "limited" : "game");
}

// Four bounded, versioned scratch slots alongside the local profile. They
// never enter backups, sync or the settings revision. The tab mirror also
// covers a pagehide that interrupts an IndexedDB transaction.
const limit = 4_000_000;
const eligible = (game: Source) => game.provider !== "demo" && game.provider !== "simulation";
let writes = Promise.resolve();

async function storage(slot: string, edit?: (before: string | undefined) => string | undefined) {
  if (typeof indexedDB === "undefined") return;
  // Open only after the profile database is initialized. Never create a
  // partial database if storage was cleared from a different tab.
  const db = await openDB("tempofoil", 1, {
    upgrade(_db, _old, _next, tx) {
      tx.abort();
    },
  });
  try {
    if (!edit) return await db.get("profiles", slot);
    const tx = db.transaction("profiles", "readwrite");
    // Register the transaction rejection handler before any request fails.
    const done = tx.done.catch(() => undefined);
    const before = await tx.store.get(slot);
    const next = edit(before);
    if (next !== before) {
      if (next === undefined) await tx.store.delete(slot);
      else await tx.store.put(next, slot);
    }
    await done;
    return before;
  } finally {
    db.close();
  }
}

function update(slot: string, edit: (before: string | undefined) => string | undefined) {
  writes = writes
    .then(async () => {
      await storage(slot, edit);
    })
    .catch(() => {
      /* Tab storage remains usable at quota. */
    });
  return writes;
}
function key(game: Source) {
  return JSON.stringify([game.id, game.fen, game.moves]);
}
// A reload can abort the pending IndexedDB delete. Invalidate matching
// scratch work synchronously first. A later save belongs to the new turn,
// even if a test clock or mobile browser returns the same millisecond.
const cancellationRecord = z.object({
  id: z.string().max(128),
  token: z.string().min(1).max(80),
  at: z.number().int(),
});
function cancellation(game: Source, slot: string, cancel = false) {
  if (slot !== manualSlot) return;
  const name = slot + ":cancelled";
  for (const storage of ["localStorage", "sessionStorage"] as const) {
    try {
      const store = globalThis[storage];
      if (!store) continue;
      const now = Date.now();
      let previous: unknown;
      try {
        previous = JSON.parse(store.getItem(name) ?? "null");
      } catch {
        previous = null;
      }
      const recent = (Array.isArray(previous) ? previous.slice(0, 100) : [previous]).flatMap(
        (raw: unknown) => {
          if (!raw) return [];
          const marker = cancellationRecord.safeParse(raw);
          return marker.success && marker.data.at <= now && now - marker.data.at < lifetime
            ? [marker.data]
            : [];
        },
      );
      if (cancel) {
        const token = globalThis.crypto.randomUUID();
        const other = recent.filter((v) => v.id !== game.id);
        store.setItem(name, JSON.stringify([{ id: game.id, token, at: now }, ...other.slice(0, 99)]));
        return token;
      }
      const current = recent.find((v) => v.id === game.id);
      if (current) return current.token;
    } catch {
      // A restricted browser may only support the tab-local mirror.
    }
  }
}
export function saveReview(
  game: Source,
  settings: Settings,
  completed: Map<number, EvaluatedDecision>,
  slot = manualSlot,
  purpose: ReviewPurpose = "game",
) {
  if (!completed.size || !eligible(game)) return;
  try {
    const generation = cancellation(game, slot);
    const data = JSON.stringify({
      version: ENGINE_VERSION + "+" + CLASSIFIER_VERSION,
      generation,
      at: Date.now(),
      key: key(game),
      settings,
      purpose,
      rows: [...completed.values()],
    });
    if (data.length > limit) return;
    try {
      sessionStorage.setItem(slot, data);
    } catch {
      /* IndexedDB may still work. */
    }
    const count = completed.size;
    return update(slot, (before) => {
      if (generation !== cancellation(game, slot)) return before;
      if (before)
        try {
          const other = JSON.parse(before);
          // A later event in a less advanced tab should not regress this pass.
          if (
            other.key === key(game) &&
            (!generation || generation === other.generation) &&
            other.version === ENGINE_VERSION + "+" + CLASSIFIER_VERSION &&
            other.at <= Date.now() &&
            Date.now() - other.at < lifetime &&
            other.settings.depth === settings.depth &&
            other.settings.multiPV === settings.multiPV &&
            other.settings.timeMs === settings.timeMs &&
            reviewPurpose(other) === purpose &&
            other.rows.length > count
          )
            return before;
        } catch {
          /* Replace an invalid checkpoint. */
        }
      return data;
    });
  } catch {
    /* Private mode or quota. The pause still works in memory. */
  }
}

export function removeReview(game: Source, slot = manualSlot) {
  if (!eligible(game)) return;
  const generation = cancellation(game, slot, true);
  try {
    const data = sessionStorage.getItem(slot);
    if (data && JSON.parse(data)?.key === key(game)) sessionStorage.removeItem(slot);
  } catch {
    /* No tab storage. */
  }
  return update(slot, (before) => {
    try {
      if (!before) return;
      const record = JSON.parse(before);
      return record?.key !== key(game) ||
        (generation && (record?.generation === generation || cancellation(game, slot) !== generation))
        ? before
        : undefined;
    } catch {
      return undefined;
    }
  });
}

function decode(game: Source, data: unknown, slot: string) {
  try {
    if (!eligible(game) || typeof data !== "string" || !data || data.length > limit) return;
    const snapshot = payload.parse(JSON.parse(data));
    if (snapshot.key !== key(game) || Date.now() - snapshot.at > lifetime || snapshot.at > Date.now()) return;
    const generation = cancellation(game, slot);
    if (generation && snapshot.generation !== generation) return;
    const board = new Chess(game.fen);
    const completed = new Map<number, EvaluatedDecision>();
    const selected = new Map(snapshot.rows.map((row) => [row.assessment.ply - 1, row]));
    for (const [i, san] of game.moves.entries()) {
      const actual = board.move(san, { strict: true });
      const decision = selected.get(i);
      if (!decision) continue;
      const { assessment: m, root } = decision;
      if (
        m.fen !== actual.before ||
        m.san !== san ||
        actual.lan !== m.uci ||
        m.color !== actual.color ||
        m.best !== root.lines[0]?.san ||
        root.depth !== m.depth ||
        root.terminal ||
        root.cp !== root.lines[0].cp ||
        root.mate !== root.lines[0].mate ||
        root.wdl?.join(",") !== root.lines[0].wdl?.join(",") ||
        !m.played ||
        !m.solutions.every((s) => root.lines.some((l) => l.san === s)) ||
        !m.playedPV?.length ||
        m.playedPV[0] !== m.san
      )
        return;
      for (const line of [...root.lines, { san: m.san, uci: m.uci, pv: m.playedPV }]) {
        if (line.san !== line.pv[0]) return;
        const replay = new Chess(m.fen);
        for (const [p, step] of line.pv.entries()) {
          if (p && replay.isGameOver()) return;
          const move = replay.move(step, { strict: true });
          if (move.san !== step || move.from === move.to || (!p && move.lan !== line.uci)) return;
        }
      }
      completed.set(i, decision);
    }
    if (completed.size && completed.size === snapshot.rows.length)
      return {
        completed,
        settings: snapshot.settings,
        purpose: reviewPurpose(snapshot),
        at: snapshot.at,
      };
  } catch {
    /* Unavailable, malformed or obsolete checkpoint. */
  }
}

export function pausedReview(game: Source, slot = manualSlot) {
  try {
    return decode(game, sessionStorage.getItem(slot), slot);
  } catch {
    return;
  }
}

export async function recoverReview(game: Source, slot = manualSlot) {
  if (!eligible(game)) return;
  try {
    await writes;
    return decode(game, await storage(slot), slot);
  } catch {
    return;
  }
}

// A separate bounded slot per pass prevents automatic work from interfering
// with a paused manual review. Tied to the entire original SAN history, engine,
// classifier and search options. Recovery runs inside the automatic work lock.
export function passCheckpoint(
  game: Source,
  pass: "preliminary" | "standard" | "verifying",
  settings: Settings,
) {
  const slot = "tempofoil:automatic-analysis:v1:" + pass;
  const saved = pausedReview(game, slot);
  const completed =
    saved &&
    saved.settings.depth === settings.depth &&
    saved.settings.multiPV === settings.multiPV &&
    saved.settings.timeMs === settings.timeMs
      ? saved.completed
      : new Map<number, EvaluatedDecision>();
  let last = completed.size;
  return {
    completed,
    async recover() {
      const stored = await recoverReview(game, slot);
      if (
        !stored ||
        stored.settings.depth !== settings.depth ||
        stored.settings.multiPV !== settings.multiPV ||
        stored.settings.timeMs !== settings.timeMs
      )
        return;
      for (const [i, row] of stored.completed) if (!completed.has(i)) completed.set(i, row);
      last = completed.size;
    },
    save() {
      if (completed.size === last) return;
      saveReview(game, settings, completed, slot);
      last = completed.size;
    },
    remove() {
      removeReview(game, slot);
    },
  };
}
