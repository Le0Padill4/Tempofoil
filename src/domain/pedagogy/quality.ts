import { Chess, type Square } from "chess.js";
import { attacksFrom, legalMove, other, replayLine, units, validFen } from "./board.ts";
import { allConceptIds, type Concept, type ConceptId, conceptOrder } from "./concept.ts";
import type { Text } from "./contracts.ts";
import type { AnswerRule, ExerciseSpec, ItemEvidence, Lesson, WorkedExample } from "./curriculum.ts";
import { leaksMove } from "./hints.ts";
import type { OpeningProfile } from "./opening.ts";

const badText = /\b(TODO|undefined|null|NaN|lorem)\b/;
const spanishSan = /(?<![\p{L}\d])[CATD][a-h]?[1-8]?x?[a-h][1-8](?![\p{L}\d])/u;
/** Problems of one bilingual text. SAN stays in English letters in data for both languages. */
export function textProblems(t: Text | undefined, where: string, max = 420): string[] {
  if (!t) return [where + ": missing text"];
  const out: string[] = [];
  for (const lang of ["en", "es"] as const) {
    const s = t[lang];
    if (typeof s !== "string" || s.trim().length < 2) out.push(`${where}: missing ${lang}`);
    else {
      if (badText.test(s)) out.push(`${where}: placeholder in ${lang}`);
      if (s.length > max) out.push(`${where}: ${lang} is longer than ${max} characters`);
      if (s !== s.trim()) out.push(`${where}: untrimmed ${lang}`);
    }
  }
  if (t.en === t.es && /[a-z]{4,} [a-z]{3,}/.test(t.en)) out.push(where + ": identical in both languages");
  if (spanishSan.test(t.es) || spanishSan.test(t.en))
    out.push(where + ": write SAN with English letters (Nf3). The display layer localizes it");
  return out;
}

export function ruleSquares(fen: string, rule: AnswerRule): Square[] | undefined {
  const b = new Chess(fen);
  switch (rule.type) {
    case "moves":
      return [...new Set(b.moves({ square: rule.from, verbose: true }).map((m) => m.to))];
    case "attacks": {
      const u = b.get(rule.from);
      return u ? attacksFrom(b, rule.from, u.color) : [];
    }
    case "units":
      return units(b)
        .filter((u) => u.color === rule.color && (!rule.piece || u.type === rule.piece))
        .map((u) => u.square);
    case "targets":
      return units(b)
        .filter(
          (u) =>
            u.color !== rule.by &&
            u.type !== "k" &&
            b.isAttacked(u.square, rule.by) &&
            (!rule.loose || !b.isAttacked(u.square, other(rule.by))),
        )
        .map((u) => u.square);
    default:
      return;
  }
}
const sameSet = (l: readonly string[], r: readonly string[]) =>
  l.length === r.length && new Set([...l, ...r]).size === l.length;

function exampleIssues(x: WorkedExample): string[] {
  const out: string[] = [];
  if (!validFen(x.fen)) return [x.id + ": invalid FEN"];
  const moves = replayLine(x.fen, x.line);
  if (!moves) out.push(x.id + ": illegal line");
  else
    for (const [i, m] of moves.entries())
      if (m.san !== x.line[i]) out.push(`${x.id}: write ${m.san} instead of ${x.line[i]}`);
  if (x.notes.length > Math.max(1, x.line.length)) out.push(x.id + ": more notes than moves");
  out.push(
    ...textProblems(x.prompt, x.id + " prompt"),
    ...textProblems(x.explanation, x.id + " explanation"),
  );
  x.notes.forEach((n, i) => {
    out.push(...textProblems(n, `${x.id} note ${i}`));
  });
  return out;
}

export function exerciseIssues(e: ExerciseSpec): string[] {
  const out: string[] = [];
  const say = (s: string) => out.push(e.id + ": " + s);
  if (!validFen(e.fen)) return [e.id + ": invalid FEN"];
  const b = new Chess(e.fen);
  const kinds = [e.solutions, e.squares, e.options].filter(Boolean).length;
  if (kinds !== 1) say("needs exactly one of solutions, squares or options");
  out.push(
    ...textProblems(e.prompt, e.id + " prompt"),
    ...textProblems(e.idea, e.id + " idea"),
    ...textProblems(e.explanation, e.id + " explanation", 520),
  );
  if (e.solutions) {
    if (!e.solutions.length) say("empty solutions");
    for (const s of e.solutions) {
      const m = legalMove(e.fen, s);
      if (!m) say("illegal solution " + s);
      else {
        if (m.san !== s) say(`write ${m.san} instead of ${s}`);
        if (e.idea && leaksMove(e.idea, m)) say("the idea reveals " + s);
        if (e.prompt && leaksMove(e.prompt, m) && !m.captured && !e.prompt.en.includes("?"))
          say("the prompt reveals " + s);
      }
    }
    if (new Set(e.solutions).size !== e.solutions.length) say("repeated solution");
    if (e.line) {
      const moves = replayLine(e.fen, e.line);
      if (!moves) say("illegal line");
      else
        moves.forEach((m, i) => {
          if (m.san !== e.line?.[i]) say(`write ${m.san} in the line`);
        });
      if (e.line[0] !== e.solutions[0]) say("line must start with the first solution");
      if (e.line.length % 2 === 0) say("line must end with the student's move");
    }
    const mates = b.moves().filter((s) => s.endsWith("#"));
    if (mates.length && !e.solutions.some((s) => s.endsWith("#")))
      say("there is a mate in one: " + mates.join(" "));
    if (e.solutions[0]?.endsWith("#") && !sameSet(mates, e.solutions))
      say("list every mate in one: " + mates.join(" "));
  }
  if (e.squares) {
    if (!e.rule) say("square answers need a rule");
    else {
      const expected = ruleSquares(e.fen, e.rule);
      if (!expected || !sameSet(expected, e.squares)) say("rule gives " + (expected ?? []).join(" "));
    }
  }
  if (e.options) {
    if (e.options.length < 2 || e.options.length > 4) say("needs two to four options");
    if (e.options.filter((o) => o.id === e.correct).length !== 1) say("correct option not found");
    e.options.forEach((o) => {
      out.push(...textProblems(o.text, e.id + " option " + o.id, 200));
    });
    if (new Set(e.options.map((o) => o.text.en)).size !== e.options.length) say("repeated option");
  }
  return out;
}

/** Structural rules of a lesson. Engine evidence is checked separately. */
export function checkLesson(l: Lesson): string[] {
  const out: string[] = [];
  out.push(...textProblems(l.title, "title", 80), ...textProblems(l.summary, "summary"));
  if (!l.objectives.length) out.push("no objectives");
  l.objectives.forEach((o, i) => {
    out.push(...textProblems(o, "objective " + i, 200));
  });
  if (!l.intro.length) out.push("no introduction");
  l.intro.forEach((p, i) => {
    out.push(...textProblems(p, "intro " + i, 520));
  });
  if (!l.examples.length) out.push("no worked example");
  if (!l.demonstration.line.length) out.push("the demonstration needs moves");
  for (const x of [...l.examples, l.demonstration]) out.push(...exampleIssues(x));
  for (const c of l.concepts) if (!allConceptIds.includes(c)) out.push("unknown concept " + c);
  if (!l.concepts.length) out.push("no concepts");
  const count = (s: ExerciseSpec["stage"]) => l.exercises.filter((e) => e.stage === s).length;
  if (!count("guided")) out.push("needs a guided exercise");
  if (count("independent") < 2) out.push("needs two independent exercises");
  if (!count("assessment")) out.push("needs an assessment");
  if (!count("transfer")) out.push("needs a transfer exercise");
  const ids = [...l.exercises, ...l.examples, l.demonstration].map((e) => e.id);
  if (new Set(ids).size !== ids.length) out.push("repeated ids");
  for (const id of ids) if (!id.startsWith(l.id + "/")) out.push(`${id} must start with ${l.id}/`);
  // An assessment that repeats a worked position measures memory of the answer.
  const shown = new Set([...l.examples, l.demonstration].map((x) => x.fen.split(" ").slice(0, 2).join(" ")));
  for (const e of l.exercises) {
    out.push(...exerciseIssues(e));
    if (e.stage !== "guided" && shown.has(e.fen.split(" ").slice(0, 2).join(" ")))
      out.push(e.id + ": repeats an explained position");
  }
  return out;
}
export function evidenceProblems(e: ExerciseSpec, ev: ItemEvidence): string[] {
  const out: string[] = [];
  if (e.solutions && e.unique !== false && ev.equals?.length)
    out.push(
      `other moves are as good: ${ev.equals.join(" ")}. Add them, change the position, or state a narrower goal and set unique: false`,
    );
  if (e.rule?.type === "verdict" && ev.verdict) {
    const { expect } = e.rule;
    const ok =
      expect === ev.verdict ||
      (expect === "white-better" && ev.verdict === "white-wins") ||
      (expect === "black-better" && ev.verdict === "black-wins") ||
      (expect === "draw" && ev.verdict === "equal") ||
      (expect === "equal" && ev.verdict === "draw");
    if (!ok) out.push(`the position is ${ev.verdict}, not ${expect}`);
  }
  return out;
}

/** Cross-lesson rules: references, prerequisite cycles and duplicate positions. */
export function checkCurriculum(lessons: readonly Lesson[]): string[] {
  const out: string[] = [];
  const byId = new Map<string, Lesson>();
  for (const l of lessons) {
    if (byId.has(l.id)) out.push("repeated lesson " + l.id);
    byId.set(l.id, l);
  }
  const state = new Map<string, number>();
  const visit = (id: string) => {
    if (state.get(id) === 2) return;
    if (state.get(id) === 1) {
      out.push("prerequisite cycle at " + id);
      return;
    }
    state.set(id, 1);
    for (const p of byId.get(id)?.prerequisites ?? []) {
      const required = byId.get(p);
      if (!required) out.push(`${id} requires missing lesson ${p}`);
      else {
        if (required.difficulty > (byId.get(id)?.difficulty ?? 5))
          out.push(`${id} requires harder lesson ${p}`);
        visit(p);
      }
    }
    state.set(id, 2);
  };
  for (const l of lessons) visit(l.id);
  const seen = new Map<string, string>();
  for (const l of lessons)
    for (const e of l.exercises) {
      const key = JSON.stringify([
        e.fen.split(" ").slice(0, 4),
        e.solutions,
        e.squares,
        e.options?.map((o) => o.text.en),
      ]);
      const old = seen.get(key);
      if (old) out.push(`${e.id} duplicates ${old}`);
      seen.set(key, e.id);
    }
  return out;
}

export function checkConcepts(concepts: readonly Concept[], complete = true): string[] {
  const out: string[] = [];
  const ids = concepts.map((c) => c.id);
  if (new Set(ids).size !== ids.length) out.push("repeated concept");
  if (complete) for (const id of allConceptIds) if (!ids.includes(id)) out.push("missing concept " + id);
  if (complete)
    try {
      conceptOrder(concepts);
    } catch (e) {
      out.push(e instanceof Error ? e.message : "cycle");
    }
  const known = new Set<ConceptId>(allConceptIds);
  for (const c of concepts) {
    const say = (s: string) => out.push(c.id + ": " + s);
    out.push(
      ...textProblems(c.name, c.id + " name", 60),
      ...textProblems(c.objective, c.id + " objective", 220),
      ...textProblems(c.explanation, c.id + " explanation", 600),
    );
    for (const key of ["patterns", "misconceptions", "assessment"] as const) {
      if (!c[key].length) say("no " + key);
      c[key].forEach((t, i) => {
        out.push(...textProblems(t, `${c.id} ${key} ${i}`, 300));
      });
    }
    if (!c.examples.length || !c.counterexamples.length) say("needs an example and a counterexample");
    for (const x of [...c.examples, ...c.counterexamples]) {
      out.push(...textProblems(x.note, c.id + " example"));
      if (!validFen(x.fen)) say("invalid FEN " + x.fen);
      else {
        const moves = replayLine(x.fen, x.line);
        if (!moves) say("illegal example line " + x.line.join(" "));
        else
          moves.forEach((m, i) => {
            if (m.san !== x.line[i]) say(`write ${m.san} instead of ${x.line[i]}`);
          });
      }
    }
    for (const id of [...c.prerequisites, ...c.related]) if (!known.has(id)) say("unknown reference " + id);
    if (c.related.includes(c.id)) say("related to itself");
  }
  return out;
}

export function checkOpening(p: OpeningProfile, names: readonly string[]): string[] {
  const out: string[] = [];
  if (!names.some((n) => n.split(":")[0] === p.family)) out.push("family not in the catalog");
  if (p.variation && !names.some((n) => n.startsWith(p.family + ": " + p.variation)))
    out.push("variation not in the catalog");
  out.push(
    ...textProblems(p.idea, "idea"),
    ...textProblems(p.white, "white"),
    ...textProblems(p.black, "black"),
  );
  const core = p.tier === "core";
  const need = (name: string, n: number, min: number) => {
    if (n < min) out.push(`needs at least ${min} ${name}`);
  };
  need("squares", p.squares.length, core ? 2 : 1);
  need("breaks", p.breaks.length, core ? 2 : 1);
  need("plans", new Set(p.plans.map((x) => x.side)).size, 2);
  need("continuations", p.continuations.length, core ? 2 : 1);
  if (core) {
    need("placement", p.placement.length, 3);
    need("mistakes", p.mistakes.length, 1);
    need("tactics", p.tactics.length, 1);
    need("prerequisites", p.prerequisites.length, 1);
  }
  const start = new Chess().fen();
  const line = (moves: string, where: string) => {
    const steps = moves.split(" ");
    const played = replayLine(start, steps);
    if (!played) out.push(`${where}: illegal line ${moves}`);
    else
      played.forEach((m, i) => {
        if (m.san !== steps[i]) out.push(`${where}: write ${m.san} instead of ${steps[i]}`);
      });
    return played;
  };
  for (const c of p.continuations) {
    line(c.moves, "continuation");
    out.push(...textProblems(c.note, "continuation"));
  }
  for (const t of p.tactics) {
    const played = line(t.moves, "tactic");
    if (played && (t.from < 0 || t.from >= played.length)) out.push("tactic: from is outside the line");
    out.push(...textProblems(t.note, "tactic"));
  }
  for (const m of p.mistakes) {
    const played = line(m.moves, "mistake");
    const last = played?.at(-1);
    if (last && (!m.refutation.length || !replayLine(last.after, m.refutation)))
      out.push("mistake: illegal refutation " + m.refutation.join(" "));
    out.push(...textProblems(m.why, "mistake"));
  }
  for (const x of [...p.placement, ...p.squares, ...p.breaks]) out.push(...textProblems(x.why, "why", 260));
  for (const x of p.plans) out.push(...textProblems(x.text, "plan"));
  for (const c of [...p.structures, ...p.prerequisites, ...p.tactics.map((t) => t.concept)])
    if (!allConceptIds.includes(c)) out.push("unknown concept " + c);
  return out;
}
