import { gradeExercise, type DecisionSearch } from "../application/grade-exercise";
import { acceptedMove, immediateVerdict, type Finding } from "../domain/exercise-verdict";
import type { Game } from "../domain/game";
import { retryLesson } from "../domain/retry-teacher";
import { retreat } from "../domain/review-learning";
import { useLearning } from "./learning/contract";
import { summarizeSession } from "../domain/sessionOutcomes";
import { SessionTakeaways } from "./SessionTakeaways";
import { teachingBands } from "../domain/dossier";
import {
  bishopChallenge,
  hintAction,
  hintFor,
  italianWhy,
  openingPrompt,
  gamePrompt,
  safeContext,
  solutionLevel,
  teachingLevel,
} from "../domain/teaching";
import { retryFocus } from "../domain/openingFeedback";
import { lazy, Suspense } from "react";
const CoachPanel = lazy(() => import("./learning/CoachPanel"));
const DossierStep = lazy(() => import("./Dossier").then((m) => ({ default: m.DossierStep })));
import { notationText } from "../domain/notation";
import { useStudyClock } from "./useStudyClock";
import { clock, estimateSeconds } from "../application/duration";
import { OpeningCorrection } from "./OpeningCorrection";
import { useAutoReply } from "./useAutoReply";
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
  Trophy,
  ChevronRight,
  Flag,
  BrainCircuit,
  Zap,
  CalendarClock,
} from "lucide-react";
import { Chess } from "chess.js";
import { Board } from "./Board";
import { RatedBoard, starterScore } from "./PositionMeter";
import { LessonFinish, Stages, lessonStage, type Follow } from "./LessonPath";
import { bookEstimate, matchingCourse } from "../application/lessonPath";
import { coach, type Coaching } from "../domain/coach";
import {
  exploreUrl,
  londonChapter,
  londonDetour,
  londonEffect,
  notation,
  studyUrl,
} from "../application/whiteCourse";
import type { Analysis } from "../domain/analysis";
import type { AtlasLine } from "../domain/eco";
import { MoveClassificationBadge, classNameFor } from "./MoveClassificationBadge";
import { type Lang, type Exercise, type Color, exerciseKey } from "../domain/courses";
import { day, type Study } from "../domain/learning";
import type { Attempt } from "../application/profile";
import { freshAttempt, lessonFrame, submitMove } from "../application/practice";

import type { CourseStep } from "../application/whiteLesson";
import type { Workout } from "../application/training";
import "./practice.css";
import "./coach.css";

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
  firstVisit?: boolean;
  elo: number;
  onSave: (q: Exercise) => void;
  saved: Exercise[];

  session: Session;
  line?: AtlasLine;
  replyText?: string;
  courseStudy?: boolean;
  courseStep?: CourseStep;
  courseCheck?: Coaching["check"];
  endLine?: AtlasLine;
  follow: Follow;
  restart: (session: Session) => void;
  describeAlternative: (q: Exercise, answer: string) => string | undefined;
  report?: Analysis;
  sourceGame?: Game;
  engine?: DecisionSearch;
  cue?: (fen: string, solutions: string[]) => void;
  onSearching?: (v: boolean) => void;
  recentlySeen?: (fen: string, solutions: string[]) => boolean;
  notationLang?: Lang;
  trainOpening?: () => void;
  retry?: (items: Exercise[]) => void;
  loss?: { san: string; depth: number };
  lang: Lang;
  onRecord: (q: Exercise, correct: boolean, assisted: boolean, attempt: Attempt, elapsed: number) => void;
  onDone: () => void;
  onSource: (q: Exercise) => void;
  onSpar: (fen: string, color?: Color) => void;
  minutes: number;
  onMinutes: (n: number) => void;
  study: Study;
  onIndex?: (n: number, attempt: Attempt, elapsed: number, limit?: number) => void;
  onAttempt?: (attempt: Attempt, elapsed: number) => void;
  onTime?: (seconds: number, paused: boolean) => void;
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

export function BoardTools({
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

export function MoveList({ moves, lang }: { moves?: string[]; lang: Lang }) {
  if (!moves || moves.length < 2) return null;
  return (
    <details className="tf-history">
      <summary>{tr(lang)("Move list", "Lista de jugadas")}</summary>
      <p>{moves.join(" ")}</p>
    </details>
  );
}

export function Practice(props: Props) {
  const { lang, onDone } = props;
  const [finished, finish] = useState<Session>();
  const session = finished ?? props.session;
  const stage = lessonStage(session);
  const [position, setPosition] = useState(() => ({
    i: session.start ?? 0,
    seed: session.attempt ?? freshAttempt(),
  }));
  const { i, seed } = position;
  const automatic = seed.autoReply ?? (!!props.courseStudy && session.items[0]?.fen.split(" ")[1] === "b");
  const t = tr(lang);
  const total = session.items.length;
  const q = session.items[i];
  const [started, begin] = useState(
    () =>
      !props.firstVisit ||
      session.mode !== "daily" ||
      !!session.budget ||
      !!session.elapsed ||
      !!session.start ||
      !!seed.hint ||
      !!seed.tries ||
      !!session.paused,
  );
  const interact = started ? undefined : () => begin(true);
  const timer = useStudyClock(
    started && !!q && !(seed.answer && (acceptedMove(seed.verdict) || q.solutions.includes(seed.answer))),
    session.elapsed ?? 0,
    !!session.paused,
    props.onTime,
  );
  const reached = !stage && !!session.budget && timer.seconds >= session.budget;
  const failed = session.items.filter((_, index) => session.missed?.includes(index));
  if (!q) {
    const summary = summarizeSession(session.items, session.evidence, props.study.history);
    const { independent, complete } = summary;
    return (
      <section className="tf-finish" data-lesson={!!stage || undefined}>
        {complete && independent === total ? <Trophy aria-hidden="true" /> : <BookOpen aria-hidden="true" />}
        <h1>
          {complete
            ? t("Session complete", "Sesión completada")
            : t("Session unfinished", "Sesión pendiente")}
        </h1>
        <p>
          {session.mode === "guided"
            ? t("Guided practice", "Práctica guiada")
            : independent + " " + t("unassisted in this session", "sin ayuda en esta sesión")}{" "}
          · {total} {total === 1 ? t("position", "posición") : t("positions", "posiciones")}
        </p>
        <p>
          {t("Active time", "Tiempo activo")} · {clock(session.elapsed ?? 0)}
        </p>
        <SessionTakeaways summary={summary} lang={lang} study={props.study} />
        {complete && stage && (
          <LessonFinish
            session={session}
            line={props.endLine}
            courseStudy={props.courseStudy}
            courseCheck={props.courseCheck}
            replyExplanation={props.courseStep?.finalReply?.why}
            lang={lang}
            follow={props.follow}
            study={props.study}
            onSpar={props.onSpar}
          />
        )}
        {failed.length > 0 && props.retry && (
          <button onClick={() => props.retry?.(failed)}>
            {t("Practice missed positions", "Practicar posiciones falladas")} · {failed.length}
          </button>
        )}
        <button className={!complete ? "primary" : undefined} onClick={() => props.restart(session)}>
          {t("Replay session", "Repetir sesión")}
        </button>
        <button className={!complete || stage ? "plain" : "primary"} onClick={onDone}>
          {t("View progress", "Ver progreso")} <ArrowRight />
        </button>
      </section>
    );
  }
  if (timer.paused)
    return (
      <section className="tf-finish">
        <h1>
          {t("Paused", "En pausa")} · {clock(timer.seconds)}
        </h1>
        <button className="primary" onClick={() => timer.pause(false)}>
          {t("Resume", "Reanudar")}
        </button>
      </section>
    );
  const [en, es] = modes[session.mode];
  return (
    <div className="workout" data-lesson={stage} onPointerDownCapture={interact} onKeyDownCapture={interact}>
      <div className="tf-session">
        <h1>
          <Zap aria-hidden="true" />
          {stage === "apply" ? t("Apply what you learned", "Aplicar lo aprendido") : t(en, es)}
        </h1>
        {stage && (
          <Stages
            stage={stage}
            lang={lang}
            course={props.courseStudy || (!!londonChapter(q.line?.slice(4)) && q.fen.split(" ")[1] === "w")}
          />
        )}
        {session.mode === "daily" && <Minutes {...props} />}
        {!stage && (session.mode === "daily" || session.mode === "mixed") && (
          <button className="plain study-clock" onClick={() => timer.pause(true)}>
            {t("Pause", "Pausar")} · {clock(timer.seconds)}
            {session.budget ? " / " + clock(session.budget) : ""}
          </button>
        )}
        {reached && (
          <small role="status">
            {t("Time reached. Finish this position.", "Tiempo cumplido. Termina esta posición.")}
          </small>
        )}
      </div>
      <Task
        {...props}
        session={{ ...session, elapsed: timer.seconds }}
        i={i}
        q={q}
        automatic={automatic}
        attempt={seed}
        update={(attempt) => setPosition({ i, seed: attempt })}
        next={(index, wins) => {
          const end = reached ? total : index;
          if (end === total)
            finish({
              ...session,
              items: session.items.slice(0, index),
              elapsed: timer.seconds,
              lastSolution: session.attempt?.answer,
            });
          const fresh = { ...freshAttempt(wins), flip: !!stage && seed.flip, autoReply: seed.autoReply };
          setPosition({ i: end, seed: fresh });
          props.onIndex?.(index, fresh, timer.seconds, reached && index < total ? index : undefined);
        }}
      />
    </div>
  );
}

function Step({
  duration,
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
  duration: number;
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
            {due} · ~{clock(duration * due)}
            <small>{dueReason}</small>
          </span>
          <ChevronRight aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function Task({
  elo,
  saved,
  onSave,
  minutes,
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
  attempt,
  update,
  line,
  report,
  engine,
  sourceGame,
  cue,
  recentlySeen,
  onSearching,
  notationLang,
  automatic,
  replyText,
  courseStep,
  trainOpening,
  follow,
  describeAlternative,
  restart,
  due,
  dueReason,
  onDue,
}: Props & {
  automatic: boolean;
  q: Exercise;
  i: number;
  attempt: Attempt;
  update: (attempt: Attempt) => void;
  next: (index: number, wins: number) => void;
}) {
  const t = tr(lang);
  const { hint, answer, flip, remaining, wins } = attempt;
  const timed = session.mode === "timed";
  const guidance = session.mode === "guided";
  const [manual, setManual] = useState<number>();
  const band = useMemo(
    () => teachingLevel(elo, study.history, exerciseKey(q), manual),
    [elo, study.history, q, manual],
  );
  const italian = q.kind === "opening" && bishopChallenge(q.fen, q.solutions[0]);
  const model = guidance && !italian && q.kind !== "game";

  const forced = useMemo(() => new Chess(q.fen).moves().length === 1, [q]);
  const expired = timed && remaining === 0;
  const show = hint >= solutionLevel || expired;
  const explain = model || show;
  const frame = useMemo(
    () => lessonFrame(q, answer, show, explain, attempt.verdict),
    [q, answer, show, explain, attempt.verdict],
  );
  const { success, side } = frame;
  const ply = q.ply ?? 0;
  const exam = !guidance && (session.masteryTest || q.line?.startsWith("deep-"));
  const blind = (q.kind === "game" || exam) && !success && !show;
  const played = report?.moves[ply];
  const best = report?.positions[ply]?.lines[0];
  // An opponent's final move belongs to the same board, not an extra decision.
  const lastShown = !!attempt.replyShown;
  const showLast = (replyShown: boolean) => change({ replyShown });
  const finalReply = success && lastShown ? courseStep?.finalReply : undefined;
  const waiting = success && !lastShown && !!courseStep?.finalReply;
  const shownFen = finalReply?.fen ?? frame.fen;
  const history = line
    ? [...line.moves.slice(0, ply), ...(success ? [answer] : []), ...(finalReply ? [finalReply.san] : [])]
    : frame.moves;
  const chapter =
    side === "w" && (guidance || session.mode === "recall") ? londonChapter(q.line?.slice(4)) : undefined;
  const course = !!chapter || !!courseStep;
  const blackCourse = course && side === "b";
  const opponent = side === "w" ? t("Black · ", "Negras · ") : t("White · ", "Blancas · ");
  // Explanations and scoresheets must use the same piece letters as the prompt.
  // Authored courses follow their language. Daily exercises default to PGN notation.
  const localizedCourse =
    course || q.line?.startsWith("shuffle-") || (line && (guidance || session.mode === "recall"));
  const moveLang = localizedCourse ? lang : (notationLang ?? "en");
  const displayMove = (move: string) => notation(move, moveLang);
  const retry = useMemo(
    () => (q.kind === "game" ? retryLesson(q.fen, success ? answer : q.solutions[0], lang) : undefined),
    [q, success, answer, lang],
  );
  const help = useMemo(() => {
    if (!retry) return hintFor(q.fen, q.solutions[0], hint, lang, band.min);
    if (show) return { text: notationText(retry.why, moveLang) };
    if (hint) return { text: retry.hints[hint - 1], marks: hint === 3 ? [retry.from] : undefined };
  }, [retry, q, hint, lang, band, show, moveLang]);
  // A restored title can contain notation. Only use a known, solution-free prompt on retries.
  const safe = (text: string | undefined) =>
    success || show || model
      ? text
      : q.solutions.reduce<string | undefined>((value, san) => safeContext(value, san), text);
  const detail = blind ? "" : (safe(q.detail[lang]) ?? "");
  const prompt = !blind
    ? (safe(q.title[lang]) ?? t("Find your move", "Busca tu jugada"))
    : loss
      ? t("Find a better move", "Busca una mejora")
      : t("Find your move", "Busca tu jugada");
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
  const [justPlayed, arm] = useState(() => blackCourse && success && !lastShown);
  const [reading, setReading] = useState<number>();
  function detailsChanged(details: HTMLDetailsElement) {
    setReading(details.closest(".tf-response")?.querySelector("details[open]") ? i : undefined);
  }
  const pending = !!(
    automatic &&
    reading !== i &&
    success &&
    justPlayed &&
    (linked || waiting) &&
    !protectedMove &&
    answer === line?.moves[ply]
  );
  const replyDelay = blackCourse ? (guidance ? 3100 : 1000) : guidance ? 5200 : 1900;
  useAutoReply(i, pending, replyDelay, () => {
    if (waiting) showLast(true);
    else if (linked) next(i + 1, wins);
  });
  function change(patch: Partial<Attempt>) {
    const changed = { ...attempt, ...patch };
    update(changed);
    onAttempt?.(changed, session.elapsed ?? 0);
  }
  const tick = useEffectEvent((turn: number) => {
    if (turn === i && !document.hidden && !success && !search.current && remaining > 0)
      change({ remaining: remaining - 1 });
  });
  useEffect(() => {
    if (!timed || success || expired) return;
    const timer = setInterval(() => tick(i), 1000);
    return () => clearInterval(timer);
  }, [success, timed, expired, i]);
  const search = useRef<{ controller: AbortController; index: number; fen: string } | null>(null);
  const [checking, status] = useState<{ index: number; finished: boolean }>();
  const pendingCheck = checking?.index === i && !checking.finished;
  useEffect(() => {
    if (!pendingCheck || !onSearching) return;
    onSearching(true);
    return () => onSearching(false);
  }, [onSearching, pendingCheck]);
  useLayoutEffect(() => {
    const cancel = () => {
      if (search.current?.index === i && search.current.fen === q.fen) {
        search.current.controller.abort();
        search.current = null;
      }
    };
    const suspend = () => {
      if (document.hidden && search.current) {
        cancel();
        status({ index: i, finished: true });
      }
    };
    document.addEventListener("visibilitychange", suspend);
    return () => {
      cancel();
      document.removeEventListener("visibilitychange", suspend);
    };
  }, [i, q.fen]);
  function apply(san: string, verdict: Finding) {
    if (verdict === "unknown" || verdict === "illegal") {
      status({ index: i, finished: true });
      return;
    }
    status(undefined);
    const assisted = attempt.assisted || recentlySeen?.(q.fen, q.solutions);
    const result = submitMove(q, session.mode, { ...attempt, assisted }, san, verdict);
    arm(result.correct);
    update(result.attempt);
    if (result.record) onRecord(q, result.correct, result.assisted, result.attempt, session.elapsed ?? 0);
    else onAttempt?.(result.attempt, session.elapsed ?? 0);
  }
  async function move(san: string) {
    if (success || search.current) return;
    const verdict = immediateVerdict(q, san);
    if (verdict !== "unknown" || !engine) return apply(san, verdict);
    const controller = new AbortController();
    search.current = { controller, index: i, fen: q.fen };
    status({ index: i, finished: false });
    const found = await gradeExercise(q, san, engine, controller.signal, sourceGame);
    if (!controller.signal.aborted && search.current?.controller === controller) {
      search.current = null;
      apply(san, found);
    }
  }
  const context = {
    lang,
    elo,
    fen: q.fen,
    color: side,
    openingId: q.line,
    exerciseId: exerciseKey(q),
    objective: q.objective,
    history: q.order ?? (line?.fens[ply] === q.fen ? line.moves.slice(0, ply) : undefined),
    hidden: success || show ? undefined : q.solutions,
  };
  const result = useLearning(
    "evaluateStudentMove",
    !retry && answer && !show && !hint ? { ...context, move: answer } : undefined,
  ).data;
  const suggestion = useLearning(
    "generateHint",
    !retry && hint && !success && !show ? { ...context, hint } : undefined,
  ).data;
  // A valid deviation must not silently change the target of a recall exercise.
  const accepted = result && (result.verdict === "correct") === success ? result : undefined;
  const validAlternative =
    wrong && (accepted ? accepted.verdict === "alternative" : italian && answer === "Bb5");
  const explanation = retry ? undefined : (suggestion ?? accepted);
  const spanish = italian && wrong && answer === "Bb5";
  const opening = q.kind === "opening" || q.kind === "personal";
  const coaching = useMemo(
    () =>
      q.kind === "opening" || q.kind === "personal"
        ? coach(success ? { ...q, solutions: [answer] } : q, lang)
        : undefined,
    [q, lang, success, answer],
  );
  const alt =
    opening && wrong
      ? (chapter && londonDetour(ply, answer, q.solutions[0], lang)) || describeAlternative(q, answer)
      : undefined;
  const verdictLabel =
    attempt.verdict &&
    {
      lessPrecise: t(
        "A playable idea, but less precise in the engine comparison.",
        "La idea es jugable, aunque la comparación del motor muestra una opción más precisa.",
      ),
      missedMate: t(
        "That move does not give immediate mate. Look at checks and escape squares.",
        "No es mate inmediato. Comprueba los jaques y las escapatorias.",
      ),
      inaccuracy: t("The engine confirms an inaccuracy.", "El motor confirma una imprecisión."),
      mistake: t("The engine confirms a mistake.", "El motor confirma un error."),
      blunder: t("The engine confirms a major error.", "El motor confirma un error grave."),
      good: t(
        "Good alternative after comparing both moves.",
        "Buena alternativa tras comparar ambas jugadas.",
      ),
      equivalent: t("Equivalent line verified by Stockfish.", "Stockfish verificó que es equivalente."),
      solution: "",
      outside: "",
      mate: "",
    }[attempt.verdict];
  const feedback = spanish
    ? t(
        "That’s the Spanish Opening (Ruy López). It targets the knight on c6. Here, try to put pressure on f7 with the bishop.",
        "Es la apertura Española. Atacas el caballo de c6. Aquí queremos presionar f7 con el alfil. Inténtalo otra vez.",
      )
    : opening && wrong
      ? retryFocus(q.fen, answer, q.solutions[0], lang, q.kind === "personal")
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
  const concept =
    opening && q.solutions.length === 1
      ? safe(openingPrompt(q.fen, q.solutions[0], lang, band.min))
      : undefined;
  const question =
    exam && blind
      ? q.applied
        ? t(
            "Which continuation works after your opponent’s last move?",
            "¿Qué continuación funciona tras la última jugada rival?",
          )
        : t("Recall your line at move ", "Recuerda tu línea en la jugada ") +
          Math.floor(ply / 2 + 1) +
          (side === "w" ? "." : "…")
      : q.kind === "game"
        ? (retry?.question ?? gamePrompt(!!loss, lang))
        : opening
          ? (concept ??
            safe(coaching?.goal) ??
            t("Which move fits your plan?", "¿Qué jugada encaja en tu plan?"))
          : detail || t("Find your move", "Busca tu jugada");
  const visual =
    success && guidance
      ? (courseStep?.after ?? (chapter ? londonEffect(answer, lang) : undefined))
      : undefined;
  const bishopSolved = success && italian && answer === "Bc4";
  const localText = success
    ? bishopSolved
      ? italianWhy(lang, band.min)
      : (visual?.why ??
        (blackCourse ? courseStep?.after?.why : undefined) ??
        coaching?.why ??
        notationText(frame.idea?.[lang] ?? question, moveLang))
    : (help?.text ??
      (wrong && !expired
        ? feedback
        : italian
          ? question
          : q.applied && q.solutions.length > 1
            ? t(
                "How would you respond? More than one move works.",
                "¿Cómo responderías? Hay varias jugadas válidas.",
              )
            : (model || (q.applied && !exam)) && coaching
              ? (safe(courseStep?.before ?? chapter?.notes[ply]?.[lang]) ??
                concept ??
                safe(coaching.goal) ??
                question)
              : question));
  const text = retry && success ? notationText(retry.why, moveLang) : (explanation?.summary ?? localText);
  const correction = retry && wrong && !show && played?.san === answer ? retreat(played)?.[lang] : undefined;
  const orientation = flip ? (side === "w" ? "b" : "w") : side;
  const marks = explanation?.squares ?? (success ? (retry?.support ?? coaching?.marks) : help?.marks);
  const detailed =
    !finalReply &&
    coaching &&
    (success || model) &&
    (line || q.kind === "personal") &&
    answer === q.solutions[0] &&
    !q.applied
      ? q.hint[lang]
      : undefined;
  const memory = study.memory[exerciseKey(q)];
  const total = session.items.length;
  const queue = session.items.slice(i + 1, i + 3);
  const finishedBoard = useMemo(() => success && new Chess(shownFen).isGameOver(), [success, shownFen]);
  const changeOfPlan = useMemo(() => {
    if (!q.applied || !line || !ply || !success) return;
    return coach({ ...q, fen: line.fens[ply - 1], solutions: [line.moves[ply - 1]] }, lang).why;
  }, [line, q, success, lang, ply]);
  const [en, es] = labels[q.kind];
  return (
    <>
      <div className="tf-board" data-blind={blind || undefined}>
        <RatedBoard
          fen={shownFen}
          color={orientation}
          lang={lang}
          estimate={blind ? undefined : (bookEstimate(shownFen, line) ?? starterScore(shownFen))}
          score={
            !blind && report && (!success || played?.san === answer)
              ? report.positions[ply + Number(success)]
              : undefined
          }
          active={!blind && (!q.line?.startsWith("eco-") || !!line)}
        >
          <Board
            lang={lang}
            fen={shownFen}
            marks={
              bishopSolved && !finalReply
                ? ["c4", "d5", "e6", "f7"]
                : guidance && success
                  ? (finalReply?.marks ?? visual?.marks ?? marks)?.slice(0, band.marks)
                  : (finalReply?.marks ?? visual?.marks ?? marks)
            }
            color={orientation}
            onMove={success || pendingCheck ? undefined : move}
            last={finalReply?.uci ?? frame.last}
            arrows={
              finalReply
                ? finalReply.arrows
                : (explanation?.arrows?.map((a) => a.from + a.to) ?? visual?.arrows ?? frame.arrows)
            }
            feedback={
              answer && !finalReply && !validAlternative
                ? { move: answer, kind: success ? "correct" : "retry" }
                : undefined
            }
          />
        </RatedBoard>
        <BoardTools
          lang={lang}
          side={side}
          solved={success}
          moves={history?.map(displayMove)}
          flip={() => change({ flip: !flip })}
        />
      </div>
      {/* Keep the board mounted across turns so the reply has a real starting position. */}
      <section key={i + q.fen} className="task">
        <Step
          duration={estimateSeconds({ study })}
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
          <h2>
            {chapter
              ? guidance
                ? chapter.title[lang]
                : chapter.recall[lang]
              : guidance && courseStep
                ? (safe(courseStep.title) ?? prompt)
                : prompt}
          </h2>
          <p>
            {course && !protectedMove
              ? blackCourse
                ? t("Black", "Negras")
                : t("White", "Blancas")
              : notationText(detail, moveLang)}
          </p>
        </div>
        <div className="tf-response">
          {model && !success && !wrong && !hint && course && (
            <p className="lesson-purpose">
              <strong>
                {ply
                  ? opponent + displayMove(line?.moves[ply - 1] ?? chapter?.moves[ply - 1] ?? "")
                  : t("Main idea", "Idea principal")}
              </strong>{" "}
              {courseStep?.context ?? (ply ? chapter?.notes[ply - 1]?.[lang] : chapter?.plan[lang])}
            </p>
          )}
          <div
            aria-live="polite"
            aria-atomic="true"
            className="coach-message"
            data-status={
              success
                ? "success"
                : validAlternative
                  ? "alternative"
                  : wrong && !hint
                    ? "other"
                    : hint
                      ? "hint"
                      : "prompt"
            }
          >
            <div key={answer + "-" + hint}>
              <strong
                className={
                  "tf-cue" +
                  (validAlternative
                    ? " alternative"
                    : wrong && !hint && !expired
                      ? " negative"
                      : success || model
                        ? " tf-right"
                        : "")
                }
              >
                {finalReply ? (
                  opponent + displayMove(finalReply.san)
                ) : success ? (
                  <>
                    <Check aria-hidden="true" />
                    {displayMove(answer)} · {t("Correct", "Correcto")}
                    {forced
                      ? t(" · Only legal move", " · Única jugada legal")
                      : answer !== q.solutions[0] && t(" · Also valid", " · También válida")}
                  </>
                ) : expired ? (
                  t("Time’s up · play the move", "Tiempo agotado · juega la respuesta")
                ) : show ? (
                  t("Play this move", "Juega esta opción")
                ) : hint ? (
                  t("Hint ", "Pista ") + hint + " / 4"
                ) : validAlternative ? (
                  displayMove(answer) + " · " + t("Valid alternative", "Alternativa válida")
                ) : wrong ? (
                  displayMove(answer) + " · " + t("Try again", "Vuelve a intentarlo")
                ) : model ? (
                  t("Play ", "Juega ") + q.solutions.map(displayMove).join(" / ")
                ) : (
                  t("Your move", "Tu turno")
                )}
              </strong>

              <p className={text.length > 55 ? "tf-instruction tf-long" : "tf-instruction"}>
                {finalReply?.why ?? (show && !success ? q.solutions.map(displayMove).join(" / ") : text)}
              </p>
              {retry && wrong && !show && (correction || hint > 0) && (
                <small>{[correction, hint > 0 && feedback].filter(Boolean).join(" ")}</small>
              )}
              {show && !success && (
                <small>
                  {help?.text ?? coaching?.why ?? notationText(frame.idea?.[lang] ?? "", moveLang)}
                </small>
              )}
            </div>
          </div>
          {checking?.index === i && (
            <p role="status">
              {checking.finished
                ? t(
                    "Not enough evidence to grade this move. It does not count as a miss.",
                    "Faltan pruebas para calificar esta jugada. No cuenta como fallo.",
                  )
                : t("Checking your alternative with Stockfish…", "Comprobando tu alternativa con Stockfish…")}
            </p>
          )}
          {answer && verdictLabel && <small role="status">{verdictLabel}</small>}
          {success && attempt.assisted && (
            <small>
              {t(
                "Assisted practice · try later without help",
                "Práctica con ayuda · repítela más tarde sin pistas",
              )}
            </small>
          )}
          <div className="taskActions">
            {success ? (
              <button className="primary" onClick={() => (waiting ? showLast(true) : next(i + 1, wins))}>
                {!waiting && i + 1 === total ? t("Finish", "Terminar") : t("Continue", "Continuar")}{" "}
                <ArrowRight />
              </button>
            ) : (
              <>
                <button
                  className="hint"
                  disabled={show || pendingCheck}
                  onClick={() => {
                    cue?.(q.fen, q.solutions);
                    change({ hint: model ? solutionLevel : hint + 1, assisted: true });
                  }}
                >
                  <Lightbulb />
                  {model
                    ? t("Show arrow", "Ver flecha")
                    : retry && hint === 2
                      ? t("Show origin", "Ver origen")
                      : hintAction(hint, lang)}
                </button>
                {retry && wrong && (
                  <button type="button" onClick={() => change({ answer: "", hint: 0 })}>
                    {t("Retry", "Reintentar")}
                  </button>
                )}
                {!course && (
                  <button onClick={() => next(i + 1, wins)}>
                    {t("Skip", "Saltar")} <SkipForward />
                  </button>
                )}
              </>
            )}
          </div>
          {session.mode === "daily" && (
            <small className="daily-reason">
              {memory && +memory.card.dueAt <= Date.now()
                ? t("Scheduled review", "Repaso programado")
                : q.source
                  ? t("From your games", "De tus partidas")
                  : q.line?.startsWith("eco-")
                    ? t("Your opening plan", "Tu plan de aperturas")
                    : q.kind === "opening"
                      ? t("Opening fundamentals", "Fundamentos de apertura")
                      : t("Daily challenge", "Reto diario")}
              {" · "}
              {t("Today", "Hoy")}{" "}
              {clock(
                study.history
                  .filter((a) => day(a.at) === day(Date.now()))
                  .reduce((n, a) => n + (a.activeSeconds ?? 0), 0),
              )}{" "}
              / {minutes} min
            </small>
          )}
          {success && !finalReply && (
            <Suspense fallback={null}>
              <CoachPanel
                key={q.fen}
                lang={lang}
                fen={q.fen}
                color={side}
                elo={elo}
                move={answer}
                objective={text}
                openingId={q.line}
                evaluation={report?.positions[ply]}
                notationLang={moveLang}
                history={context.history}
              />
            </Suspense>
          )}
          {wrong && opening && (
            <div role="status">
              <OpeningCorrection
                reveal={show || model}
                notationLang={moveLang}
                lang={lang}
                fen={q.fen}
                played={answer}
                expected={q.solutions[0]}
                context={accepted?.detail ?? alt}
                retry={() => change({ answer: "", hint: 0 })}
                save={() => onSave(q)}
                saved={saved.some((item) => exerciseKey(item) === exerciseKey(q))}
              />
            </div>
          )}
          {guidance && success && !q.correction && line && answer === line.moves[ply] && (
            <Suspense fallback={null}>
              <DossierStep
                onReading={detailsChanged}
                key={line.id + "-" + ply}
                line={line}
                ply={ply}
                lang={lang}
                elo={band.min}
              />
            </Suspense>
          )}
          {(waiting || linked) && success && !automatic && !protectedMove && (
            <p className="lesson-continue">
              {side === "w"
                ? t("Continue to see Black’s reply.", "Al continuar, las negras responden automáticamente.")
                : t("Continue to see White’s reply.", "Al continuar, las blancas responden automáticamente.")}
            </p>
          )}
          {session.mode === "daily" &&
            q.kind === "opening" &&
            (q.line?.startsWith("eco-") || matchingCourse(q)) && (
              <button className="learn-opening" onClick={() => follow("guided", [q])}>
                <BookOpen aria-hidden="true" />
                {t("Learn this opening", "Aprender esta apertura")}
                <ChevronRight aria-hidden="true" />
              </button>
            )}
          {changeOfPlan && line && (
            <div className="change-of-plan">
              <strong>
                {t("Their idea", "La idea del rival")} · {displayMove(line.moves[ply - 1])}
              </strong>
              <p>{changeOfPlan}</p>
            </div>
          )}
          {line && (
            <div className="lesson-tools">
              {(linked || waiting) && !protectedMove && (!course || blackCourse) && (
                <label className="auto-reply">
                  <input
                    type="checkbox"
                    checked={automatic}
                    onChange={(e) => {
                      change({ autoReply: e.target.checked });
                      arm(success);
                    }}
                  />
                  {blackCourse
                    ? t("Automatic White moves", "Respuesta automática de las blancas")
                    : t("Automatic reply", "Respuesta automática")}
                  {pending && !blackCourse && " · " + displayMove(line.moves[ply + 1])}
                </label>
              )}
              {guidance && (
                <a href={studyUrl(line.id, side)}>
                  {t("See the main idea and moves", "Ver la idea y las jugadas desde el inicio")}
                </a>
              )}
              {replyText && safe(replyText) && ply > 0 && !course && (
                <details
                  onToggle={(e) => {
                    detailsChanged(e.currentTarget);
                  }}
                >
                  <summary>
                    {t("Opponent", "Rival")} · {displayMove(line.moves[ply - 1])}
                  </summary>
                  <p>{notationText(replyText, moveLang)}</p>
                </details>
              )}
              {sequence && success && !following && (
                <a href={exploreUrl(line, side)}>
                  {t("Replay the full line", "Reproducir la línea completa")}
                </a>
              )}
              {returnToSource && (
                <small>{t("Back on the historical line.", "De vuelta en la línea histórica.")}</small>
              )}
              {protectedMove && (success || show) && (
                <p>
                  {t("The historical move", "La jugada histórica")} {displayMove(line.moves[ply])}{" "}
                  {t("was weaker. Practise the correction.", "era inferior. Practica la corrección.")}
                  {following &&
                    t(
                      " The next exercise returns to the original position after the historical move.",
                      " El siguiente ejercicio retoma la partida original después de esa jugada.",
                    )}
                </p>
              )}
              <div className="row">
                <button
                  disabled={i === 0}
                  onClick={() => {
                    next(i - 1, Math.max(0, wins - 1));
                  }}
                >
                  {t("Previous position", "Posición anterior")}
                </button>
                <button
                  onClick={() => {
                    restart(session);
                  }}
                >
                  {t("Replay line", "Repetir variante")}
                </button>
                {success && (
                  <button
                    onClick={() => {
                      if (finalReply) {
                        arm(false);
                        showLast(false);
                        return;
                      }
                      const a = { ...attempt, answer: "", hint: 0, tries: Math.max(1, attempt.tries) };
                      update(a);
                      onAttempt?.(a, session.elapsed ?? 0);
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
                {t("Original", "Original")} · {displayMove(played.san)} ·{" "}
                {played.classification && classNameFor(played.classification, lang)}
              </strong>
              <p>
                {t("Your retry", "Tu reintento")} · {displayMove(answer)} · {t("Recommended", "Recomendada")}{" "}
                · {displayMove(best.san)}
              </p>
              <p>{notationText(played.explanation[lang], notationLang ?? "en")}</p>
              {played.tactical && <p>{notationText(played.tactical[lang], notationLang ?? "en")}</p>}
              <small>
                {t("Expected score loss", "Pérdida esperada")} · {played.loss} pp{" "}
                {played.cpLoss !== undefined ? " · " + played.cpLoss + " cp" : ""}
              </small>
              <strong>
                {t("Recommended line", "Línea recomendada")} ·{" "}
                {best.pv.slice(0, 6).map(displayMove).join(" ")}
              </strong>
              {trainOpening && (
                <button onClick={trainOpening}>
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
          {(detailed || (show && !success)) && (
            <details
              onToggle={(e) => {
                detailsChanged(e.currentTarget);
              }}
            >
              <summary>{t("Full explanation", "Explicación completa")}</summary>
              <p>{detailed ?? text}</p>
            </details>
          )}
          {opening && (
            <details className="lesson-level" onToggle={(e) => detailsChanged(e.currentTarget)}>
              <summary>
                {t("Explanation level", "Nivel de explicación")} · {band.label}
              </summary>
              <label>
                {t("For this session", "En esta sesión")}
                <select
                  value={manual ?? ""}
                  onChange={(e) => setManual(e.target.value === "" ? undefined : Number(e.target.value))}
                >
                  <option value="">{t("Automatic · rating and recall", "Automático · Elo y memoria")}</option>
                  {teachingBands.map((b) => (
                    <option key={b.min} value={b.min}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </label>
            </details>
          )}
          <MoveList moves={history?.map(displayMove)} lang={lang} />
          <small className="tf-context">
            {t(en, es)} · {prompt} · {detail}
          </small>
        </div>
        {course ? null : queue.length > 0 ? (
          <aside className="tf-queue">
            <h3>{t("Up next", "A continuación")}</h3>
            {queue.map((item, offset) => {
              const [a, b, Badge] = labels[item.kind];
              // Descriptions belong to future boards. Checking them against
              // the *current* solution cannot hide a future answer.
              const numbered = sequence || !guidance;
              return (
                <button
                  key={exerciseKey(item) + item.line + item.source}
                  onClick={() => next(i + offset + 1, wins)}
                >
                  <Badge aria-hidden="true" />
                  <span>
                    {numbered
                      ? t("Decision ", "Decisión ") + (i + offset + 2)
                      : (safe(item.title[lang]) ?? t(a, b))}
                    <small>
                      {sequence && guidance && !protectedMove
                        ? coach(item, lang).goal
                        : numbered
                          ? item.ply === undefined
                            ? t(a, b)
                            : t("Move ", "Jugada ") + (Math.floor(item.ply / 2) + 1)
                          : t(a, b) + (safe(item.detail[lang]) ? " · " + item.detail[lang] : "")}
                    </small>
                  </span>
                  <ChevronRight aria-hidden="true" />
                </button>
              );
            })}
          </aside>
        ) : finishedBoard ? null : (
          <button className="tf-spar-link" onClick={() => onSpar(shownFen, side)}>
            <Swords />
            {t("Play from here", "Jugar desde aquí")}
          </button>
        )}
      </section>
    </>
  );
}
