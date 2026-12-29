import { Chess } from "chess.js";
import { day, type Attempt, type Memory, type Study } from "./learning";
import { type AtlasLine, positionKey } from "./eco";
import type { Exercise, Lang } from "./courses";

export const stateLabels = {
  fresh: ["Nueva", "New"],
  introduced: ["Presentada", "Introduced"],
  learning: ["Aprendiendo", "Learning"],
  practicing: ["En práctica", "Practicing"],
  retained: ["Retenida", "Retained"],
  mastered: ["Dominada", "Mastered"],
  review: ["Por repasar", "Needs review"],
} as const;
export type LearningState = keyof typeof stateLabels;
const independent = (a: Attempt) => a.correct && !a.assisted;
export function assessRecall(memory: Memory | undefined, events: Attempt[], now: number, applied = false) {
  const latest = events.at(-1);
  const lastLoss = events.findLastIndex((a) => !independent(a));
  const clean = events.slice(lastLoss + 1);
  const passes = events.filter(independent);
  const dueWins = clean.filter((a) => a.due);
  const days = new Set(dueWins.map((a) => day(a.at))).size;
  const tested = clean.some((a) => a.masteryTest);
  const interval = memory?.card.scheduledDays ?? 0;
  const due = !!memory && +memory.card.dueAt <= now;
  let state: LearningState = "fresh";
  if (due || memory?.demoMiss || (latest && !latest.correct)) state = "review";
  else if (latest && !passes.length) state = "introduced";
  else if (latest && (latest.assisted || days < 2)) state = "learning";
  else if (days >= 3 && interval >= 14 && (tested || applied)) state = "mastered";
  else if (days >= 2 && interval >= 7) state = "retained";
  else if (latest) state = "practicing";
  return {
    state,
    days,
    passes: passes.length,
    hints: events.filter((e) => e.assisted).length,
    attempts: events.length,
    latest: latest?.at,
    interval,
    due,
    tested,
    applied,
  };
}
const axes = [
  "position",
  "decision",
  "variation",
  "opening",
  "family",
  "color",
  "theme",
  "structure",
] as const;
export type Dimension = (typeof axes)[number];
type Index = (id: string) => AtlasLine | undefined;
const tags = new WeakMap<Exercise, { structure: [string, string]; theme: [string, string] }>();
function classify(q: Exercise) {
  const cache = tags.get(q);
  if (cache) return cache;
  const board = new Chess(q.fen);
  const own = board.findPiece({ type: "p", color: board.turn() });
  const rival = board.findPiece({ type: "p", color: board.turn() === "w" ? "b" : "w" });
  const chain = own.some((s) => board.attackers(s, board.turn()).some((t) => own.includes(t)));
  const central = own.filter((s) => "de".includes(s[0]) && "45".includes(s[1]));
  const locked = central.some((s) =>
    rival.some((t) => t[0] === s[0] && Number(t[1]) - Number(s[1]) === (board.turn() === "w" ? 1 : -1)),
  );
  const structure: [string, string] = locked
    ? ["Centro bloqueado", "Locked center"]
    : chain
      ? ["Cadena de peones", "Pawn chain"]
      : central.length >= 2
        ? ["Dos peones centrales", "Central duo"]
        : !own.length
          ? ["Sin peones", "No pawns"]
          : ["Centro flexible", "Flexible center"];
  const theme: [string, string] = q.solutions.some((s) => s.endsWith("#"))
    ? ["Mate", "Mate"]
    : board.inCheck()
      ? ["Defensa ante jaque", "Check evasion"]
      : q.solutions.some((s) => s.endsWith("+"))
        ? ["Jaque", "Check"]
        : q.solutions.some((s) => s.includes("x"))
          ? ["Captura", "Capture"]
          : q.solutions.some((s) => s.startsWith("O-O"))
            ? ["Enroque", "Castling"]
            : q.solutions.some((s) => /^[a-h]/.test(s))
              ? ["Avance de peón", "Pawn advance"]
              : ["Actividad de piezas", "Piece activity"];
  const result = { structure, theme };
  tags.set(q, result);
  return result;
}
export function mastery(study: Study, at: number, lookup: Index, lang: Lang, applied: Set<string>) {
  const seen = new Map<string, Attempt[]>();
  for (const event of study.history) {
    if (event.at > at) continue;
    const history = seen.get(event.key) ?? [];
    history.push(event);
    seen.set(event.key, history);
  }
  const states = new Map<string, ReturnType<typeof assessRecall>>();
  const pool = Object.entries(study.memory).map(([key, m]) => {
    const status = assessRecall(m, seen.get(key) ?? [], at, applied.has(key));
    states.set(key, status);
    return { key, q: m.exercise, status, dueAt: +m.card.dueAt };
  });
  const reviews = pool
    .filter((row) => row.status.state === "review")
    .sort((a, b) => Number(b.status.due) - Number(a.status.due) || a.dueAt - b.dueAt);
  const fading = pool
    .filter((row) => !row.status.due && row.status.state !== "review" && row.dueAt <= at + 86400000)
    .sort((a, b) => a.dueAt - b.dueAt);
  const locale = lang === "es" ? 0 : 1;
  function group(axis: Dimension) {
    type Bucket = {
      id: string;
      label: string;
      total: number;
      mastered: number;
      retained: number;
      review: number;
      replies: Set<string>;
      state: LearningState;
      sample: Exercise;
    };
    const groups = new Map<string, Bucket>();
    for (const { key, q, status } of pool) {
      const l = q.line?.match(/^(?:eco|deep)-(.+)$/);
      const opening = l && lookup(l[1]);
      const side = q.fen.split(" ")[1];
      let id: string, label: string;
      switch (axis) {
        case "color":
          id = side;
          label = side === "w" ? ["Blancas", "White"][locale] : ["Negras", "Black"][locale];
          break;
        case "position":
          id = positionKey(q.fen);
          label = q.title[lang] + " · " + ((q.ply ?? 0) + 1);
          break;
        case "decision":
          id = key;
          label = q.title[lang] + " · " + (Math.floor((q.ply ?? 0) / 2) + 1) + (side === "b" ? "…" : ".");
          break;
        case "variation":
          if (!q.line) continue;
          id = opening ? "eco-" + opening.id : q.line;
          label = opening ? (locale ? opening.name : opening.nameEs) : q.title[lang];
          break;
        case "opening":
          if (!opening) continue;
          id = opening.eco + " " + opening.family;
          label = opening.eco + " · " + (locale ? opening.family : opening.familyEs);
          break;
        case "family":
          if (!opening) continue;
          id = opening.family;
          label = locale ? opening.family : opening.familyEs;
          break;
        case "theme":
        case "structure": {
          const names = classify(q)[axis];
          id = names[1];
          label = names[locale];
          break;
        }
      }
      const g = groups.get(id) ?? {
        id,
        label,
        total: 0,
        mastered: 0,
        retained: 0,
        review: 0,
        replies: new Set<string>(),
        state: status.state,
        sample: q,
      };
      g.total++;
      if (status.state === "mastered") g.mastered++;
      if (status.state === "retained") g.retained++;
      if (status.state === "review") {
        g.review++;
        g.sample = q;
      }
      if (status.passes && q.last) g.replies.add(q.last);
      if (g.total > 1 || status.state === "mastered")
        g.state = g.review
          ? "review"
          : g.mastered === g.total && (!["family", "opening"].includes(axis) || g.replies.size >= 2)
            ? "mastered"
            : g.retained + g.mastered === g.total
              ? "retained"
              : g.state === status.state
                ? g.state
                : "practicing";
      groups.set(id, g);
    }
    return [...groups.values()].sort(
      (a, b) => b.review - a.review || b.total - a.total || a.id.localeCompare(b.id),
    );
  }
  return { states, pool, reviews, fading, group };
}
