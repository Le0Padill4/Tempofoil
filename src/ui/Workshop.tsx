import { bishopChallenge, hintAction, hintFor, solutionLevel } from "../domain/teaching";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Lightbulb, RotateCcw, Repeat2 } from "lucide-react";
import type { LessonState } from "../application/academy";
import { useMemo, useState, useLayoutEffect, useEffectEvent } from "react";
import type { Profile } from "../application/profile";
import { activeMemory } from "../application/learner";
import type { Exercise, Lang, Text } from "../domain/courses";
import { notation, notationText } from "../domain/notation";
import {
  boardLesson,
  type BoardMode,
  countLessons,
  personalMistakes,
  workshopModes,
  workshopVersion,
  workshopRecall,
} from "../domain/workshop";
import { modes, type WorkshopMode } from "../domain/workshop-lessons";
import { Board, Diagram } from "./Board";
import { useAutoReply } from "./useAutoReply";
import "./Workshop.css";

type Props = { p: Profile; start: (items: Exercise[], mode: "recall") => void };
function labels(lang: Lang) {
  return (en: string, es: string) => (lang === "es" ? es : en);
}

function Mistakes({ p, start }: Props) {
  const t = labels(p.lang);
  const list = useMemo(() => {
    const real = new Set(p.games.filter((g) => g.provider !== "demo").map((g) => g.id));
    return personalMistakes(p.study, activeMemory(p), real);
  }, [p]);
  const [selected, select] = useState(0);
  const i = Math.min(selected, list.length - 1);
  const q = list[i];
  if (!q)
    return (
      <div className="panel stack">
        <h2>{t("No personal mistakes yet", "Aún no tienes errores propios")}</h2>
        <p>
          {t(
            "After a missed practice move or an analyzed game, return here to retry that exact position.",
            "Después de fallar una jugada de práctica o analizar una partida, vuelve aquí para repetir la posición exacta.",
          )}
        </p>
        <div className="row">
          <a href="#games">{t("Import a game", "Importar una partida")}</a>
          <a href="#today">{t("Practice today", "Practicar hoy")}</a>
        </div>
      </div>
    );
  const side = q.fen.split(" ")[1] === "b" ? "b" : "w";
  return (
    <section className="work-pair">
      <Board fen={q.fen} color={side} lang={p.lang} last={q.last} />
      <div className="work-instructions">
        <strong>
          {i + 1} / {list.length} ·{" "}
          {side === "w" ? t("White to play", "Juegan blancas") : t("Black to play", "Juegan negras")}
        </strong>
        <h2>{q.source ? t("From your game", "De tu partida") : t("From your practice", "De tu práctica")}</h2>
        <p>
          {t(
            "Return to the position before your decision. The answer stays hidden until you try.",
            "Vuelve a la posición previa a tu decisión. La respuesta sigue oculta hasta que lo intentes.",
          )}
        </p>
        <button className="primary" onClick={() => start([q], "recall")}>
          {t("Retry this position", "Repetir esta posición")}
          <ArrowRight />
        </button>
        {list.length > 1 && (
          <button onClick={() => select((i + 1) % list.length)}>
            {t("Another position", "Otra posición")}
          </button>
        )}
      </div>
    </section>
  );
}

function rotate<T>(items: T[], n: number) {
  const cut = n % items.length;
  return items.slice(cut).concat(items.slice(0, cut));
}
type ChallengeProps = {
  snapshot?: LessonState;
  persist?: (next: LessonState) => void;
  mode: BoardMode;
  index: number;
  lang: Lang;
  start: Props["start"];
  next: () => void;
};
export function Challenge({ mode, index, lang, start, next, snapshot, persist }: ChallengeProps) {
  const t = labels(lang);
  const { lesson, last, moves, other } = useMemo(() => boardLesson(mode, index), [mode, index]);
  const [step, setStep] = useState(() =>
    Math.min(
      snapshot?.local?.step ?? 0,
      snapshot?.local?.result ? moves.length : Math.max(0, moves.length - 1),
    ),
  );
  const [done, finish] = useState<"solved" | "shown" | undefined>(snapshot?.local?.result);
  const [mistake, setMistake] = useState<string | undefined>(snapshot?.local?.mistake);
  const [help, hint] = useState(snapshot?.hints ?? 0);
  const [attempts, record] = useState(snapshot?.attempts ?? []);
  const tried = (answer: string) =>
    record((a) => [...a.slice(-1023), { answer, hints: help, at: Date.now() }]);
  const checkpoint = useEffectEvent(
    (
      step: number,
      help: number,
      attempts: LessonState["attempts"],
      done?: "solved" | "shown",
      mistake?: string,
    ) => {
      if (!snapshot || !persist) return;
      const finished = done === "solved";
      persist({
        ...snapshot,
        hints: help,
        attempts,
        local: { step, result: done, mistake },
        moves: moves.slice(0, step).map((m) => m.san),
        completed: finished ? [...snapshot.completed, "ex-" + index] : snapshot.completed,
      });
    },
  );
  // Begin persistence before the hint is painted, so a fast exit cannot miss this checkpoint.
  useLayoutEffect(() => {
    checkpoint(step, help, attempts, done, mistake);
  }, [help, attempts, step, done, mistake]);
  const [viewB, compare] = useState(false);
  const [seen, repeat] = useState(0);
  const multi = mode === "tactics";
  const waiting = multi && !done && step % 2 === 1;
  const before = step === 0 ? last : moves[step - 1];
  const target = moves[step];
  const choices = lesson.choices;
  const candidate = mode === "candidates" ? lesson.alternate : undefined;
  const positionB = other && viewB;
  const position = positionB ? other : before.after;
  const side = position.split(" ")[1];
  const san = (s: string) => notation(s, lang);
  const label = (text: Text) => text[lang];
  const order = (s: string) => s.split(" ").map(san).join(" ");
  const turn = side === "b" ? t("Black to play", "Juegan negras") : t("White to play", "Juegan blancas");
  const answer = choices ? label(choices[0]) : san(moves[0].san);
  const failed = mistake !== undefined;
  const offset = seen + index + workshopModes.indexOf(mode);
  const options = choices?.map(label) ?? (candidate ? [answer, san(candidate.san)] : []);
  const canPlay = !done && !choices && !waiting;
  const reveal = (status: "solved" | "shown", cursor: number) => {
    finish(status);
    compare(false);
    setStep(cursor);
    setMistake(undefined);
  };
  const play = (move: string) => {
    if (!canPlay || !target) return;
    tried(move);
    if (move !== target.san) {
      setMistake(move);
      return;
    }
    setMistake(undefined);
    if (!multi || step + 1 === moves.length) reveal("solved", step + 1);
    else {
      hint(0);
      setStep(step + 1);
    }
  };
  useAutoReply(step, waiting, 750, () => setStep(step + 1));
  function choose(option: string) {
    if (!candidate) tried(option);
    if (candidate) play(option === answer ? moves[0].san : candidate.san);
    else if (option === answer) reveal("solved", 0);
    else setMistake(option);
  }
  function reset() {
    repeat(seen + 1);
    finish(undefined);
    hint(0);
    setMistake(undefined);
    compare(false);
    setStep(0);
  }
  const cue = canPlay && target && help ? hintFor(position, target.san, help, lang) : undefined;
  const nextArrow = !!cue?.arrow;
  const spanish = target && mistake === "Bb5" && bishopChallenge(position, target.san);
  const showLine = done && !positionB && !!target;
  const warning =
    lesson.alternate?.san === mistake && lesson.alternate
      ? label(lesson.alternate.reason)
      : choices
        ? t(
            "Compare the key squares and try a different explanation.",
            "Compara las casillas clave y prueba otra respuesta.",
          )
        : t(
            "That move is legal. This exercise asks for another idea.",
            "Tu jugada es legal. Este ejercicio pide otra idea.",
          );
  return (
    <section className="work-pair" data-mode={mode}>
      <div className="work-board">
        <div className="row spread">
          <strong>
            {positionB ? "B · " : other ? "A · " : ""}
            {before.san.endsWith("#") && !positionB ? t("Checkmate", "Jaque mate") : turn}
          </strong>
          <small>
            {waiting
              ? t("Opponent replying", "Responde el rival")
              : multi && !done
                ? t("Decision", "Decisión") + " " + (Math.floor(step / 2) + 1) + " / 2"
                : !positionB && san(before.san)}
          </small>
        </div>
        <Board
          fen={position}
          color={moves[0].color}
          lang={lang}
          onMove={canPlay ? play : undefined}
          last={positionB ? undefined : before.lan}
          feedback={
            !choices && mistake && !spanish
              ? { kind: "retry", move: mistake }
              : done === "solved" && step === 1 && !choices
                ? { kind: "correct", move: before.lan }
                : undefined
          }
          arrows={target && (nextArrow || showLine) ? [target.lan] : []}
          marks={nextArrow || done || (help && choices) ? lesson.focus : cue?.marks}
        />
        {other && lesson.compare && (
          <div className="work-compare">
            {[lesson.setup, lesson.compare].map((s, i) => (
              <button
                key={s}
                aria-pressed={viewB === Boolean(i)}
                onClick={() => {
                  compare(Boolean(i));
                  setStep(0);
                }}
              >
                <b>{i ? "B" : "A"}</b>{" "}
                {mode === "transpose" ? order(s) : t("Position", "Posición") + " " + (i ? "B" : "A")}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="work-instructions">
        <h2>
          {multi && step === 2 && !done
            ? t("Finish the attack with checkmate.", "Remata el ataque con jaque mate.")
            : label(lesson.ask)}
        </h2>
        <div aria-live="polite" className="work-feedback">
          {done ? (
            <>
              <strong>
                {done === "solved" ? <Check /> : <Lightbulb />}
                {done === "solved" ? t("Correct", "Correcto") : t("Solution", "Solución")} ·{" "}
                {multi ? order(lesson.line) : answer}
              </strong>
              <p>{label(lesson.why)}</p>
            </>
          ) : failed ? (
            <>
              <strong className={spanish ? undefined : "work-retry"}>
                <RotateCcw />
                {choices ? mistake : san(mistake)} ·{" "}
                {spanish
                  ? t("Valid alternative", "Alternativa válida")
                  : t("Try again", "Vuelve a intentarlo")}
              </strong>
              <p>{warning}</p>
            </>
          ) : (
            !options.length && (
              <small>
                {waiting
                  ? t("Wait for the reply.", "Espera la respuesta.")
                  : t("Play your move on the board.", "Haz tu jugada en el tablero.")}
              </small>
            )
          )}
          {help > 0 && !done && (
            <p className="work-hint">
              {cue?.arrow && target && <strong>{san(target.san)} · </strong>}
              {cue?.text ?? notationText(label(lesson.hint), lang)}
            </p>
          )}
        </div>
        {done ? (
          <>
            <div className="work-preview">
              <small>
                {mode === "mistake"
                  ? t("Mistake and punishment", "Error y castigo")
                  : t("Example line", "Línea de ejemplo")}
                {other ? " · A" : ""}
              </small>
              <div className="row">
                {["", ...moves.map((m) => m.san)].map((s, i) => (
                  <button
                    key={moves[i]?.before ?? "end"}
                    aria-current={!positionB && step === i ? "step" : undefined}
                    onClick={() => {
                      compare(false);
                      setStep(i);
                    }}
                  >
                    {s ? san(s) : t("Start", "Inicio")}
                  </button>
                ))}
              </div>
            </div>
            <button className="primary" onClick={next}>
              {t("Next exercise", "Siguiente ejercicio")}
              <ArrowRight />
            </button>
            <div className="row">
              <button onClick={reset}>
                <RotateCcw />
                {t("Retry", "Repetir")}
              </button>
              {!choices && (
                <button onClick={() => start(workshopRecall(mode, index), "recall")}>
                  <Repeat2 />
                  {t("Memory practice", "Practicar de memoria")}
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            {options.length > 0 && (
              <div className={candidate ? "work-options row" : "work-options stack"}>
                {rotate(options, offset).map((option) => (
                  <button key={option} onClick={() => choose(option)}>
                    {option}
                  </button>
                ))}
              </div>
            )}
            {!waiting && (
              <div className="row">
                {help < (choices ? 1 : solutionLevel) && (
                  <button onClick={() => hint(help + 1)}>
                    <Lightbulb />
                    {help === 3
                      ? t("Show arrow", "Ver flecha")
                      : help
                        ? hintAction(help, lang)
                        : t("Hint", "Pista")}
                  </button>
                )}
                <button className="plain" onClick={() => reveal("shown", step)}>
                  {t("Show solution", "Ver solución")}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export function Workshop({ p, start }: Props) {
  const [mode, choose] = useState<WorkshopMode>("threat");
  const [index, go] = useState(0);
  const total = mode === "retry" ? 0 : countLessons(mode);
  const t = labels(p.lang);
  function step(delta: number) {
    go((index + total + delta) % total);
  }
  return (
    <div className="workshop stack">
      <h1>{t("Decision workshop", "Taller de decisiones")}</h1>
      <div className="work-switch">
        <select
          aria-label={t("Training mode", "Modo de práctica")}
          value={mode}
          onChange={(event) => {
            choose(event.target.value as WorkshopMode);
            go(0);
          }}
        >
          {workshopModes.map((m) => (
            <option value={m} key={m}>
              {modes[m][p.lang]}
            </option>
          ))}
        </select>
        {total > 0 && (
          <div className="row">
            <button
              className="plain"
              aria-label={t("Previous exercise", "Ejercicio anterior")}
              onClick={() => step(-1)}
            >
              <ChevronLeft />
            </button>
            <span>
              {index + 1} / {total}
            </span>
            <button
              className="plain"
              aria-label={t("Another exercise", "Otro ejercicio")}
              onClick={() => step(1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      {mode === "retry" ? (
        <Mistakes p={p} start={start} />
      ) : (
        <Challenge
          key={mode + index}
          lang={p.lang}
          mode={mode}
          index={index}
          next={() => step(1)}
          start={start}
        />
      )}
    </div>
  );
}

export function SavedDiagram({ lesson, label }: { lesson: LessonState; label: string }) {
  const mode = workshopModes.find((m) => "local-" + m === lesson.id);
  if (
    !mode ||
    mode === "retry" ||
    lesson.version !== String(workshopVersion) ||
    lesson.index >= countLessons(mode)
  )
    return null;
  const { last, moves } = boardLesson(mode, lesson.index);
  const step = lesson.local?.step ?? 0;
  const fen = (step ? moves[step - 1] : last)?.after;
  return fen ? <Diagram fen={fen} color={fen.split(" ")[1] === "b" ? "b" : "w"} label={label} /> : null;
}
