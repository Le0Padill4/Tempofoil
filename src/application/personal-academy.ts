import type { PieceSymbol } from "chess.js";
import { copy, type Lang } from "../domain/courses";
import { notation } from "../domain/notation";
import { boardFor, subjects, type Subject } from "../domain/subjects/catalog";
import { explainMove, formatLesson } from "../domain/understanding";
import type {
  LearningContext,
  LearningEngine,
  LearningExercise,
  LearningOutput,
  LessonInfo,
} from "./integrations/learning-engine";

export const subjectVersion = "subjects-1";
// Keep the original keys stable when a subject receives additional practice.
const stageId = (index: number) => ["guided", "recall", "apply"][index] ?? "practice-" + (index + 1);
const byId = new Map(subjects.map((s) => [s.id, s]));
const positions = new Map(
  subjects.flatMap((subject) =>
    subject.practice.map(
      (example, index) =>
        [
          subject.id + "-" + stageId(index),
          { subject, example, index, line: example.line.split(" ") },
        ] as const,
    ),
  ),
);
export function subjectExample(id?: string) {
  return id ? positions.get(id) : undefined;
}
function descriptor(s: Subject, lang: Lang): LessonInfo {
  return {
    id: s.id,
    title: s.title[lang],
    version: subjectVersion,
    count: s.practice.length,
    difficulty: s.level,
    category: s.category,
    objective: s.aim[lang],
    concepts: [...s.concepts],
    prerequisites: s.prerequisite ? [s.prerequisite] : [],
  };
}
function exercise(s: Subject, index: number, lang: Lang, elo?: number): LearningExercise {
  const q = s.practice[index],
    start = boardFor(q);
  const kind =
    index === 0
      ? "guided"
      : s.category === "visualization"
        ? "visualize"
        : s.category === "calculation" && index === 1
          ? "calculate"
          : index === 1
            ? "recall"
            : s.category === "endgame"
              ? "endgame"
              : q.line.includes(" ")
                ? "sequence"
                : "single";
  // Stable exercise identity and move order even if Elo changes between sessions.
  const guidance = index === 0 && elo !== undefined && elo < 1000 ? " " + s.aim[lang] : "";
  return {
    id: s.id + "-" + stageId(index),
    kind,
    fen: start.fen(),
    color: start.turn(),
    objective: q.goal[lang] + guidance,
    ...(index === 0 ? { demonstration: q.line.split(" ") } : {}),
  };
}
export function transferExercise(lessonId: string, lang: Lang): LearningExercise {
  const subject = byId.get(lessonId);
  if (!subject) throw Error("Unknown subject");
  const applied = Math.min(subject.practice.length - 1, 2);
  return { ...exercise(subject, applied, lang), version: subjectVersion, difficulty: subject.level };
}
export function demonstrationStep(id: string, step: number, lang: Lang, notationLang: Lang, elo: number) {
  const position = subjectExample(id);
  if (position?.index !== 0 || step < 0 || step > position.line.length) return;
  const { subject, example, line } = position;
  if (!step) return subject.aim[lang];
  if (step === line.length) return example.why[lang];
  const board = boardFor(example);
  for (const san of line.slice(0, step - 1)) board.move(san, { strict: true });
  const move = line[step - 1];
  const reason = explainMove({ fen: board.fen(), san: move, continuation: line.slice(step), elo })[lang];
  return notation(move, notationLang) + " · " + formatLesson(reason.brief, lang, notationLang);
}

function problem(ctx: LearningContext) {
  const p = subjectExample(ctx.exerciseId);
  if (!p || (ctx.version && ctx.version !== subjectVersion)) throw Error("Unknown subject exercise");
  const board = boardFor(p.example),
    history = ctx.history ?? [];
  if (
    (ctx.startFen && ctx.startFen !== board.fen()) ||
    history.length % 2 ||
    history.length >= p.line.length ||
    (ctx.color && ctx.color !== board.turn())
  )
    throw Error("Invalid exercise state");
  for (const [i, san] of history.entries()) {
    if (san !== p.line[i]) throw Error("Unexpected history");
    board.move(san, { strict: true });
  }
  if (ctx.fen !== board.fen()) throw Error("Wrong position");
  const remaining = p.line.slice(history.length);
  const calculate = p.subject.category === "calculation" && p.index === 1;
  return { ...p, board, remaining, calculate };
}
const names: Record<PieceSymbol, ReturnType<typeof copy>> = {
  p: copy("pawn", "peón"),
  n: copy("knight", "caballo"),
  b: copy("bishop", "alfil"),
  r: copy("rook", "torre"),
  q: copy("queen", "dama"),
  k: copy("king", "rey"),
};
function hint(input: LearningContext): LearningOutput["generateHint"] {
  const { board, remaining, subject, calculate } = problem(input);
  const level = input.hint ?? 1,
    lang = input.lang;
  const move = board.move(remaining[0], { strict: true });
  if (level <= 1) return { summary: subject.aim[lang] };
  if (level === 2)
    return {
      summary:
        lang === "es"
          ? "Busca una jugada de " + names[move.piece].es + "."
          : "Look for a " + names[move.piece].en + " move.",
    };
  if (level === 3)
    return {
      summary: lang === "es" ? "Empieza en " + move.from + "." : "Start on " + move.from + ".",
      squares: [move.from],
    };
  const moves = calculate ? remaining : [remaining[0]];
  return {
    summary: lang === "es" ? "Solución" : "Solution",
    moves,
    arrows: [{ from: move.from, to: move.to }],
  };
}

function assess(input: LearningContext): LearningOutput["evaluateStudentMove"] {
  const { board, remaining, subject, example, calculate } = problem(input);
  const answer = (input.answer ?? input.move ?? "").trim().split(/\s+/);
  if ((!calculate && answer.length !== 1) || answer.length > 64 || (input.move && input.move !== answer[0]))
    throw Error("Answer mismatch");
  const start = board.fen();
  const actual = answer.map((san) => {
    if (board.isGameOver() || san.startsWith("-")) throw Error("Illegal line");
    const played = board.move(san, { strict: true });
    if (played.san !== san) throw Error("Expected canonical SAN");
    return played;
  });
  const es = input.lang === "es";
  const same = calculate ? answer.join(" ") === remaining.join(" ") : remaining[0] === answer[0];
  const equivalent =
    !calculate &&
    ((remaining[0].endsWith("#") && board.isCheckmate()) ||
      (!input.history?.length && example.alternatives?.includes(answer[0])));
  if (!same && !equivalent) {
    const danger = board.moves().some((s) => s.endsWith("#"));
    const incomplete =
      calculate && answer.length < remaining.length && answer.every((s, i) => s === remaining[i]);
    const fact = board.isStalemate()
      ? copy("This leaves a stalemate.", "El rey queda ahogado.")
      : danger
        ? copy("The other side can now mate in one.", "Ahora el rival puede dar mate en una.")
        : incomplete
          ? copy(
              "Complete the line with the reply and the finish.",
              "Completa la secuencia hasta el mate, incluida la respuesta.",
            )
          : calculate
            ? copy("This line does not reproduce the forced mate.", "La línea no reproduce el mate forzado.")
            : remaining[0].endsWith("#")
              ? copy("There is no checkmate yet.", "Aún no hay mate.")
              : remaining[0].endsWith("+") && !board.inCheck()
                ? copy("This move does not give check.", "Esta jugada no da jaque.")
                : remaining[0].includes("x") && !actual[0].captured
                  ? copy("The target remains on the board.", "La pieza objetivo sigue en el tablero.")
                  : copy(
                      "That move is legal, but outside this exercise’s line.",
                      "La jugada es legal y se aparta de la línea del ejercicio.",
                    );
    return {
      verdict: danger || board.isStalemate() ? "retry" : "alternative",
      summary: fact[input.lang],
      detail: example.goal[input.lang],
    };
  }
  const replies = calculate || !same ? [] : remaining.slice(1, 2);
  const complete = calculate || !same || remaining.length <= 2;
  // Some editorial notes contain the rest of the combination. Defer those
  // until the last decision in independent and transfer exercises.
  if (!complete && !input.exerciseId?.endsWith("-guided"))
    return {
      verdict: "correct",
      complete: false,
      replies,
      summary: es
        ? "Bien. Observa la respuesta y completa la idea."
        : "Good. Watch the reply and finish the idea.",
      detail: subject.aim[input.lang],
    };
  const reason = explainMove({
    fen: start,
    san: answer[0],
    continuation: same ? remaining.slice(1) : [],
    elo: input.elo,
  })[input.lang];
  return {
    verdict: "correct",
    complete,
    replies,
    summary: complete
      ? example.why[input.lang]
      : es
        ? "Bien. Observa la respuesta y completa la idea."
        : "Good. Watch the reply and finish the idea.",
    detail: complete
      ? ((input.elo ?? 0) >= 1400 ? reason.strategy + " " : "") + subject.common[input.lang]
      : reason.brief,
  };
}
export const academyMethods = {
  listLessons({ lang }) {
    return { lessons: subjects.map((s) => descriptor(s, lang)) };
  },
  generateLesson({ lang, lessonId, version, elo }) {
    const s = byId.get(lessonId ?? "");
    if (!s || (version && version !== subjectVersion)) throw Error("Unknown subject version");
    return { ...descriptor(s, lang), exercises: s.practice.map((_, i) => exercise(s, i, lang, elo)) };
  },
  evaluateStudentMove: assess,
  generateHint: hint,
} satisfies LearningEngine["methods"];
