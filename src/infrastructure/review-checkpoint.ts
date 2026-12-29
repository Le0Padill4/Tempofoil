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

type Source = { id: string; fen: string; moves: readonly string[] };
const manualSlot = "tempofoil:manual-analysis:v1";
const lifetime = 24 * 3600 * 1000;
const payload = z.object({
  version: z.literal(ENGINE_VERSION + "+" + CLASSIFIER_VERSION),
  at: z.number().int(),
  key: z.string().max(64 * 1024),
  settings: settingsSchema,
  rows: z.array(z.object({ root: evaluationSchema, assessment: assessmentSchema })).max(2048),
});

// Only one private paused review in this tab, no PGN headers or account data.
// A storage exception must never prevent the actual analysis from running.
function key(game: Source) {
  return JSON.stringify([game.id, game.fen, game.moves]);
}
export function saveReview(
  game: Source,
  settings: Settings,
  completed: Map<number, EvaluatedDecision>,
  slot = manualSlot,
) {
  if (!completed.size) return;
  try {
    const data = JSON.stringify({
      version: ENGINE_VERSION + "+" + CLASSIFIER_VERSION,
      at: Date.now(),
      key: key(game),
      settings,
      rows: [...completed.values()],
    });
    if (data.length <= 4_000_000) sessionStorage.setItem(slot, data);
  } catch {
    /* Private mode or quota. The pause still works in memory. */
  }
}

export function removeReview(game: Source, slot = manualSlot) {
  try {
    const data = sessionStorage.getItem(slot);
    if (data && JSON.parse(data)?.key === key(game)) sessionStorage.removeItem(slot);
  } catch {
    /* No tab storage. */
  }
}

export function pausedReview(game: Source, slot = manualSlot) {
  try {
    const data = sessionStorage.getItem(slot);
    if (!data || data.length > 4_000_000) return;
    const snapshot = payload.parse(JSON.parse(data));
    if (snapshot.key !== key(game) || Date.now() - snapshot.at > lifetime || snapshot.at > Date.now()) return;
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
        !m.solutions.every((s) => root.lines.some((l) => l.san === s)) ||
        !m.playedPV?.length ||
        m.playedPV[0] !== m.san
      )
        return;
      for (const line of [...root.lines, { san: m.san, uci: m.uci, pv: m.playedPV }]) {
        if (line.san !== line.pv[0]) return;
        const replay = new Chess(m.fen);
        for (const [p, step] of line.pv.entries()) {
          const move = replay.move(step, { strict: true });
          if (move.san !== step || move.from === move.to || (!p && move.lan !== line.uci)) return;
        }
      }
      completed.set(i, decision);
    }
    if (completed.size && completed.size === snapshot.rows.length)
      return { completed, settings: snapshot.settings };
  } catch {
    /* Unavailable, malformed or obsolete checkpoint. */
  }
}

// A separate bounded slot per pass prevents automatic work from interfering
// with a paused manual review. Tied to the entire original SAN history, engine,
// classifier and search options. Only the current tab may resume a partial job.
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
