import { Chess } from "chess.js";
import { subjects } from "../src/domain/subjects/catalog";
import { test, expect } from "vitest";
import { newLesson, storeLesson, emptyAcademy } from "../src/application/academy";
import {
  academyMethods,
  subjectExample,
  demonstrationStep,
  subjectVersion,
  transferExercise,
} from "../src/application/personal-academy";
import { recordSubject, connections, subjectCards } from "../src/application/subject-review";
import { contractVersion, type LearningInput } from "../src/application/integrations/learning-engine";
import { contextFor, verified } from "../src/application/integrations/learning-engine/validation";
import { askLearning } from "../src/infrastructure/integrations/learning-engine";
import { initial, migrate } from "../src/application/profile";
import { repertoireTopics } from "../src/domain/subjects/links";
import { notation } from "../src/domain/notation";
import { makeLine } from "../src/domain/repertoire";
import { applied, frame, readLine } from "../src/ui/learning/player-position";

const engine = { version: contractVersion, methods: academyMethods };
const signal = new AbortController().signal;
const catalog = (lessonId: string) => academyMethods.generateLesson(contextFor({ lang: "es", lessonId }));
const inputFor = (lessonId: string, index: number, answer: string): LearningInput => {
  const q = catalog(lessonId).exercises[index];
  return {
    lang: "es",
    lessonId,
    version: subjectVersion,
    exerciseId: q.id,
    startFen: q.fen,
    fen: q.fen,
    color: q.color,
    history: [],
    move: answer,
    answer,
  };
};

test.each(["es", "en"] as const)(
  "offline academy resolves all subjects, decisions and progressive hints in %s",
  async (lang) => {
    const ctx = contextFor({ lang, elo: 900 });
    const list = verified("listLessons", academyMethods.listLessons(ctx), ctx).lessons;
    expect(new Set(list.map((l) => l.category))).toHaveLength(10);
    const ids = new Set<string>();
    for (const item of list) {
      expect(item.prerequisites?.every((x) => list.some((l) => l.id === x))).toBe(true);
      const req = { lang, elo: 900, lessonId: item.id, version: item.version };
      const result = await askLearning(engine, "generateLesson", req, signal, false);
      if (!result.data) throw Error(item.id + " " + result.status);
      const lesson = result.data;
      const count = subjects.find((s) => s.id === item.id)?.practice.length;
      expect(item.count).toBe(count);
      expect(lesson.exercises.length).toBe(count);
      const advanced = academyMethods.generateLesson(contextFor({ ...req, elo: 1800 }));
      expect(lesson.exercises[0].objective).not.toEqual(advanced.exercises[0].objective);
      expect(lesson.exercises[0].fen).toEqual(advanced.exercises[0].fen);
      expect(verified("generatePersonalExercise", transferExercise(item.id, lang), req).id).toEqual(
        lesson.exercises[Math.min(lesson.exercises.length - 1, 2)].id,
      );
      for (const [index, q] of lesson.exercises.entries()) {
        ids.add(q.id);
        const example = subjectExample(q.id);
        if (!example) throw Error(q.id);
        const line = example.line;
        if (index === 0) {
          expect(q.demonstration).toEqual(line);
          for (let i = 0; i <= line.length; i++)
            expect(demonstrationStep(q.id, i, lang, "en", 1200)?.length).toBeGreaterThan(12);
        } else expect(q.demonstration).toBeUndefined();
        let state = { ...newLesson(lesson, 1), index };
        for (let n = 0; n < 2 && !state.solved; n++) {
          const fen = frame(q.fen, state.moves)?.fen;
          const rest = line.slice(state.moves.length);
          const moves = q.kind === "calculate" ? rest : rest.slice(0, 1);
          const input = {
            ...req,
            exerciseId: q.id,
            color: q.color,
            startFen: q.fen,
            fen,
            history: state.moves,
          };
          for (const hint of [1, 2, 3, 4]) {
            const note = await askLearning(engine, "generateHint", { ...input, hint }, signal, false);
            if (!note.data) throw Error(q.id + " " + note.status);
            if (hint === 4) expect(note.data.moves).toEqual(moves);
            else {
              expect(note.data.moves).toBeUndefined();
              expect(note.data.arrows).toBeUndefined();
              expect(note.data.summary).not.toContain(new Chess(fen).move(moves[0]).to);
            }
          }
          const answer = moves.join(" ");
          const result = await askLearning(
            engine,
            "evaluateStudentMove",
            { ...input, answer, move: moves.length === 1 ? answer : undefined },
            signal,
            false,
          );
          if (!result.data) throw Error(q.id + " " + result.status + " " + answer);
          expect(result.data.verdict).toBe("correct");
          if (!result.data.complete && index > 0) {
            expect(result.data.summary + " " + result.data.detail).not.toContain(notation(rest[2], lang));
          }
          const next = applied(state, q, result.data, answer, moves, 10 + n);
          if (!next) throw Error("Unplayable " + q.id);
          state = next;
        }
        expect(state.solved).toBe(true);
        expect(state.moves).toEqual(line);
        expect(state.feedback).toEqual(example.example.why[lang]);
      }
    }
    expect(ids.size).toBe(subjects.reduce((sum, subject) => sum + subject.practice.length, 0));
    expect(ids).toContain("subject-fundamentals-practice-4");
  },
);

test("endgame accepts equivalent key squares and distinguishes promotion stalemate from an alternative", () => {
  const ask = (answer: string, index: number) =>
    academyMethods.evaluateStudentMove(contextFor(inputFor("subject-endgame", index, answer)));
  for (const m of ["Kd5", "Ke5", "Kf5"])
    expect(ask(m, 0)).toMatchObject({ verdict: "correct", complete: true });
  expect(ask("c8=Q", 2)).toMatchObject({ verdict: "retry", summary: "El rey queda ahogado." });
  expect(ask("c8=R", 2)).toMatchObject({ verdict: "correct", complete: false, replies: ["Ka6"] });
  const move = academyMethods.evaluateStudentMove(contextFor(inputFor("subject-defense", 0, "Nf6")));
  expect(move.summary).toContain("mate en una");
  expect(move.summary).not.toContain("g6");
});

test("calculation requires a complete legal answer, localized notation works, stale lessons fail closed", () => {
  const input = inputFor("subject-calculation", 1, "Qg8+");
  expect(academyMethods.evaluateStudentMove(contextFor(input)).verdict).toBe("alternative");
  const line = readLine(input.fen ?? "", "Dg8+ Txg8 Cf7#", "es", true);
  expect(line).toEqual(["Qg8+", "Rxg8", "Nf7#"]);
  expect(
    academyMethods.evaluateStudentMove(contextFor({ ...input, move: undefined, answer: line?.join(" ") }))
      .complete,
  ).toBe(true);
  expect(() => academyMethods.evaluateStudentMove(contextFor({ ...input, version: "old" }))).toThrow();
  expect(() =>
    academyMethods.evaluateStudentMove(contextFor({ ...input, exerciseId: "subject-defense-guided" })),
  ).toThrow();
  expect(() => academyMethods.generateLesson(contextFor({ lang: "es", lessonId: "bad" }))).toThrow();
  expect(subjectExample("external-id")).toBeUndefined();
});

test("the first answer persists in FSRS through correction, reload, assistance, replay and the next decision", () => {
  const lesson = catalog("subject-sacrifice");
  const profile = initial("es");
  const q = lesson.exercises[1];
  const start = { ...newLesson(lesson, 1), index: 1 };
  const step = (state: typeof start, m: string, at: number) => {
    const input = inputFor(lesson.id, 1, m);
    const f = frame(q.fen, state.moves);
    const r = academyMethods.evaluateStudentMove(contextFor({ ...input, fen: f?.fen, history: state.moves }));
    const next = applied(state, q, r, m, [m], at);
    if (!next) throw Error("Invalid state");
    return next;
  };
  const wrong = step(start, "Qd5", 101);
  const one = recordSubject(profile.study, q.id, start, wrong);
  if (!one) throw Error("Missed first attempt");
  expect(one.study.history[0]).toMatchObject({ correct: false, xp: 0 });
  expect(one.state.dueAt).toBeGreaterThan(101);
  const restored = migrate({
    ...profile,
    study: one.study,
    academy: storeLesson(emptyAcademy, one.state, 111),
  });
  const state = restored.academy?.sessions[0];
  if (!state) throw Error("Saved attempt lost");
  const fixed = step(state, "Qg1+", 120);
  expect(recordSubject(restored.study, q.id, state, fixed)).toBeUndefined();
  expect(fixed.moves).toEqual(["Qg1+", "Rxg1"]);
  const end = step(fixed, "Nf2#", 130);
  const two = recordSubject(restored.study, q.id, fixed, end);
  if (!two) throw Error("Missed second decision");
  expect(two.study.history[1]).toMatchObject({ correct: true, xp: 10 });
  expect(subjectCards(lesson.id, two.study)).toHaveLength(2);
  const retry = recordSubject(two.study, q.id, { ...fixed, assessed: [] }, step(fixed, "Nf2#", 140));
  expect(retry?.study.history[2].xp).toBe(0);
  const aided = recordSubject(profile.study, q.id, { ...start, hints: 1 }, step(start, "Qg1+", 130));
  expect(aided?.study.history[0]).toMatchObject({ correct: true, assisted: true, xp: 0 });
});

test("connect to decisions in a real saved line without guessing a connection to unrelated topics", () => {
  const p = initial("es");
  p.lines.push(makeLine("London", "w", ["d4", "d5", "Bf4", "Nf6", "e3"]));
  const links = connections(p.lines, p.analyses, []);
  let next = links.next();
  while (!next.done) next = links.next();
  const results = next.value;
  expect(results.find((x) => x.subject.id === "subject-position")?.repertoire).toMatchObject({
    solutions: ["Bf4"],
    kind: "personal",
  });
  expect(results.find((x) => x.subject.id === "subject-calculation")).toBeUndefined();
  expect(results.every((x) => !x.mistake)).toBe(true);
});

test("recognized repertoire positions retain transpositions, perspective and the saved move", () => {
  const line = makeLine("Transpuesta", "b", "d4 d5 e4 c6 e5 Bf5".split(" "));
  const move = repertoireTopics(line).get("position");
  expect(move).toMatchObject({ solutions: ["Bf5"], ply: 5 });
  const opposite = makeLine("Blancas", "w", line.moves);
  expect(repertoireTopics(opposite).get("position")?.solutions).not.toEqual(["Bf5"]);
  const trap = makeLine(
    "Cálculo",
    "b",
    "e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#".split(" "),
  );
  const links = repertoireTopics(trap);
  expect(links.get("calculation")?.solutions).toEqual(["Qxe4+"]);
  expect(links.get("visualization")?.solutions).toEqual(["Nf3#"]);
  expect(links.has("sacrifice")).toBe(false);
});
