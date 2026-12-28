import { ShuffleLink } from "./ShuffleLink";
import { Chess } from "chess.js";
import { ArrowRight, BookOpen, Brain, Check, Swords, Target } from "lucide-react";
import { useState, lazy, Suspense } from "react";
import type { Study } from "../domain/learning";
import { exploreUrl, isLondonSystem, londonChapter, notation } from "../application/whiteCourse";
import { coach, type Coaching } from "../domain/coach";
import type { Exercise, Lang } from "../domain/courses";
import type { AtlasLine } from "../domain/eco";
import type { Workout } from "../application/training";
import { bookEstimate, matchingCourse } from "../application/lessonPath";
import { Board } from "./Board";
import { RatedBoard, starterScore } from "./PositionMeter";

const CourseBranches = lazy(() => import("./WhiteBranches"));

export type Follow = (stage: "guided" | "recall" | "apply", items: Exercise[]) => void;
export function lessonStage(session: Workout) {
  const first = session.items[0];
  if (
    !first?.line ||
    !session.items.every(
      (q) => q.kind === "opening" && q.line === first.line && q.fen.split(" ")[1] === first.fen.split(" ")[1],
    )
  )
    return;
  if (!first.line.startsWith("eco-") && !matchingCourse(first)) return;
  if (session.mode === "guided" || session.mode === "recall") return session.mode;
  if (session.mode === "mixed" && first.applied) return "apply";
}

export function Stages({
  stage,
  lang,
  course,
}: {
  course?: boolean;
  stage: "guided" | "recall" | "apply" | "continue";
  lang: Lang;
}) {
  const current = { guided: 0, recall: 1, apply: 2, continue: 3 }[stage];
  return (
    <ol className="lesson-stages" aria-label={lang === "es" ? "Fases de la lección" : "Lesson stages"}>
      {(lang === "es"
        ? ["Aprende", "Recuerda", course ? "Variantes" : "Aplica", "Continúa"]
        : ["Learn", "Recall", course ? "Variations" : "Apply", "Continue"]
      ).map((label, i) => {
        const Icon = [BookOpen, Brain, Target, Swords][i];
        return (
          <li key={label} aria-current={i === current ? "step" : undefined}>
            <Icon aria-hidden="true" />
            {label}
          </li>
        );
      })}
    </ol>
  );
}

export function LessonFinish({
  session,
  courseStudy,
  courseCheck,
  replyExplanation,
  study,
  line,
  lang,
  follow,
  onSpar,
}: {
  session: Workout;
  courseStudy?: boolean;
  courseCheck?: Coaching["check"];
  replyExplanation?: string;
  study: Study;
  line?: AtlasLine;
  lang: Lang;
  follow: Follow;
  onSpar: (fen: string, color: "w" | "b") => void;
}) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const [picked, choose] = useState("");
  const [reply, showReply] = useState(false);
  const item = session.items[session.items.length - 1];
  const chosen = session.lastSolution;
  const q = chosen && item.solutions.includes(chosen) ? { ...item, solutions: [chosen] } : item;
  const stage = lessonStage(session);
  if (!stage) return null;
  const board = new Chess(q.fen);
  const color = board.turn();
  const move = board.move(q.solutions[0]);
  const idea = coach(q, lang);
  const white = color === "w" && stage !== "apply";
  const chapter = white ? londonChapter(item.line?.slice(4)) : undefined;
  const course = !!courseStudy || !!chapter || (white && !!line && isLondonSystem(line));
  const quiz = chapter?.check;
  const check = quiz
    ? {
        prompt: quiz.question[lang],
        choices: quiz.choices.map((c) => c[lang]),
        answer: quiz.choices[quiz.correct][lang],
        reason: quiz.reason[lang],
      }
    : (courseCheck ?? idea.check);
  const correct = check && picked === check.answer;
  const tail = (q.ply ?? 0) + 1;
  const lastReply =
    line &&
    line.moves.length === tail + 1 &&
    move.san === line.moves[tail - 1] &&
    (replyExplanation || !line.warnings[tail])
      ? line.moves[tail]
      : undefined;
  const last = reply && lastReply ? board.move(lastReply) : move;
  const goNext = stage === "guided" ? "recall" : "apply";
  const title = line ? (lang === "es" ? line.nameEs : line.name) : q.title[lang];
  return (
    <section className="lesson-finish">
      <Stages stage={course && stage === "recall" ? "apply" : stage} lang={lang} course={course} />
      <h2>{chapter?.title[lang] ?? title}</h2>
      <div className="lesson-check" data-concept={!!quiz || !!courseCheck || undefined}>
        <RatedBoard
          fen={board.fen()}
          color={color}
          lang={lang}
          estimate={bookEstimate(board.fen(), line) ?? starterScore(board.fen())}
        >
          <Board
            fen={board.fen()}
            last={last.lan}
            lang={lang}
            color={color}
            marks={correct && !reply && /^[a-h][1-8]$/.test(check.answer) ? [check.answer] : undefined}
          />
        </RatedBoard>
        <div className="lesson-reason">
          <strong>
            {t("After ", "Después de ")}
            {course ? notation(last.san, lang) : last.san}
          </strong>
          {!reply && check ? (
            <>
              <p>{check.prompt}</p>
              <div className="lesson-answers">
                {check.choices.map((choice) => (
                  <button
                    key={choice}
                    aria-pressed={choice === picked}
                    data-correct={choice === picked && !!correct}
                    onClick={() => choose(choice)}
                  >
                    {choice}
                    {choice === picked && correct && <Check aria-hidden="true" />}
                  </button>
                ))}
              </div>
              <p role="status">
                {picked &&
                  (correct
                    ? check.reason
                    : t(
                        "Try again. Trace the piece’s path on the board.",
                        "Inténtalo de nuevo. Sigue el recorrido de la pieza en el tablero.",
                      ))}
              </p>
            </>
          ) : (
            <p>
              {reply && lastReply
                ? (replyExplanation ?? coach({ ...q, fen: move.after, solutions: [lastReply] }, lang).why)
                : idea.why}
            </p>
          )}
          {lastReply && (
            <button className="plain" onClick={() => showReply(!reply)}>
              {reply
                ? t("Back one move", "Retroceder una jugada")
                : t("See their reply", "Ver respuesta del rival") +
                  " · " +
                  (course ? notation(lastReply, lang) : lastReply)}
            </button>
          )}
        </div>
      </div>
      {stage === "recall" && line && <ShuffleLink id={line.id} color={color} lang={lang} />}
      {(white || courseStudy) && stage === "recall" && line && (
        <Suspense fallback={null}>
          <CourseBranches color={color} line={line} lang={lang} study={study} />
        </Suspense>
      )}
      {course && stage === "recall" ? null : stage === "apply" && line ? (
        <button className="primary" onClick={() => follow("guided", [{ ...q, line: "eco-" + line.id }])}>
          <BookOpen aria-hidden="true" />
          {t("Learn this variation", "Aprender esta variante")}
        </button>
      ) : (
        stage !== "apply" && (
          <button className="primary" onClick={() => follow(goNext, session.items)}>
            {goNext === "recall"
              ? t("Repeat without hints", "Repetir sin pistas")
              : t("Apply what you learned", "Aplicar lo aprendido")}
            <ArrowRight aria-hidden="true" />
          </button>
        )
      )}
      {!board.isGameOver() && (
        <button
          className={stage === "apply" ? "primary" : undefined}
          onClick={() => onSpar(board.fen(), color)}
        >
          <Swords aria-hidden="true" />
          {stage === "apply" || stage === "recall"
            ? t("Continue into the middlegame", "Continúa al medio juego")
            : t("Play from here", "Jugar desde aquí")}
        </button>
      )}
      {course &&
        (color === "b" ? (
          <a href="#openings/black">{t("All Black courses", "Todos los cursos con negras")}</a>
        ) : (
          <a href="#openings/white">{t("All White courses", "Todos los cursos con blancas")}</a>
        ))}
      {line && <a href={exploreUrl(line, color)}>{t("Explore the variation", "Explorar la variante")}</a>}
    </section>
  );
}
