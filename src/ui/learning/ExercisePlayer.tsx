import { useEffect, useMemo, useState, useRef } from "react";
import { Bookmark, ArrowRight, Lightbulb, RotateCcw, ArrowLeft } from "lucide-react";
import type { Lang } from "../../domain/courses";
import { demonstrationStep, subjectVersion } from "../../application/personal-academy";
import { formatLesson } from "../../domain/understanding";
import { notation } from "../../domain/notation";
import type { LearningInput, LearningOutput } from "../../application/integrations/learning-engine";
import type { LessonState } from "../../application/academy";
import { Board } from "../Board";
import { useAutoReply } from "../useAutoReply";
import { tr } from "../Practice";
import { useLearning } from "./contract";
import { EmptyGrid } from "./player-controls";
import { frame, applied, readLine, type Lesson, type Exercise } from "./player-position";
import "./exercise-player.css";

type Props = {
  lesson: Pick<Lesson, "id" | "title" | "version" | "exercises"> & { difficulty?: number };
  state: LessonState;
  save: (s: LessonState) => void;
  lang: Lang;
  notationLang?: Lang;
  elo: number;
  exit: () => void;
};
type Request = { hint: boolean; input: LearningInput; moves: string[] };
type Note = LearningOutput["explainMove"];

export default function ExercisePlayer(props: Props) {
  const { state, lesson, exit, lang } = props;
  const t = tr(lang);
  const q = lesson.exercises[state.index];
  if (!q || lesson.version !== state.version || lesson.id !== state.id)
    return (
      <section className="stack">
        <p role="alert">
          {t("This lesson version is unavailable.", "Esta versión de la lección no está disponible.")}
        </p>
        <button onClick={exit}>{t("Back", "Volver")}</button>
      </section>
    );
  return <Question key={JSON.stringify([lesson.id, lesson.version, state.index, lang])} {...props} q={q} />;
}

function Question({ lesson, q, state, save, lang, elo, notationLang = lang, exit }: Props & { q: Exercise }) {
  const t = tr(lang);
  const [request, ask] = useState<Request>();
  const [message, say] = useState("");
  const [note, show] = useState<Note>();
  const [remaining, animate] = useState(0);
  const [demonstration, demo] = useState<number>();
  const [conceal, hide] = useState(q.kind === "blindfold" || !!state.attempts.length);
  const active = useMemo(() => frame(q.fen, state.moves), [q.fen, state.moves]);
  const result = useLearning("evaluateStudentMove", request && !request.hint ? request.input : undefined);
  const hint = useLearning("generateHint", request?.hint ? request.input : undefined);
  const promise = request?.hint ? hint : result;
  const handled = useRef<Request | undefined>(undefined);
  useEffect(() => {
    if (!request || promise.status === "loading" || promise.status === "idle" || handled.current === request)
      return;
    handled.current = request;
    ask(undefined);
    if (request.hint && hint.data) {
      show(hint.data);
      const solution =
        lesson.version === subjectVersion
          ? hint.data.moves?.map((m) => notation(m, notationLang)).join(" ")
          : undefined;
      save({
        ...state,
        feedback: hint.data.summary + (solution ? " · " + solution : ""),
        hints: state.hints + 1,
      });
      return;
    }
    if (!request.hint && result.data) {
      const updated = applied(state, q, result.data, request.input.answer ?? "", request.moves, Date.now());
      if (updated) {
        show(result.data);
        animate(result.data.replies?.length ?? 0);
        save(updated);
        return;
      }
    }
    const translate = tr(lang);
    say(
      promise.status === "offline"
        ? translate("Reconnect to check this answer.", "Vuelve a conectarte para verificar la respuesta.")
        : translate(
            "No verified response available. Try again.",
            "Sin respuesta verificada. Vuelve a intentarlo.",
          ),
    );
  }, [promise.status, hint.data, result.data, request, save, state, q, lang, notationLang, lesson.version]);

  useAutoReply(remaining, remaining > 0, 420, () => animate(remaining - 1));
  const patch = (diff: Partial<LessonState>) => save({ ...state, ...diff, at: Date.now() });
  const restart = () => {
    ask(undefined);
    show(undefined);
    say("");
    animate(0);
    demo(undefined);
    hide(q.kind === "blindfold");
    patch({ moves: [], draft: undefined, feedback: undefined, solved: false, done: false });
  };
  const demoing = demonstration !== undefined;
  const visual = demoing
    ? frame(q.fen, (q.demonstration ?? []).slice(0, demonstration))
    : remaining
      ? frame(q.fen, state.moves.slice(0, -remaining))
      : active;
  if (!active || !visual)
    return (
      <section className="stack">
        <p role="alert">{t("Saved position unavailable.", "La posición guardada no está disponible.")}</p>
        <button onClick={restart}>{t("Restart exercise", "Reiniciar ejercicio")}</button>
        <button onClick={exit}>{t("Back", "Volver")}</button>
      </section>
    );
  const solved = !!state.solved;
  const locked = !!request || !!remaining || solved || demoing || !result.available;
  const selected = state.saved?.includes(q.id);
  const color = q.color ?? (q.fen.split(" ")[1] === "w" ? "w" : "b");
  const moveField = q.kind === "calculate" || q.kind === "blindfold" || q.kind === "visualize";
  const grid = q.kind === "reconstruct" || q.kind === "coordinate";
  const hidden = (!solved || !!remaining) && (q.kind === "blindfold" || (q.kind === "visualize" && conceal));
  const context: LearningInput = {
    fen: active.fen,
    startFen: q.fen,
    history: state.moves,
    lang,
    elo,
    color,
    version: lesson.version,
    lessonId: lesson.id,
    exerciseId: q.id,
    attempts: state.attempts,
    objective: q.objective,
    hint: state.hints,
  };
  function send(answer: string, moves: string[] = []) {
    if (locked) return;
    say("");
    show(undefined);
    ask({
      hint: false,
      input: { ...context, answer, move: moves.length === 1 ? moves[0] : undefined },
      moves,
    });
  }
  const last = state.index === lesson.exercises.length - 1;
  const advance = () => {
    if (last) patch({ done: true });
    else
      patch({
        index: state.index + 1,
        attempts: [],
        assessed: [],
        feedback: undefined,
        hints: 0,
        moves: [],
        draft: undefined,
        solved: false,
      });
  };
  const subject = lesson.version === subjectVersion;
  const demoMessage =
    subject && demonstration !== undefined
      ? demonstrationStep(q.id, demonstration, lang, notationLang, elo)
      : undefined;
  const marks = demoing || remaining ? undefined : note?.squares;
  const arrows = demoing || remaining ? undefined : note?.arrows?.map((a) => a.from + a.to);
  return (
    <section className="academy-player" data-kind={q.kind}>
      <header>
        <button onClick={exit} className="plain">
          <ArrowLeft size={16} />
          {t("Save and exit", "Guardar y salir")}
        </button>
        <span>
          {lesson.difficulty && (
            <>
              {t("Level", "Nivel")} {lesson.difficulty} ·{" "}
            </>
          )}
          {state.index + 1} / {lesson.exercises.length}
        </span>
        <button
          className="plain"
          aria-pressed={!!selected}
          aria-label={t("Save exercise", "Guardar ejercicio")}
          onClick={() =>
            patch({
              saved: selected ? state.saved?.filter((id) => id !== q.id) : [...(state.saved ?? []), q.id],
            })
          }
        >
          <Bookmark size={18} fill={selected ? "currentColor" : "none"} />
        </button>
      </header>
      <h1>{lesson.title}</h1>
      <progress
        value={state.index + Number(solved)}
        max={lesson.exercises.length}
        aria-label={t("Progress", "Progreso")}
      />
      <div className="academy-table">
        <div className="academy-surface">
          {grid ? (
            <EmptyGrid
              draft={state.draft}
              lang={lang}
              color={color}
              edit={(draft) => patch({ draft })}
              submit={send}
              disabled={locked}
              rebuild={q.kind === "reconstruct"}
            />
          ) : hidden ? (
            <p className="academy-hidden">
              {t("Board hidden", "Tablero oculto")} ·{" "}
              {visual.color === "w"
                ? t("White to move", "Juegan blancas")
                : t("Black to move", "Juegan negras")}
            </p>
          ) : (
            <Board
              key={demoing ? "demo" : "exercise"}
              color={color}
              lang={lang}
              fen={visual.fen}
              last={visual.last}
              marks={marks}
              arrows={arrows}
              onMove={!locked && !q.choices && !moveField ? (san) => send(san, [san]) : undefined}
            />
          )}
          {demoing && q.demonstration && (
            <div className="row">
              <button onClick={() => demo(undefined)}>{t("Back to exercise", "Volver al ejercicio")}</button>
              {demonstration < q.demonstration.length && (
                <button onClick={() => demo(demonstration + 1)}>{t("Next move", "Siguiente jugada")}</button>
              )}
            </div>
          )}
          {!demoing && state.moves.length > 0 && (
            <small>
              {state.moves
                .slice(0, state.moves.length - remaining)
                .map((m) => notation(m, notationLang))
                .join(" ")}
            </small>
          )}
        </div>
        <div className="academy-instructions">
          {subject && (
            <small>
              {q.kind === "guided"
                ? t("Guided example", "Ejemplo guiado")
                : q.id.endsWith("-recall")
                  ? t("Independent practice", "Práctica independiente")
                  : t("Apply the idea", "Aplica la idea")}
              {!solved && !hidden && (
                <>
                  {" "}
                  ·{" "}
                  {color === "w"
                    ? t("You play White", "Juegas con blancas")
                    : t("You play Black", "Juegas con negras")}
                </>
              )}
            </small>
          )}
          <h2>{q.objective}</h2>
          <div role="status" aria-live="polite">
            {!result.available
              ? t(
                  "Answer checking is unavailable for this lesson.",
                  "La verificación no está disponible en esta lección.",
                )
              : request
                ? t("Checking…", "Consultando…")
                : demoMessage || message || state.feedback}
          </div>
          {!demoing && note?.detail && (
            <details>
              <summary>{t("Explanation", "Explicación")}</summary>
              <p>{subject ? formatLesson(note.detail, lang, notationLang) : note.detail}</p>
            </details>
          )}
          {request && (
            <button
              onClick={() => {
                promise.cancel();
                ask(undefined);
              }}
            >
              {t("Cancel", "Cancelar")}
            </button>
          )}
          {solved && !remaining && !demoing && (
            <button className="primary" onClick={advance}>
              {last ? t("Finish", "Terminar") : t("Continue", "Continuar")}
              <ArrowRight size={18} />
            </button>
          )}
          {!locked && q.kind === "visualize" && !conceal && (
            <button onClick={() => hide(true)}>{t("Hide board", "Ocultar tablero")}</button>
          )}
          {!locked &&
            !grid &&
            (q.kind !== "visualize" || conceal) &&
            (q.choices ? (
              <div className="academy-choices">
                {q.choices.map((choice) => (
                  <button key={choice} onClick={() => send(choice)}>
                    {choice}
                  </button>
                ))}
              </div>
            ) : moveField || q.kind === "identify" ? (
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = state.draft?.trim();
                  if (!text) return;
                  if (q.kind === "identify") return send(text);
                  const moves = readLine(context.fen ?? q.fen, text, notationLang, q.kind === "calculate");
                  if (!moves)
                    return say(t("Check your notation and turn.", "Revisa la notación y el turno."));
                  send(moves.join(" "), moves);
                }}
              >
                <label>
                  {q.kind === "identify"
                    ? t("Answer", "Respuesta")
                    : q.kind === "calculate"
                      ? t("Moves separated by spaces", "Jugadas separadas por espacios")
                      : t("Move", "Jugada")}
                  <input
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={1024}
                    required
                    value={state.draft ?? ""}
                    onChange={(e) => patch({ draft: e.target.value })}
                  />
                </label>
                <button className="primary" type="submit">
                  {t("Check", "Comprobar")}
                </button>
              </form>
            ) : null)}
          {!demoing && !request && !remaining && (
            <div className="row">
              {!solved && hint.available && result.available && (
                <button
                  onClick={() => {
                    say("");
                    show(undefined);
                    ask({ hint: true, input: { ...context, hint: state.hints + 1 }, moves: [] });
                  }}
                >
                  <Lightbulb size={17} />
                  {subject && state.hints >= 3
                    ? t("Show solution", "Mostrar solución")
                    : t("Hint", "Ver pista")}
                </button>
              )}
              {(state.attempts.length > 0 || state.hints > 0 || state.draft) && (
                <button onClick={restart}>
                  <RotateCcw size={16} />
                  {t("Retry", "Reintentar")}
                </button>
              )}
              {!!q.demonstration?.length && !hidden && !grid && (q.kind === "guided" || solved) && (
                <button onClick={() => demo(0)}>{t("Demonstration", "Demostración")}</button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
