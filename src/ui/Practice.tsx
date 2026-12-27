import { useState, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import {
  Timer,
  Lightbulb,
  ArrowRight,
  Check,
  SkipForward,
  Repeat2,
  ArrowUpRight,
  BookOpen,
  Target,
  Swords,
  Clock3,
  RotateCcw,
  Trophy,
  ChevronRight,
  Flag,
  BrainCircuit,
  Zap,
  CalendarClock,
  Undo2,
  ArrowLeftRight,
} from "lucide-react";
import { Board } from "./Board";
import type { Analysis } from "../domain/analysis";
import type { AtlasLine } from "../domain/eco";
import { MoveClassificationBadge, classNameFor } from "./MoveClassificationBadge";
import { type Lang, type Exercise, type Color, exerciseKey } from "../domain/courses";
import type { Study } from "../domain/learning";
import type { Attempt } from "../application/profile";
import {
  type SparEngine,
  freshAttempt,
  lessonFrame,
  submitMove,
  sparFrame,
  sparLevel,
  sparReply,
} from "../application/practice";

import type { Workout } from "../application/training";
import "./practice.css";

export type Session = Workout;
export const tr = (lang: Lang) => (en: string, es: string) => (lang === "en" ? en : es);
const labels = {
  opening: ["Opening", "Apertura", BookOpen],
  game: ["From your games", "De tus partidas", Target],
  tactic: ["Tactics", "Táctica", Swords],
  ending: ["Endgame", "Final", Flag],
  personal: ["Repertoire", "Repertorio", BrainCircuit],
} as const;
const modes = {
  daily: ["Daily workout", "Entrenamiento diario"],
  guided: ["Guided lesson", "Lección guiada"],
  timed: ["Timed drill", "Contra el reloj"],
  mixed: ["Mixed review", "Repaso mixto"],
  recall: ["Recall", "De memoria"],
} as const;
type Props = {
  session: Session;
  line?: AtlasLine;
  replyText?: string;
  report?: Analysis;
  opening?: AtlasLine;
  trainOpening?: (line: AtlasLine) => void;
  retry?: (items: Exercise[]) => void;
  loss?: { san: string; depth: number };
  lang: Lang;
  onRecord: (q: Exercise, correct: boolean, assisted: boolean, attempt: Attempt) => void;
  onDone: () => void;
  onSource: (q: Exercise) => void;
  onSpar: (fen: string) => void;
  minutes: number;
  onMinutes: (n: number) => void;
  study: Study;
  onIndex?: (n: number, wins: number) => void;
  onAttempt?: (attempt: Attempt) => void;
  due?: number;
  dueReason?: string;
  onDue?: () => void;
};

function Minutes({ minutes, onMinutes, lang }: Pick<Props, "minutes" | "onMinutes" | "lang">) {
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const compact = window.matchMedia("(max-width: 959px)");
    const landscape = window.matchMedia(
      "(min-width: 460px) and (max-height: 500px) and (orientation: landscape)",
    );
    const sync = () =>
      setPortal(compact.matches && !landscape.matches ? document.getElementById("workoutTools") : null);
    sync();
    compact.addEventListener("change", sync);
    landscape.addEventListener("change", sync);
    return () => {
      compact.removeEventListener("change", sync);
      landscape.removeEventListener("change", sync);
    };
  }, []);
  const selector = (
    <label className="tf-minutes">
      <Clock3 aria-hidden="true" />
      <select
        value={minutes}
        aria-label={tr(lang)("Daily goal", "Meta diaria")}
        onChange={(e) => onMinutes(Number(e.target.value))}
      >
        {[5, 10, 15, 30].map((n) => (
          <option key={n} value={n}>
            {n} min
          </option>
        ))}
      </select>
    </label>
  );
  return portal ? createPortal(selector, portal) : selector;
}

function BoardTools({
  lang,
  side,
  solved,
  finished,
  flip,
  moves,
  firstMove = 1,
  firstSide = "w",
}: {
  lang: Lang;
  side: Color;
  solved?: boolean;
  finished?: boolean;
  flip: () => void;
  moves?: string[];
  firstMove?: number;
  firstSide?: Color;
}) {
  const t = tr(lang);
  const scores = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const strip = scores.current;
    if (!strip || !moves?.length) return;
    const markOverflow = () => strip.toggleAttribute("data-more", strip.scrollLeft > 1);
    const align = () => {
      strip.scrollLeft = strip.scrollWidth;
      strip.tabIndex = strip.scrollWidth > strip.clientWidth ? 0 : -1;
      markOverflow();
    };
    align();
    const size = new ResizeObserver(align);
    size.observe(strip);
    if (strip.lastElementChild) size.observe(strip.lastElementChild);
    strip.addEventListener("scroll", markOverflow, { passive: true });
    return () => {
      size.disconnect();
      strip.removeEventListener("scroll", markOverflow);
    };
  }, [moves?.length]);
  return (
    <div className="tf-board-tools">
      <strong className="tf-side">
        {finished ? (
          <Flag aria-hidden="true" />
        ) : solved ? (
          <Check aria-hidden="true" />
        ) : (
          <span className={"tf-turn-dot " + side} />
        )}
        {finished
          ? t("Game over", "Fin de la partida")
          : solved
            ? t("Position solved", "Posición resuelta")
            : side === "w"
              ? t("White to move", "Juegan blancas")
              : t("Black to move", "Juegan negras")}
      </strong>
      {!!moves?.length && (
        <section className="tf-scores" ref={scores} aria-label={t("Moves", "Jugadas")}>
          {moves.map((m, i) => {
            const ply = i + (firstSide === "b" ? 1 : 0);
            const number = firstMove + Math.floor(ply / 2);
            return (
              <span key={number + "-" + (ply % 2)}>
                {ply % 2 === 0 ? (
                  <small>{number}.</small>
                ) : (
                  <small className={i ? "tf-black-index" : undefined}>{number}…</small>
                )}
                <b aria-current={i === moves.length - 1 ? "step" : undefined}>{m}</b>
              </span>
            );
          })}
        </section>
      )}
      <button className="tf-flip" onClick={flip} aria-label={t("Flip board", "Girar tablero")}>
        <Repeat2 />
        <span>{t("Flip board", "Girar tablero")}</span>
      </button>
    </div>
  );
}

function MoveList({ moves, lang }: { moves?: string[]; lang: Lang }) {
  if (!moves || moves.length < 2) return null;
  return (
    <details className="tf-history">
      <summary>{tr(lang)("Move list", "Lista de jugadas")}</summary>
      <p>{moves.join(" ")}</p>
    </details>
  );
}

export function Practice(props: Props) {
  const { session, lang, onDone } = props;
  const [automatic, toggle] = useState(true);
  const [position, setPosition] = useState(() => ({
    i: session.start ?? 0,
    seed: session.attempt ?? freshAttempt(),
  }));
  const { i, seed } = position;
  const t = tr(lang);
  const total = session.items.length;
  const q = session.items[i];
  const failed = session.items.filter(
    (item) => props.study.history.findLast((entry) => entry.key === exerciseKey(item))?.correct === false,
  );
  if (!q)
    return (
      <section className="tf-finish">
        <Trophy aria-hidden="true" />
        <h1>{t("Session complete", "Sesión completada")}</h1>
        <p>
          {session.mode === "guided"
            ? t("Guided practice", "Práctica guiada")
            : seed.wins + " " + t("unassisted in this session", "sin ayuda en esta sesión")}{" "}
          · {total} {total === 1 ? t("position", "posición") : t("positions", "posiciones")}
        </p>
        {failed.length > 0 && props.retry && (
          <button onClick={() => props.retry?.(failed)}>
            {t("Practice missed positions", "Practicar posiciones falladas")} · {failed.length}
          </button>
        )}
        <button
          onClick={() => {
            setPosition({ i: 0, seed: freshAttempt() });
            props.onIndex?.(0, 0);
          }}
        >
          {t("Replay session", "Repetir sesión")}
        </button>
        <button className="primary" onClick={onDone}>
          {t("View progress", "Ver progreso")} <ArrowRight />
        </button>
      </section>
    );
  const [en, es] = modes[session.mode];
  return (
    <div className="workout">
      <div className="tf-session">
        <h1>
          <Zap aria-hidden="true" />
          {t(en, es)}
        </h1>
        {session.mode === "daily" && <Minutes {...props} />}
      </div>
      <Task
        key={i + q.fen}
        {...props}
        i={i}
        q={q}
        automatic={automatic}
        toggle={toggle}
        seed={seed}
        next={(index, wins) => {
          setPosition({ i: index, seed: freshAttempt(wins) });
          props.onIndex?.(index, wins);
        }}
      />
    </div>
  );
}

function Step({
  i,
  total,
  lang,
  due,
  dueReason,
  onDue,
  remaining,
}: {
  i: number;
  total: number;
  lang: Lang;
  due?: number;
  dueReason?: string;
  onDue?: () => void;
  remaining?: number;
}) {
  const t = tr(lang);
  return (
    <div className="tf-step">
      <span className="count">
        <b className={i < 9 ? "tf-pad" : undefined}>{i + 1}</b> / {total}
      </span>
      {total <= 30 ? (
        <span className="tf-segments" aria-hidden="true">
          {Array.from({ length: total }, (_, j) => j + 1).map((n) => (
            <i key={n} className={n <= i + 1 ? "current" : ""} />
          ))}
        </span>
      ) : (
        <progress aria-label={t("Progress", "Progreso")} max={total} value={i + 1} />
      )}
      {remaining !== undefined && (
        <strong className="tf-timer">
          <Timer aria-hidden="true" />
          {remaining}s
        </strong>
      )}
      {!!due && onDue && (
        <button className="tf-due" onClick={onDue}>
          <CalendarClock aria-hidden="true" />
          <span>
            {t("Review ", "Repasar ")}
            {due} · ~{due} min<small>{dueReason}</small>
          </span>
          <ChevronRight aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function Task({
  session,
  loss,
  q,
  i,
  lang,
  next,
  onRecord,
  onSource,
  onSpar,
  study,
  onAttempt,
  seed,
  line,
  report,
  opening: sourceLine,
  automatic,
  toggle,
  replyText,
  trainOpening,
  due,
  dueReason,
  onDue,
}: Props & {
  automatic: boolean;
  toggle: (v: boolean) => void;
  q: Exercise;
  i: number;
  seed: Attempt;
  next: (index: number, wins: number) => void;
}) {
  const t = tr(lang);
  const [attempt, update] = useState(seed);
  const { hint, answer, flip, remaining, wins } = attempt;
  const timed = session.mode === "timed";
  const guidance = session.mode === "guided";
  const expired = timed && remaining === 0;
  const show = hint >= 2 || expired || (guidance && hint > 0);
  const explain = guidance || hint > 0;
  const frame = useMemo(() => lessonFrame(q, answer, show, explain), [q, answer, show, explain]);
  const { success, side } = frame;
  const ply = q.ply ?? 0;
  const played = report?.moves[ply];
  const best = report?.positions[ply]?.lines[0];
  const history = line ? [...line.moves.slice(0, ply), ...(success ? [answer] : [])] : frame.moves;
  const protectedMove = line?.warnings[ply];
  const returnToSource = line?.warnings.some((w, index) => w && index < ply && index % 2 === ply % 2);
  const wrong = !!answer && !success;
  const following = session.items[i + 1];
  const sequence = line && (guidance || session.mode === "recall");
  const linked =
    sequence &&
    following?.line === q.line &&
    following?.ply === ply + 2 &&
    following.fen === line.fens[ply + 2];
  const [justPlayed, arm] = useState(false);
  const advance = useEffectEvent(() => next(i + 1, wins));
  const pending = !!(
    automatic &&
    success &&
    justPlayed &&
    linked &&
    !protectedMove &&
    answer === line?.moves[ply]
  );
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(
      () => {
        if (!document.hidden) advance();
        else arm(false);
      },
      guidance ? 5200 : 1900,
    );
    return () => clearTimeout(timer);
  }, [pending, guidance]);
  function change(patch: Partial<Attempt>) {
    const changed = { ...attempt, ...patch };
    update(changed);
    onAttempt?.(changed);
  }
  const tick = useEffectEvent(() => {
    if (!document.hidden && !success && remaining > 0) change({ remaining: remaining - 1 });
  });
  useEffect(() => {
    if (!timed || success || expired) return;
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [success, timed, expired]);
  function move(san: string) {
    if (success) return;
    const result = submitMove(q, session.mode, attempt, san);
    arm(result.correct);
    update(result.attempt);
    if (result.record) onRecord(q, result.correct, result.assisted, result.attempt);
    else onAttempt?.(result.attempt);
  }
  const italian = q.line === "v1-0-0" && q.ply === 4 && q.solutions.includes("Bc4");
  const opening = q.kind === "opening" || q.kind === "personal";
  const feedback = opening
    ? t("This is legal, but outside the line.", "La jugada es legal, pero no sigue esta línea.")
    : q.kind === "game"
      ? loss?.san === answer
        ? t(
            "This move scored lower at depth " + loss.depth + ". Try again.",
            "El motor valoró peor esta jugada a profundidad " + loss.depth + ". Reintenta.",
          )
        : t(
            "Outside the lines verified by this search. Try again.",
            "No está entre las líneas verificadas. Inténtalo otra vez.",
          )
      : t("Try another move that meets the goal.", "Prueba otra jugada que cumpla el objetivo.");
  const question = italian
    ? t(
        "Where would you develop your light-squared bishop?",
        "¿Dónde desarrollarías el alfil de casillas blancas?",
      )
    : q.kind === "game"
      ? t("Can you improve on your move?", "¿Puedes mejorar tu jugada?")
      : line && q.detail[lang] !== line.eco
        ? q.detail[lang]
        : opening
          ? t("Which move comes next?", "¿Qué jugada sigue en esta variante?")
          : q.detail[lang];
  const text = wrong && !hint && !expired ? feedback : (frame.idea?.[lang] ?? question);
  const summary = text.length > 65 ? (text.match(/^.+?[.!?](?=\s)/)?.[0] ?? text) : text;
  const short = summary.length > 78 ? summary.slice(0, 75).replace(/\s+\S*$/, "") + "…" : summary;
  const memory = study.memory[exerciseKey(q)];
  const total = session.items.length;
  const queue = session.items.slice(i + 1, i + 3);
  const [en, es] = labels[q.kind];
  return (
    <>
      <div className="tf-board">
        <Board
          lang={lang}
          fen={frame.fen}
          color={flip ? (side === "w" ? "b" : "w") : side}
          onMove={success ? undefined : move}
          last={frame.last}
          arrows={frame.arrows}
          feedback={answer ? { move: answer, kind: success ? "correct" : "retry" } : undefined}
        />
        <BoardTools
          lang={lang}
          side={side}
          solved={success}
          moves={history}
          flip={() => change({ flip: !flip })}
        />
      </div>
      <section className="task">
        <Step
          i={i}
          total={total}
          lang={lang}
          dueReason={dueReason}
          due={session.mode === "daily" ? due : undefined}
          onDue={onDue}
          remaining={timed ? remaining : undefined}
        />
        <div
          className="tf-chapter"
          data-long={q.title[lang].length + q.detail[lang].length > 35 || undefined}
        >
          <h2>{q.title[lang]}</h2>
          <p>{q.detail[lang]}</p>
        </div>
        <div className="tf-response">
          <div aria-live="polite" aria-atomic="true">
            <strong
              className={
                "tf-cue" + (wrong && !hint && !expired ? " negative" : success || guidance ? " tf-right" : "")
              }
            >
              {success ? (
                <>
                  <Check aria-hidden="true" />
                  {answer} · {t("Correct", "Correcto")}
                </>
              ) : expired ? (
                t("Time’s up · play the move", "Tiempo agotado · juega la respuesta")
              ) : show ? (
                t("Play this move", "Juega esta opción")
              ) : hint ? (
                t("Hint", "Pista")
              ) : wrong ? (
                answer + " · " + t("Try again", "Vuelve a intentarlo")
              ) : guidance ? (
                t("Play ", "Juega ") + q.solutions.join(" / ")
              ) : (
                t("Your move", "Tu turno")
              )}
            </strong>
            <p className={short.length > 55 ? "tf-instruction tf-long" : "tf-instruction"}>
              {show && !success ? q.solutions.join(" / ") : short}
            </p>
          </div>
          <div className="taskActions">
            {success ? (
              <button className="primary" onClick={() => next(i + 1, wins)}>
                {i + 1 === total ? t("Finish", "Terminar") : t("Continue", "Continuar")} <ArrowRight />
              </button>
            ) : (
              <>
                <button className="primary" disabled={show} onClick={() => change({ hint: hint + 1 })}>
                  <Lightbulb />
                  {guidance
                    ? t("Show arrow", "Ver flecha")
                    : hint
                      ? t("Show move", "Ver jugada")
                      : t("Get a hint", "Ver pista")}
                </button>
                <button onClick={() => next(i + 1, wins)}>
                  {t("Skip", "Saltar")} <SkipForward />
                </button>
              </>
            )}
          </div>
          {line && (
            <div className="lesson-tools">
              {linked && !protectedMove && (
                <label className="auto-reply">
                  <input type="checkbox" checked={automatic} onChange={(e) => toggle(e.target.checked)} />
                  {t("Automatic reply", "Respuesta automática")}
                  {pending && " · " + line.moves[ply + 1]}
                </label>
              )}
              {replyText && ply > 0 && (
                <details>
                  <summary>
                    {t("Opponent", "Rival")} · {line.moves[ply - 1]}
                  </summary>
                  <p>{replyText}</p>
                </details>
              )}
              {sequence && success && !following && (
                <a href={"#openings/eco/" + line.id}>
                  {t("Replay the full line", "Reproducir la línea completa")}
                </a>
              )}
              {returnToSource && (
                <small>{t("Back on the historical line.", "De vuelta en la línea histórica.")}</small>
              )}
              {protectedMove && (success || show) && (
                <p>
                  {t("The historical move", "La jugada histórica")} {line.moves[ply]}{" "}
                  {t("was weaker. Practise the correction.", "era inferior. Practica la corrección.")}
                </p>
              )}
              <div className="row">
                <button disabled={i === 0} onClick={() => next(i - 1, Math.max(0, wins - 1))}>
                  {t("Previous position", "Posición anterior")}
                </button>
                <button
                  onClick={() => {
                    update(freshAttempt());
                    next(0, 0);
                  }}
                >
                  {t("Replay line", "Repetir variante")}
                </button>
                {success && (
                  <button
                    onClick={() => {
                      const a = { ...attempt, answer: "", hint: 0, tries: Math.max(1, attempt.tries) };
                      update(a);
                      onAttempt?.(a);
                    }}
                  >
                    {t("Undo", "Deshacer")}
                  </button>
                )}
              </div>
            </div>
          )}
          {success && played && best && (
            <div className="lesson-report stack">
              <strong>
                {played.classification && (
                  <MoveClassificationBadge kind={played.classification} lang={lang} decorative />
                )}{" "}
                {played.san} · {played.classification && classNameFor(played.classification, lang)}
              </strong>
              <p>{played.explanation[lang]}</p>
              {played.tactical && <p>{played.tactical[lang]}</p>}
              <small>
                {t("Expected score loss", "Pérdida esperada")} · {played.loss} pp{" "}
                {played.cpLoss !== undefined ? " · " + played.cpLoss + " cp" : ""}
              </small>
              <strong>
                {t("Recommended line", "Línea recomendada")} · {best.pv.slice(0, 6).join(" ")}
              </strong>
              {trainOpening && sourceLine && (
                <button onClick={() => trainOpening(sourceLine)}>
                  {t("Practice this entire opening", "Practicar la apertura completa")}
                </button>
              )}
            </div>
          )}
          {success && memory && (
            <small className="tf-note">
              {t("Next review", "Próximo repaso")} ·{" "}
              {memory.card.dueAt.toLocaleString(lang, { dateStyle: "medium", timeStyle: "short" })}
            </small>
          )}
          {q.source && (
            <button className="plain" onClick={() => onSource(q)}>
              <ArrowUpRight />
              {t("Source game", "Partida de origen")}
            </button>
          )}
          {guidance && (
            <small className="tf-note">
              {t(
                "Guided play schedules recall without XP.",
                "La práctica guiada programa repasos sin dar XP.",
              )}
            </small>
          )}
          {(text !== short || (show && !success)) && (
            <details>
              <summary>{t("Full explanation", "Explicación completa")}</summary>
              <p>{text}</p>
            </details>
          )}
          <MoveList moves={history} lang={lang} />
          <small className="tf-context">
            {t(en, es)} · {q.title[lang]} · {q.detail[lang]}
          </small>
        </div>
        {queue.length > 0 ? (
          <aside className="tf-queue">
            <h3>{t("Up next", "A continuación")}</h3>
            {queue.map((item, offset) => {
              const [a, b, Badge] = labels[item.kind];
              return (
                <button
                  key={exerciseKey(item) + item.line + item.source}
                  onClick={() => next(i + offset + 1, wins)}
                >
                  <Badge aria-hidden="true" />
                  <span>
                    {item.title[lang]}
                    <small>
                      {t(a, b)} · {item.detail[lang]}
                    </small>
                  </span>
                  <ChevronRight aria-hidden="true" />
                </button>
              );
            })}
          </aside>
        ) : (
          <button className="tf-spar-link" onClick={() => onSpar(q.fen)}>
            <Swords />
            {t("Play from here", "Jugar desde aquí")}
          </button>
        )}
      </section>
    </>
  );
}

export function Spar({
  fen,
  lang,
  engine,
  elo,
}: {
  fen: string;
  lang: Lang;
  engine: SparEngine;
  elo: number;
}) {
  const t = tr(lang);
  const [level, setLevel] = useState(() => sparLevel(elo));
  const [moves, setMoves] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const [flip, setFlip] = useState(false);
  const frame = useMemo(() => sparFrame(fen, moves), [fen, moves]);
  const [human, side] = useState(frame.firstSide);
  const think = frame.turn !== human && !frame.over;
  const current = frame.fen;
  useEffect(() => {
    if (!think || error) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const san = await sparReply(engine, current, level, abort.signal);
        if (!abort.signal.aborted) setMoves((old) => [...old, san]);
      } catch {
        if (!abort.signal.aborted) setError(true);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [current, think, level, error, engine]);
  return (
    <div className="workout tf-spar">
      <div className="tf-session">
        <h1>
          <Swords />
          {t("Sparring", "Entrenamiento libre")}
        </h1>
        <label>
          {t("Opponent", "Rival")}
          <select
            value={level}
            onChange={(e) => {
              setError(false);
              setLevel(Number(e.target.value));
            }}
          >
            {[t("Gentle", "Suave"), t("Club", "Club"), t("Strong", "Fuerte")].map((v, i) => (
              <option value={i} key={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="tf-board">
        <Board
          fen={current}
          color={flip ? (human === "w" ? "b" : "w") : human}
          last={frame.last}
          lang={lang}
          onMove={frame.over || think ? undefined : (m) => setMoves([...moves, m])}
        />
        <BoardTools
          lang={lang}
          side={frame.turn}
          finished={frame.over}
          moves={moves}
          firstSide={frame.firstSide}
          firstMove={frame.firstMove}
          flip={() => setFlip(!flip)}
        />
      </div>
      <section className="tf-spar-tools">
        <h2 className="tf-cue" role="status">
          {frame.over
            ? frame.mate
              ? t("Checkmate", "Jaque mate")
              : t("Draw", "Tablas")
            : error
              ? t("Engine unavailable. Reconnect and retry.", "Motor no disponible. Vuelve a conectarte.")
              : think
                ? t("Thinking…", "Pensando…")
                : t("Your move", "Tu turno")}
        </h2>
        {error && (
          <button className="primary" onClick={() => setError(false)}>
            {t("Retry", "Reintentar")}
          </button>
        )}
        <button
          disabled={!moves.length}
          onClick={() => {
            setError(false);
            setMoves(moves.slice(0, think ? -1 : -2));
          }}
        >
          <Undo2 />
          {t("Take back", "Deshacer")}
        </button>
        <button
          onClick={() => {
            setError(false);
            setFlip(false);
            side(human === "w" ? "b" : "w");
          }}
        >
          <ArrowLeftRight />
          {t("Switch sides", "Cambiar de lado")}
        </button>
        <button
          className="plain"
          onClick={() => {
            setMoves([]);
            setError(false);
          }}
        >
          <RotateCcw />
          {t("Restart", "Reiniciar")}
        </button>
        <MoveList moves={moves} lang={lang} />
      </section>
    </div>
  );
}
