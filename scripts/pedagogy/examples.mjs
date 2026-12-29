// Executable examples of the learning engine. Run: node scripts/pedagogy/examples.mjs
// Each block prints a real response. docs/learning-engine/CODEX-INTEGRATION.md refers to them by name.
import assert from "node:assert/strict";
import { Chess } from "chess.js";
import { loadLearningEngine } from "../../src/infrastructure/pedagogy/content.ts";

const engine = await loadLearningEngine();
const show = (name, value) => console.log(`\n## ${name}\n${JSON.stringify(value, null, 2).slice(0, 1600)}`);
const after = (moves) => {
  const b = new Chess();
  for (const m of moves.split(" ")) b.move(m);
  return b.fen();
};
const fen = after("e4 e5 Nf3 Nc6");
const objective = {
  goal: { en: "Develop a bishop so that it aims at f7.", es: "Desarrolla un alfil para que apunte a f7." },
  solutions: ["Bc4"],
  conceptIds: ["piece-development"],
  opening: { en: "Italian Game", es: "Partida italiana" },
};

const good = engine.evaluateStudentMove({ fen, move: "Bc4", objective, elo: 1200 });
assert.equal(good.value.correct, true);
show("success", good);

const other = engine.evaluateStudentMove({ fen, move: "Bb5", objective, elo: 1200 });
assert.equal(other.value.feedback.classification, "different-opening");
show("valid alternative", other);

const wrong = engine.evaluateStudentMove({
  fen: after("e4 e5 Bc4 Nc6 Qh5 Nf6"),
  move: "Qd1",
  objective: {
    goal: { en: "Find the mate.", es: "Encuentra el mate." },
    solutions: ["Qxf7#"],
    conceptIds: ["mating-patterns"],
  },
  elo: 900,
});
assert.equal(wrong.value.retryAllowed, true);
show("incorrect move", wrong);

const unknown = engine.evaluateStudentMove({ fen, move: "a3", objective, elo: 1200 });
assert.equal(unknown.value.feedback.classification, "insufficient-evidence");
show("missing engine evidence", unknown);

show("unsupported position", engine.explainPosition({ fen: "not a position", elo: 1200 }));
show("empty input", engine.recommendNextLesson({ elo: 1200, now: 0 }));

const offline = await engine.askCoach({ fen, elo: 1200, question: "¿Cuál es el plan?" });
assert.equal(offline.value.source, "local");
show("offline coach", offline);

const daily = engine.generateLesson({
  lessonId: engine.recommendNextLesson({ elo: 1200, now: 0 }).value.lessons[0].lessonId,
});
const item = daily.value.exercises.find((e) => e.answer.type === "move") ?? daily.value.exercises[0];
for (const level of [1, 2, 3, 4])
  show(`progressive hint ${level}`, engine.generateHint({ exerciseId: item.id, level }));

const bad = engine.generateHint({ exerciseId: "missing", level: 1 });
assert.equal(bad.ok, false);
show("error recovery", bad);

const challenge = engine.generateChallenge({ kind: "daily-tactic", seed: "2026-12-28", difficulty: 2 });
show("challenge for the client", challenge);
const [first] = challenge.value.items;
show(
  "challenge score",
  engine.calculateChallengeScore({
    challengeId: challenge.value.id,
    submissions: [{ itemId: first.id, attempts: [{ moves: ["a3"] }], elapsedMs: 20000, hintLevel: 0 }],
  }),
);
console.log("\nAll examples behaved as documented.");
