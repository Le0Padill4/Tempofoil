import { createRoot } from "react-dom/client";
import { useState } from "react";
import { DEFAULT_POSITION } from "chess.js";
import { LearningProvider } from "../../src/ui/learning/contract";
import Player from "../../src/ui/learning/ExercisePlayer";
import {
  newLesson,
  storeLesson,
  academySchema,
  emptyAcademy,
  type LessonState,
} from "../../src/application/academy";
import type { LearningEngine, LearningExercise } from "../../src/application/integrations/learning-engine";
import { verified } from "../../src/application/integrations/learning-engine/validation";
import "../../src/style.css";
import "../../src/ui/platform.css";
import "../../src/ui/olive.css";
document.documentElement.dataset.palette = "olive";

// Only this standalone test document has a synthetic provider. No application flags.
const kinds: LearningExercise["kind"][] = [
  "single",
  "sequence",
  "guided",
  "recall",
  "strategy",
  "choice",
  "identify",
  "endgame",
  "candidate",
  "calculate",
  "reconstruct",
  "coordinate",
  "visualize",
  "blindfold",
];
const lesson = verified(
  "generateLesson",
  {
    id: "demo",
    version: "v1",
    title: "Ejercicios de prueba",
    difficulty: 3,
    objective: "Comprobar los controles",
    category: "fundamentals",
    concepts: ["A"],
    exercises: kinds.map((kind) => ({
      id: kind,
      kind,
      fen: DEFAULT_POSITION,
      objective: `Objetivo de prueba · ${kind}`,
      choices: ["choice", "candidate"].includes(kind) ? ["Azul", "Rojo"] : undefined,
      demonstration: kind === "guided" ? ["e4", "d5"] : undefined,
    })),
  },
  { lang: "es", lessonId: "demo", version: "v1" },
);
const engine: LearningEngine = {
  version: 1,
  methods: {
    generateHint: ({ hint, exerciseId }) => {
      if (hint !== 1 || exerciseId !== "single") throw Error("Unexpected hint");
      return { summary: "Pista comprobada" };
    },
    evaluateStudentMove: ({ exerciseId, lessonId, version, answer, move, history, attempts, hint }) => {
      if (lessonId !== lesson.id || version !== lesson.version || !exerciseId || !history || !attempts)
        throw Error("Missing context");
      if (exerciseId === "sequence" && history.length === 0 && move === "e4")
        return { verdict: "correct", complete: false, replies: ["e5"], summary: "Continúa la secuencia" };
      if (exerciseId === "single") {
        if (hint !== 1) throw Error("Lost hint");
        if (answer === "d4") return { verdict: "alternative", summary: "Otra opción" };
        if (attempts.length !== 1 || attempts[0].answer !== "d4" || history.length) throw Error("Lost retry");
      }
      if (exerciseId === "sequence" && (move !== "Nf3" || history.join(" ") !== "e4 e5"))
        throw Error("Lost move");
      const answers: Record<string, string> = {
        sequence: "Nf3",
        coordinate: "d4",
        reconstruct: "8/8/8/8/3K4/8/8/8",
        calculate: "e4 e5 Nf3",
        choice: "Azul",
        candidate: "Azul",
      };
      if (answer !== (answers[exerciseId] ?? "e4")) throw Error("Unexpected answer");
      return {
        verdict: "correct",
        summary: "Prueba verificada",
        complete: true,
        mastery: 76,
        dueAt: 99999999999,
      };
    },
  },
};
function App() {
  const [data, set] = useState(() =>
    academySchema.parse(JSON.parse(localStorage.getItem("qa-player17") ?? "null") ?? emptyAcademy),
  );
  const s = data.sessions[0] ?? newLesson(lesson, Date.now());
  function save(item: LessonState) {
    const changed = storeLesson(data, item, Date.now());
    set(changed);
    localStorage.setItem("qa-player17", JSON.stringify(changed));
  }
  return (
    <main className="shell">
      <LearningProvider value={engine}>
        {s.done ? (
          <p>Final {s.completed.length}</p>
        ) : (
          <Player lesson={lesson} state={s} save={save} lang="es" elo={1200} exit={() => {}} />
        )}
      </LearningProvider>
    </main>
  );
}
const root = document.getElementById("root");
if (!root) throw Error("Missing root");
createRoot(root).render(<App />);
