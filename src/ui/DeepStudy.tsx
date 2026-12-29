import { Chess } from "chess.js";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Lightbulb,
  Play,
  FastForward,
  CornerUpLeft,
  CheckCircle2,
  Compass,
  AlertTriangle,
  Target,
  Pause,
  BookOpen,
} from "lucide-react";
import type { Base } from "./Setup";
import { tr } from "./Practice";
import { Board } from "./Board";
import { RatedBoard } from "./PositionMeter";
import { useAutoReply } from "./useAutoReply";
import { StudyGuide, StudyNotes, StudyBranches, courseUrl, origin } from "./StudyNotes";
import { studyUrl, numbered } from "../application/whiteCourse";
import {
  type Cursor,
  type Mode,
  freshDecision,
  openCourse,
  interruptedStep,
  navigationBookmark,
  rememberCourse,
  studyMistakes,
  progressFor,
  transitionAt,
} from "../application/deep-course";
import type { Color, Exercise } from "../domain/courses";
import { type AtlasLine, positionKey } from "../domain/eco";
import { nextBranch, replayTrack, trainingQuestion, type Pack } from "../domain/deep-study";
import { plans } from "../domain/middlegame";
import { notationText } from "../domain/notation";
import { review } from "../domain/learning";
import { recordCue, sawAnswer } from "../application/grade-exercise";
import { immediateVerdict } from "../domain/exercise-verdict";
import { formatLesson, explainMove } from "../domain/understanding";
import { retryFocus, contrastMoves } from "../domain/openingFeedback";
import { lessonCoach } from "../domain/lesson-coach";
import { demonstration, decisions, lessonGrade, motifName } from "../domain/lesson-activities";
import { type Playback, PlanPlayer, PersonalExamples, LessonBlocks } from "./LessonPanels";
import { EngineReply } from "./OpeningCorrection";
import { classNameFor } from "./MoveClassificationBadge";
import { notation } from "../domain/notation";
import { loadPack, edition, offlinePacks } from "../infrastructure/study-packs";
import { exact, lessonLine, lookup } from "../infrastructure/eco";
import { bookFor } from "../infrastructure/whiteBook";
import "./deep-study.css";

type Props = Base & {
  id: string;
  side: Color;
  action?: string;
  start: (items: Exercise[], mode: "recall") => void;
};
export default function DeepStudy(props: Props) {
  const { id, p } = props;
  const t = tr(p.lang);
  const [data, update] = useState<Pack>();
  const [failure, set] = useState(false);
  const [retry, again] = useState(0);
  const line = lessonLine(id);
  useEffect(() => {
    let active = true;
    loadPack(id, retry > 0)
      .then((pack) => {
        if (active) update(pack);
      })
      .catch(() => {
        if (active) set(true);
      });
    return () => {
      active = false;
    };
  }, [id, retry]);
  if (!line || failure)
    return (
      <section className="stack">
        <h1>{t("Lesson unavailable", "Lección no disponible")}</h1>
        <p>
          {t(
            "Check your connection or download the pack to study offline.",
            "Comprueba la conexión o descarga el paquete para estudiar sin red.",
          )}
        </p>
        <button
          onClick={() => {
            set(false);
            again(retry + 1);
          }}
        >
          {t("Retry", "Reintentar")}
        </button>
        <a href="#packages">{t("Downloads", "Descargas")}</a>
        {line && <a href={studyUrl(id, props.side)}>{t("Short course", "Curso breve")}</a>}
      </section>
    );
  if (!data) return <p role="status">{t("Preparing board…", "Preparando el tablero…")}</p>;
  return <Lesson {...props} data={data} line={line} />;
}
function Lesson({
  id,
  p,
  change,
  go,
  side,
  action,
  start,
  line,
  data,
}: Props & { line: AtlasLine; data: Pack }) {
  const lang = p.lang;
  const nl = p.notationLang ?? lang;
  const t = tr(lang);
  const raw = data.lines[id];
  const [visit] = useState(() =>
    interruptedStep(p, id, side, edition, raw, action, history.state?.studyStep),
  );
  const [state, set] = useState(visit.state);
  const [paused, pause] = useState(state.mode === "learn" || state.mode === "compare" || !!state.paused);
  const [plan, show] = useState<Playback>();
  const [layer, read] = useState<0 | 1 | 2>(0);
  const [holding, hold] = useState(false);
  const [notice, warn] = useState(false);
  const returnHere = state.returnTo;
  const path = "#path/" + id + "/" + side;
  const { mode, ply, hint, answer, rescue } = state;
  const route = useMemo(() => replayTrack(raw, rescue), [raw, rescue]);
  const { moves, notes, steps } = route;
  const course = bookFor(side).family(line);
  const progress = useMemo(() => progressFor(p, id, side), [p, id, side]);
  const misses = useMemo(
    () =>
      studyMistakes(
        p,
        moves.map((m) => m.before),
        id,
        side,
      ),
    [p, moves, id, side],
  );
  const activity = mode === "challenge" || mode === "tactics" || mode === "model" ? mode : undefined;
  const tasks = useMemo(() => (activity ? decisions(route, side, activity) : []), [route, side, activity]);
  const taskIndex = tasks.findIndex((q) => q.ply === ply);
  const task = tasks[taskIndex];
  const end = ply >= moves.length;
  const current = moves[ply],
    previous = moves[ply - 1];
  const fen = current?.before ?? route.last;
  const historical = !!steps[ply]?.[4];
  const own = current?.color === side && !historical;
  const compare = mode === "compare",
    applied = mode === "transition" || mode === "tactics" || mode === "model";
  const guided = mode === "learn" || compare;
  const step = steps[ply];
  const note = notes[ply];
  const question = current && trainingQuestion(id, ply, moves, step, note, applied);
  const accepts = (san: string) =>
    question?.solutions.includes(san) ||
    (applied && san.endsWith("#") && immediateVerdict(question, san) === "mate");
  const correct = !!answer && accepts(answer);
  const alternative = !!correct && answer !== current.san;
  const trial = !!answer && !correct;
  const visible = historical || guided || correct || hint === 4 || end;
  const num = (m: string, i: number) => numbered(m, i, nl);
  const next =
    task && question.solutions.includes(task.best)
      ? task.best
      : question?.solutions.includes(current?.san)
        ? current.san
        : question?.solutions[0];
  const focus = correct ? answer : next;
  const expected = next ? new Chess(fen).move(next) : undefined;
  const coach = useMemo(
    () => (current ? lessonCoach(route, ply, line.name, lang, focus) : undefined),
    [current, route, ply, line.name, lang, focus],
  );
  const cue = own && hint && coach ? coach.hints[hint - 1] : undefined;
  const correction =
    applied && expected && expected.san !== current.san
      ? explainMove({
          fen,
          san: expected.san,
          elo: p.elo,
          continuation: step[3].find(([m]) => m === expected.san)?.slice(2) as string[],
        })
      : undefined;
  const solution = !correct && hint === 4 ? correction : undefined;
  const perspective = state.flipped ? (side === "w" ? "b" : "w") : side;
  const advice = trial && visible && explainMove({ fen, san: answer, elo: p.elo });
  const other = trial
    ? (exact([...moves.slice(0, ply).map((m) => m.san), answer]).find((l) => l.moves.length === ply + 1) ??
      lookup(new Chess(fen).move(answer).after))
    : undefined;
  const grade = answer && step ? lessonGrade(step, answer) : undefined;
  const risky = grade === "blunder" || grade === "miss" || grade === "mistake" || grade === "inaccuracy";
  const frame = plan?.frames[plan.index];
  const display = (text: string) => formatLesson(text, lang, nl);
  const historicalAttempt = trial && rescue && raw.rescue?.at === ply && raw.steps[ply][0] === answer;
  const tip =
    trial && !visible
      ? display(
          other && !historicalAttempt
            ? explainMove({ fen, san: answer, elo: p.elo })[lang].brief
            : retryFocus(fen, answer, next, lang),
        )
      : "";
  const safeTip =
    expected && (tip.includes(expected.to) || tip.includes(notation(expected.san, nl))) ? "" : tip;
  const position = frame?.move.after ?? (correct ? new Chess(fen).move(answer).after : fen);
  const candidate = (historicalAttempt ? raw.steps[ply] : step)?.[3].find(([m]) => m === answer);
  const automatic = !end && !historical && !compare && !paused && (guided ? !trial : !own);
  const fast = (mode === "recall" && !returnHere) || mode === "random" || mode === "transition";
  const critical = !!raw.rescue && !rescue && raw.rescue.at === ply;
  const sourceEnd = line.moves.length;
  const paths = course.lines;
  const family = (state.family && lessonLine(state.family)) || line;
  const random = (pool = paths) => nextBranch(pool, family, side, state.visited ?? []);
  const modes: { id: Mode; label: string }[] = [
    { id: "learn", label: t("Learn", "Aprender") },
    { id: "recall", label: t("Practice", "Practicar") },
    { id: "compare", label: t("Variations", "Variantes") },
    { id: "challenge", label: t("Challenges", "Retos guiados") },
    { id: "tactics", label: t("Thematic tactics", "Táctica temática") },
    { id: "model", label: t("Model game", "Partida modelo") },
    { id: "transition", label: t("Middlegame", "Medio juego") },
  ];
  function save(changes: Partial<Cursor>, grade?: boolean) {
    if (action && location.hash.endsWith("/" + action))
      history.replaceState(history.state, "", courseUrl(id, side));
    const now = Date.now();
    const nextState = { ...state, ...changes, at: Math.max(state.at + 1, now) };
    const track = nextState.rescue === rescue ? moves : replayTrack(raw, nextState.rescue).moves;
    const shown = track[nextState.ply];
    const prompted = nextState.mode === "learn" || nextState.mode === "compare" || nextState.hint > 0;
    const viewed = new Set(state.viewed);
    if ((nextState.mode === "learn" || nextState.mode === "compare") && track[nextState.ply])
      viewed.add(nextState.ply);
    nextState.viewed = [...viewed];
    nextState.signature = track
      .slice(0, nextState.ply + 1)
      .map((m) => m.lan)
      .join(" ");
    set(nextState);
    const exercise = correction
      ? { ...question, detail: { es: correction.es.brief, en: correction.en.brief } }
      : question;
    const record =
      grade !== undefined && exercise
        ? review(
            p.study,
            exercise,
            grade,
            state.assisted || !!hint || sawAnswer(p.cues, exercise.fen, now, exercise.solutions),
            now,
          )
        : undefined;
    if (record && (hint || changes.hint)) record.history[record.history.length - 1].hinted = true;
    try {
      history.replaceState({ ...history.state, studyStep: navigationBookmark(p, nextState, !!record) }, "");
    } catch {
      // Safari can throttle replaceState. The durable save must still proceed.
    }
    change({
      ...rememberCourse(p, nextState),
      ...(record ? { study: record } : {}),
      ...(shown && prompted ? { cues: recordCue(p.cues, shown.before, now, [shown.san]) } : {}),
    });
  }
  function jump(index: number, stop = false) {
    const wait = stop || (guided && paused);
    pause(wait);
    hold(false);
    read(0);
    save({ paused: wait, ply: index, done: index >= moves.length, ...freshDecision });
  }
  function continueLesson() {
    if (activity && taskIndex >= 0) jump(tasks[taskIndex + 1]?.ply ?? moves.length);
    else jump(ply + 1);
  }
  function switchMode(m: Mode, here = false) {
    const fix = !!raw.rescue && m !== "learn" && m !== "compare";
    const trail = replayTrack(raw, fix);
    const offset = fix && !rescue && raw.rescue ? Math.min(ply, raw.rescue.at) : ply;
    const list =
      m === "challenge" || m === "tactics" || m === "model" ? decisions(trail, side, m) : undefined;
    const index = list
      ? list[0]?.ply
      : here
        ? offset
        : m === "transition"
          ? transitionAt(trail, sourceEnd, side)
          : m === "compare"
            ? Math.min(ply, raw.steps.length - 1)
            : 0;
    if (index === undefined) {
      warn(true);
      return;
    }
    warn(false);
    read(0);
    hold(false);
    const stop = m === "learn" || m === "compare";
    pause(stop);
    save({
      paused: stop,
      mode: m,
      rescue: fix,
      start: index,
      ply: index,
      done: false,
      ...freshDecision,
      assisted: here && guided && own,
      returnTo: returnHere ?? (here || m === "compare" ? state : undefined),
    });
  }
  function goBack() {
    if (!returnHere) return;
    pause(true);
    read(0);
    hold(false);
    save({ ...returnHere, paused: true, flipped: returnHere.flipped, returnTo: undefined });
  }
  async function explore() {
    if (!other) return;
    const href = location.href;
    try {
      const target = (await loadPack(other.id)).lines[other.id];
      if (href !== location.href) return;
      const trail = replayTrack(target, false);
      const i = trail.moves.findIndex((m) => positionKey(m.before) === positionKey(fen) && m.san === answer);
      const start = i === -1 ? other.moves.length - 1 : i;
      show({
        frames: demonstration(trail, start),
        index: 0,
        paused: true,
        branch: { route: trail, line: other },
      });
    } catch {
      report(true);
    }
  }
  const [loading, wait] = useState(false);
  const [unavailable, report] = useState(false);
  async function shuffle() {
    if (loading) return;
    wait(true);
    report(false);
    const href = location.href;
    const pick = async (local: boolean) => {
      const ids = local ? new Set((await offlinePacks()).flatMap((p) => p.lines)) : undefined;
      const result = random(ids ? paths.filter((l) => ids.has(l.id) || !!data.lines[l.id]) : paths);
      if (!result) throw Error("unavailable");
      const { chosen, visited } = result;
      const target = (await loadPack(chosen.id)).lines[chosen.id];
      if (href !== location.href) return;
      const selection = {
        ...openCourse(chosen.id, side, edition, target),
        mode: "random" as const,
        rescue: !!target.rescue,
        family: family.id,
        visited,
      };
      change(rememberCourse(p, selection));
      if (chosen.id === id) {
        set(selection);
        pause(false);
        window.scrollTo(0, 0);
      } else go(courseUrl(chosen.id, side).slice(1));
    };
    try {
      await pick(!navigator.onLine);
    } catch {
      try {
        await pick(true);
      } catch {
        report(true);
      }
    } finally {
      wait(false);
    }
  }
  function play(san: string) {
    if (!own || correct || compare) return;
    const right = accepts(san);
    // Outside the supplied MultiPV we cannot assert the move is weak.
    // Exact recall remains a test of remembering the requested sequence.
    const uncertain =
      applied &&
      !right &&
      !step[3].some(([candidate]) => candidate === san) &&
      immediateVerdict(question, san) === "unknown";
    pause(!right || guided);
    save(
      { answer: san, tries: state.tries + Number(!right), paused: !right || guided },
      guided || uncertain || state.tries > 0 ? undefined : right,
    );
  }
  // Record only frames the learner actually watched, including after a pause.
  const rememberFrame = useEffectEvent((before: string, move: string) => {
    change({ cues: recordCue(p.cues, before, Date.now(), [move]) });
  });
  useEffect(() => {
    if (frame) rememberFrame(frame.move.before, frame.move.san);
  }, [frame]);
  const rememberVisit = useEffectEvent(() => save({}, visit.grade && own ? !!correct : undefined));
  useEffect(() => {
    window.scrollTo(0, 0);
    rememberVisit();
  }, []);
  useAutoReply(
    ply,
    !plan && !holding && (automatic || (!!correct && fast && !alternative)),
    correct && fast ? 1050 : guided ? 3200 : 750,
    continueLesson,
  );
  useAutoReply(plan?.index ?? 0, !!plan && !plan.paused && plan.index + 1 < plan.frames.length, 1900, () => {
    if (plan) show({ ...plan, index: plan.index + 1 });
  });
  const known = step?.[3][0][1];
  const estimate = frame
    ? undefined
    : correct
      ? candidate && candidate[1] * (ply % 2 ? -1 : 1)
      : known === undefined
        ? undefined
        : known * (ply % 2 ? -1 : 1);
  const turn = historical
    ? t("Historical move", "Jugada histórica")
    : own
      ? t("Your turn", "Tu turno")
      : t("Opponent", "Rival");
  const primary = () => {
    if (end)
      return (
        <button
          className="primary"
          onClick={() => (mode === "random" ? shuffle() : switchMode(guided ? "recall" : "compare"))}
        >
          {mode === "random"
            ? t("Another reply", "Otra respuesta")
            : guided
              ? t("Practice", "Practicar")
              : t("Variations", "Variantes")}
        </button>
      );
    if (visible || !own)
      return (
        <button className="primary" onClick={continueLesson}>
          {activity && (taskIndex + 1) % 10 === 0 && taskIndex + 1 < tasks.length
            ? t("Next block", "Siguiente bloque")
            : correct || guided || hint === 4
              ? t("Next", "Siguiente")
              : !own
                ? t("Continue", "Continuar")
                : t("Show ", "Mostrar ") + num(current.san, ply)}
          <ChevronRight size={18} />
        </button>
      );
    return (
      <button className="primary" onClick={() => save({ hint: Math.min(4, hint + 1), assisted: true })}>
        <Lightbulb size={18} />
        {hint < 3 ? t("Hint", "Pista") : t("Solution", "Solución")}
      </button>
    );
  };
  const annotated =
    step &&
    (p.elo < 950 || p.elo >= 1600) &&
    guided &&
    explainMove({
      fen,
      san: step[0],
      elo: p.elo,
      history: moves.slice(0, ply).map((m) => m.san),
      continuation: moves.slice(ply + 1, ply + 6).map((m) => m.san),
      opening: line.name,
    });
  const fullTitle = lang === "es" ? line.nameEs : line.name;
  const label = course.main.id === id ? course[lang] : fullTitle;
  const canShuffle = !!nextBranch(paths, family, side, [], () => 0);
  const board = (
    <Board
      fen={position}
      color={perspective}
      lang={lang}
      last={frame?.move.lan ?? (correct ? new Chess(fen).move(answer).lan : previous?.lan)}
      feedback={!plan && correct ? { move: answer, kind: "correct" } : undefined}
      marks={
        frame
          ? frame.targets
          : correct
            ? alternative
              ? []
              : coach?.highlight
            : guided
              ? (coach?.highlight ?? note?.highlight)
              : hint >= 3 && expected
                ? [expected.from]
                : []
      }
      arrows={
        frame
          ? frame.targets.map((s) => frame.move.to + s)
          : current && !correct && (guided || hint === 4)
            ? [guided ? current.lan : (expected?.lan ?? current.lan)]
            : []
      }
      onMove={!plan && own && !correct && !compare ? play : undefined}
    />
  );
  return (
    <section className="ds" data-ply={ply} data-mode={mode}>
      <header>
        <a href="#openings" aria-label={t("Openings", "Aperturas")}>
          <ChevronLeft />
        </a>
        <h1 title={!visible ? undefined : fullTitle}>
          {!visible
            ? mode === "random"
              ? t("Random practice", "Práctica al azar")
              : t("Your challenge", "Tu desafío")
            : plan?.branch
              ? lang === "es"
                ? plan.branch.line.nameEs
                : plan.branch.line.name
              : label}
        </h1>
        <a href={courseUrl(id, side === "w" ? "b" : "w")}>
          {side === "w" ? t("White", "Blancas") : t("Black", "Negras")}
        </a>
      </header>
      <div className="ds-board">
        <RatedBoard
          blind={!visible || !!plan}
          fen={position}
          color={perspective}
          lang={lang}
          estimate={estimate}
          active={false}
        >
          {board}
        </RatedBoard>
      </div>
      <div className="ds-lead">
        {plan ? (
          <PlanPlayer
            plan={plan}
            set={show}
            route={plan.branch?.route ?? route}
            line={plan.branch?.line ?? line}
            p={p}
          />
        ) : (
          <>
            <div className="ds-status">
              <strong>
                {correct ? <CheckCircle2 size={18} /> : <Target size={18} />}
                {end ? t("Line complete", "Línea terminada") : correct ? t("Correct", "Correcto") : turn}
              </strong>
              <span>
                {correct
                  ? num(answer, ply)
                  : current && visible
                    ? num(solution && expected ? expected.san : current.san, ply)
                    : previous
                      ? num(previous.san, ply - 1)
                      : t("Start", "Inicio")}
              </span>
              <span>
                {activity && taskIndex >= 0
                  ? taskIndex + 1 + " / " + tasks.length
                  : ply + " / " + moves.length}
              </span>
            </div>
            <progress
              value={activity && taskIndex >= 0 ? taskIndex + Number(correct) : ply + Number(correct)}
              max={activity && taskIndex >= 0 ? tasks.length : moves.length}
            />
            <div className="ds-actions">
              <button
                aria-label={t("Previous position", "Posición anterior")}
                disabled={activity ? !taskIndex && !end : !ply}
                onClick={() =>
                  jump(
                    activity ? ((end ? tasks.at(-1)?.ply : tasks[taskIndex - 1]?.ply) ?? 0) : ply - 1,
                    true,
                  )
                }
              >
                <ChevronLeft />
              </button>
              {primary()}
              {automatic ? (
                <button
                  onClick={() => {
                    pause(true);
                    save({ paused: true });
                  }}
                >
                  {t("Pause", "Pausa")}
                </button>
              ) : (
                <button aria-label={t("Restart", "Reiniciar")} onClick={() => jump(state.start)}>
                  <RotateCcw size={18} />
                </button>
              )}
            </div>
            <div className="ds-why" aria-live="polite">
              {guided && ply === 0 && !correct && coach?.plan && (
                <details className="ds-intro">
                  <summary>{t("Understand the opening", "Entender la apertura")}</summary>
                  <p>{display(coach.plan)}</p>
                  <StudyGuide {...{ p, line, color: side }} />
                </details>
              )}
              {task && (
                <small>
                  {t("Block", "Bloque")} {1 + Math.floor(taskIndex / 10)} ·{" "}
                  {task.motif && (!correct || answer === task.best)
                    ? motifName(task.motif, lang)
                    : mode === "model"
                      ? t("Teaching example", "Ejemplo educativo")
                      : t("Recall the plan", "Reconstruye el plan")}
                </small>
              )}
              {trial && (
                <div className="ds-feedback" data-tone={risky || historicalAttempt ? "risk" : "other"}>
                  <p>
                    {risky || historicalAttempt ? <AlertTriangle size={16} /> : <Compass size={16} />}
                    <b>
                      {notation(answer, nl)} ·{" "}
                      {other ? (lang === "es" ? other.nameEs : other.name) : t("Legal move", "Jugada legal")}
                    </b>
                    .{" "}
                    {historicalAttempt || other?.warnings[ply]
                      ? t(
                          "A historical risk. Try a safer move.",
                          "Esa línea histórica tiene riesgos. Busca una opción más segura.",
                        )
                      : risky && grade
                        ? classNameFor(grade, lang) + " · " + t("Try again.", "Vuelve a intentarlo.")
                        : other
                          ? t(
                              "A valid alternative. Try the selected line.",
                              "Es una alternativa válida. Intenta recordar la línea elegida.",
                            )
                          : applied
                            ? t(
                                "Outside the verified choices. Try again.",
                                "Queda fuera de las opciones verificadas. Intenta otra vez.",
                              )
                            : t(
                                "Outside this line. Try again.",
                                "Se aparta de esta línea. Inténtalo de nuevo.",
                              )}
                  </p>
                  {other && !historicalAttempt && (
                    <button onClick={explore}>{t("Explore alternative", "Explorar alternativa")}</button>
                  )}
                  <button onClick={() => save({ answer: "" })}>{t("Retry", "Reintentar")}</button>
                </div>
              )}
              {trial && visible && next && (
                <EngineReply
                  key={fen + answer}
                  fen={fen}
                  played={answer}
                  expected={next}
                  lang={lang}
                  notationLang={nl}
                  ply={ply}
                />
              )}
              {advice && visible && (
                <p>
                  {display(advice[lang].brief)} {contrastMoves(fen, answer, next, lang, nl)}
                </p>
              )}
              {safeTip && <p>{safeTip}</p>}
              {trial && !visible && historicalAttempt && candidate?.[2] && (
                <p>
                  {t("Check the reply ", "Calcula la respuesta ")}
                  {num(candidate[2], ply + 1)}.
                </p>
              )}
              {end ? (
                <p>
                  {route.stop === "mate"
                    ? t("Checkmate.", "Jaque mate.")
                    : route.stop
                      ? t("Draw.", "Tablas.")
                      : t(
                          "Replay the transition or try another move order.",
                          "Repite la transición o prueba otro orden de jugadas.",
                        )}{" "}
                  {display(notes.at(-1)?.[lang].brief ?? "")}
                </p>
              ) : visible ? (
                <>
                  <small className="ds-origin">
                    {origin(solution || alternative ? "engine" : step[2], lang)}
                    {ply >= sourceEnd && " · " + t("Educational continuation", "Continuación educativa")}
                  </small>
                  {historical && step[4] && (
                    <p>
                      {t("For context only. Stockfish prefers ", "Solo como referencia. Stockfish prefiere ")}
                      {num(step[4][0], ply)} · {t("depth", "profundidad")} {step[1]}
                    </p>
                  )}
                  {critical && (
                    <p>
                      <b>
                        {t(
                          "Historical risk. Compare the correction before memorizing.",
                          "Riesgo en esta línea histórica. Compara la corrección antes de memorizar.",
                        )}
                      </b>
                    </p>
                  )}
                  {coach && (
                    <>
                      <p className="ds-copy">{display([coach.brief, coach.why, coach.deep][layer])}</p>
                      {correct && grade === "best" && (
                        <small>
                          {t("Stockfish top choice", "Primera opción de Stockfish")} ·{" "}
                          {t("depth", "profundidad")} {step[1]}
                        </small>
                      )}
                      <div className="ds-layers">
                        {[
                          t("Brief explanation", "Explicación breve"),
                          t("Why?", "¿Por qué?"),
                          t("Deep analysis", "Análisis profundo"),
                        ].map((text, i) => (
                          <button
                            key={text}
                            aria-pressed={layer === i}
                            onClick={() => {
                              read(i as 0 | 1 | 2);
                              hold(true);
                            }}
                          >
                            {text}
                          </button>
                        ))}
                      </div>
                      {layer === 2 && <p>{display(coach.plan)}</p>}
                    </>
                  )}
                  {(alternative || solution) && (
                    <small>
                      {t(
                        "Supported alternative. Continue on the reference line.",
                        "Alternativa respaldada. Al continuar se retoma la línea de referencia.",
                      )}
                    </small>
                  )}
                  {critical && (
                    <button onClick={() => save({ rescue: true, ...freshDecision })}>
                      {t("See the correction", "Ver la corrección")}
                    </button>
                  )}
                </>
              ) : own ? (
                <p>{display(cue || coach?.question || "")}</p>
              ) : (
                <p>{t("Watch the reply.", "Observa la respuesta.")}</p>
              )}
            </div>
            <div className="ds-quick">
              {visible && current && (
                <button
                  onClick={() => {
                    hold(true);
                    show({
                      frames: demonstration(route, ply, 5, focus),
                      index: 0,
                      paused: false,
                      engine: focus !== current.san,
                    });
                  }}
                >
                  <Play size={16} />
                  {t("See the plan", "Ver el plan")}
                </button>
              )}
              {guided && current && (
                <button onClick={() => switchMode("recall", true)}>
                  <Target size={16} />
                  {t("Practice here", "Practicar aquí")}
                </button>
              )}
              {guided && !compare && !end && (
                <button
                  aria-label={
                    paused
                      ? t("Autoplay", "Reproducción automática")
                      : t("Stop autoplay", "Detener reproducción")
                  }
                  onClick={() => {
                    pause(!paused);
                    hold(false);
                    save({ paused: !paused });
                  }}
                >
                  {paused ? <FastForward size={18} /> : <Pause size={18} />}
                </button>
              )}
              {returnHere && (
                <button onClick={goBack}>
                  <CornerUpLeft size={16} />
                  {t("Return to my position", "Volver a mi posición")}
                </button>
              )}
            </div>
          </>
        )}
      </div>
      <div className="ds-tools" hidden={!!plan}>
        {state.parent && lessonLine(state.parent) && (
          <a href={courseUrl(state.parent, side)}>
            <CornerUpLeft size={18} />
            {t("Return to my lesson", "Volver a mi lección")}
          </a>
        )}
        {((mode === "transition" && visible) || end) && (
          <details open>
            <summary>{t("Your next objective", "Tu siguiente objetivo")}</summary>
            {plans(position, lang).map((s) => (
              <p key={s}>{notationText(s, nl)}</p>
            ))}
            <p>{display(coach?.plan ?? notes.at(-1)?.[lang].remember ?? "")}</p>
          </details>
        )}
        <div className="ds-modes">
          {modes.map((m) => (
            <button key={m.id} aria-pressed={mode === m.id} onClick={() => switchMode(m.id)}>
              {m.label}
            </button>
          ))}
          {canShuffle && (
            <button aria-pressed={mode === "random"} disabled={loading} onClick={shuffle}>
              {t("Random replies", "Respuestas aleatorias")}
            </button>
          )}
          {misses.length ? (
            <button onClick={() => start(misses, "recall")}>
              {t("My mistakes", "Mis errores")} · {misses.length}
            </button>
          ) : (
            <a href="#insights">{t("My mistakes", "Mis errores")}</a>
          )}
        </div>
        {notice && (
          <p role="status">
            {t(
              "No verified tactic in this line for your color. Try another variation.",
              "No hay una táctica verificada para tu color en esta línea. Prueba otra variante.",
            )}
          </p>
        )}
        {activity && <LessonBlocks items={tasks} ply={ply} jump={jump} lang={lang} />}
        {mode === "model" && <PersonalExamples {...{ p, line, side, start }} />}
        {unavailable && (
          <p role="alert">
            {t(
              "No other reply downloaded. Save more packs or reconnect.",
              "No tienes otra respuesta descargada. Guarda más paquetes o vuelve a conectarte.",
            )}
          </p>
        )}
        {rescue && (
          <small>
            {t(
              "Practice follows the correction at the critical decision.",
              "En la decisión crítica practicarás la corrección.",
            )}
          </small>
        )}
        {compare && <StudyBranches {...{ p, line, color: side, fen }} />}
        {(guided || end) && (
          <>
            <details>
              <summary>{t("Move list", "Jugadas")}</summary>
              <div className="ds-list">
                {moves.map((m, i) => (
                  <button
                    key={m.before}
                    aria-current={i === ply ? "step" : undefined}
                    onClick={() => jump(i, true)}
                  >
                    {num(m.san, i)}
                  </button>
                ))}
              </div>
            </details>
            {step && (
              <StudyNotes
                key={fen}
                {...{ step, note: annotated || note, p, ply, fen, people: data.human[positionKey(fen)] }}
              />
            )}
            <StudyGuide {...{ p, line, color: side }} />
          </>
        )}
        <small>
          {progress.passed} {t("decisions recalled", "decisiones recordadas")} · {progress.due}{" "}
          {t("due", "por repasar")}
        </small>
        <details>
          <summary>
            <BookOpen size={16} /> {t("My learning", "Mi aprendizaje")}
          </summary>
          <p>
            {t("Viewed", "Visto")} · {state.viewed?.length ?? 0} / {moves.length}
          </p>
          <p>
            {t("Practiced", "Practicadas")} · {progress.practiced} · {t("With help", "Con ayuda")} ·{" "}
            {progress.assisted}
          </p>
          <p>
            {t("Unaided", "Sin ayuda")} · {progress.passed} · {t("Mastered", "Dominadas")} ·{" "}
            {progress.mastered}
          </p>
        </details>
        <div className="ds-quick">
          <a href={path + "/review"}>{t("Review", "Repasar")}</a>
          <a href={path + "/test"}>{t("Mastery test", "Prueba de dominio")}</a>
          <button onClick={() => switchMode("learn")}>{t("From the start", "Desde el inicio")}</button>
        </div>
        <button aria-pressed={!!state.flipped} onClick={() => save({ flipped: !state.flipped })}>
          {t("Flip board", "Girar tablero")}
        </button>
        <a href="#packages">{t("Offline lessons", "Lecciones sin conexión")}</a>
      </div>
    </section>
  );
}
