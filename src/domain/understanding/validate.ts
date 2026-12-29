import { Chess } from "chess.js";
import { type Inquiry, play, material } from "./facts";
import type { Explanation } from "./index";

/** Recheck factual claims against a fresh board, independent of cached maps. */
export function validateExplanation(input: Inquiry, lesson: Explanation): string[] {
  const errors: string[] = [];
  try {
    const b = new Chess(input.fen);
    const m = play(b, input.san),
      f = lesson.facts;
    if (
      m.san !== f.san ||
      m.from !== f.from ||
      m.to !== f.to ||
      m.before !== f.fen ||
      m.after !== f.after ||
      m.color !== f.color ||
      m.piece !== f.piece ||
      m.captured !== f.captured ||
      m.promotion !== f.promotion
    )
      errors.push("position");
    if (lesson.version !== "position-1" || !lesson.source) errors.push("version");
    if (lesson.highlight.some((s) => !/^[a-h][1-8]$/.test(s))) errors.push("marks");
    if (f.opened.some((ray) => !b.attackers(ray.to, m.color).includes(ray.from)))
      errors.push("line-of-sight");
    if (f.before.turn !== m.color || f.result.turn !== b.turn()) errors.push("perspective");
    const benefit = (m.captured ? material[m.captured] : 0) + (m.promotion ? material[m.promotion] - 1 : 0);
    if (f.result.advantage - f.before.advantage !== benefit) errors.push("material");
    if (b.inCheck() !== f.check || !!f.checkers.length !== f.check || m.san.endsWith("#") !== f.mate)
      errors.push("check");
    for (const sq of f.now) if (!b.attackers(sq, m.color).includes(m.to)) errors.push("range");
    for (const sq of f.attacked)
      if (!f.now.includes(sq) || b.get(sq)?.color !== b.turn()) errors.push("attack");
    for (const sq of f.defended)
      if (!f.now.includes(sq) || b.get(sq)?.color !== m.color) errors.push("defense");
    const legal = b.moves();
    if (f.stalemate !== (!legal.length && !f.check) || f.mate !== (!legal.length && f.check))
      errors.push("terminal");
    if (f.matingAlternatives.length) {
      const prior = new Chess(m.before).moves();
      if (f.matingAlternatives.some((s) => s === m.san || !s.endsWith("#") || !prior.includes(s)))
        errors.push("mate-reference");
    }
    if (
      f.recaptures.some((s) => !legal.includes(s) || !s.includes("x")) ||
      f.matingReplies.some((s) => !s.endsWith("#") || !legal.includes(s))
    )
      errors.push("reply");
    if (f.line.join(" ") !== (input.continuation ?? []).slice(0, f.line.length).join(" "))
      errors.push("continuation");
    for (const san of f.line) play(b, san);
    for (const k of ["brief", "strategy", "deep", "remember"] as const) {
      const { es, en } = lesson;
      if (!es[k] || !en[k] || es[k] === en[k]) errors.push("translation-" + k);
      for (const v of [es[k], en[k]])
        if (
          !v ||
          v.length < 12 ||
          /\b(undefined|null|TODO|NaN)\b|^(Develops a piece|Controls the center|Improves the position|Desarrolla una pieza|Controla el centro|Mejora la posición)\.?$/i.test(
            v,
          )
        )
          errors.push("copy-" + k);
    }
  } catch {
    errors.push("invalid-line");
  }
  return [...new Set(errors)];
}
