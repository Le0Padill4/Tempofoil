import { Chess } from "chess.js";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, Lightbulb } from "lucide-react";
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
  findCourse,
  rememberCourse,
  studyMistakes,
  progressFor,
  transitionAt,
} from "../application/deep-course";
import type { Color, Exercise } from "../domain/courses";
import { type AtlasLine, positionKey } from "../domain/eco";
import { nextBranch, replayTrack, trainingQuestion, type Pack } from "../domain/deep-study";
import { review } from "../domain/learning";
import { formatLesson, explainMove } from "../domain/understanding";
import { retryFocus, contrastMoves } from "../domain/openingFeedback";
import { hintFor } from "../domain/teaching";
import { pieceHint } from "../domain/coach";
import { notation } from "../domain/notation";
import { loadPack, edition, offlinePacks } from "../infrastructure/study-packs";
import { exact, lessonLine } from "../infrastructure/eco";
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
  const [state, set] = useState(() => openCourse(id, side, edition, raw, findCourse(p, id, side), action));
  const [paused, pause] = useState(state.paused ?? !!action);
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
  const end = ply >= moves.length;
  const current = moves[ply],
    previous = moves[ply - 1];
  const fen = current?.before ?? route.last;
  const historical = !!steps[ply]?.[4];
  const own = current?.color === side && !historical;
  const compare = mode === "compare",
    applied = mode === "transition";
  const guided = mode === "learn" || compare;
  const step = steps[ply];
  const note = notes[ply];
  const question = current && trainingQuestion(id, ply, moves, step, note, applied);
  const correct = question?.solutions.includes(answer);
  const alternative = !!correct && answer !== current.san;
  const trial = !!answer && !correct;
  const visible = historical || guided || correct || hint === 4 || end;
  const num = (m: string, i: number) => numbered(m, i, nl);
  const next = question?.solutions.includes(current?.san) ? current.san : question?.solutions[0];
  const expected = next ? new Chess(fen).move(next) : undefined;
  const cue =
    !visible && own && hint && expected
      ? hint === 2
        ? pieceHint(expected.piece, lang)
        : hintFor(fen, expected.san, hint === 3 ? 2 : 1, lang, p.elo)?.text
      : undefined;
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
    ? exact([...moves.slice(0, ply).map((m) => m.san), answer]).find((l) => l.moves.length === ply + 1)
    : undefined;
  const display = (text: string) => formatLesson(text, lang, nl);
  const position = correct ? new Chess(fen).move(answer).after : fen;
  const historicalAttempt = trial && rescue && raw.rescue?.at === ply && raw.steps[ply][0] === answer;
  const candidate = (historicalAttempt ? raw.steps[ply] : step)?.[3].find(([m]) => m === answer);
  const divergent =
    correct &&
    alternative &&
    explainMove({ fen, san: answer, elo: p.elo, continuation: candidate?.slice(2) as string[] });
  const automatic = !end && !historical && !own && !compare && !paused;
  const critical = !!raw.rescue && !rescue && raw.rescue.at === ply;
  const sourceEnd = line.moves.length;
  const paths = course.lines;
  const family = (state.family && lessonLine(state.family)) || line;
  const random = (pool = paths) => nextBranch(pool, family, side, state.visited ?? []);
  const modes: { id: Mode; label: string }[] = [
    { id: "learn", label: t("Learn", "Aprender") },
    { id: "recall", label: t("Practice", "Practicar") },
    { id: "compare", label: t("Variations", "Variantes") },
    { id: "transition", label: t("Middlegame", "Medio juego") },
  ];
  function save(changes: Partial<Cursor>, grade?: boolean) {
    if (action && location.hash.endsWith("/" + action))
      history.replaceState(history.state, "", courseUrl(id, side));
    const nextState = { ...state, ...changes, at: Date.now() };
    const track = nextState.rescue === rescue ? moves : replayTrack(raw, nextState.rescue).moves;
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
        ? review(p.study, exercise, grade, state.assisted || !!state.tries || !!hint, Date.now())
        : undefined;
    if (record && (hint || changes.hint)) record.history[record.history.length - 1].hinted = true;
    change({ ...rememberCourse(p, nextState), ...(record ? { study: record } : {}) });
  }
  function jump(index: number, stop = false) {
    pause(stop);
    save({ paused: stop, ply: index, done: index >= moves.length, ...freshDecision });
  }
  function switchMode(m: Mode) {
    const fix = !!raw.rescue && m !== "learn" && m !== "compare";
    const trail = replayTrack(raw, fix);
    const index =
      m === "transition"
        ? transitionAt(trail, sourceEnd, side)
        : m === "compare"
          ? Math.min(ply, raw.steps.length)
          : 0;
    pause(false);
    save({ paused: false, mode: m, rescue: fix, start: index, ply: index, done: false, ...freshDecision });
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
    const right = question.solutions.includes(san);
    if (guided && right) {
      jump(ply + 1);
      return;
    }
    save(
      { answer: san, tries: state.tries + Number(!right) },
      guided || (state.tries > 0 && !right) ? undefined : right,
    );
  }
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  useAutoReply(ply, automatic || (!!correct && !alternative), correct ? 1800 : guided ? 3200 : 800, () =>
    jump(ply + 1),
  );
  const known = step?.[3][0][1];
  const estimate = correct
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
        <button className="primary" onClick={() => jump(ply + 1)}>
          {correct || !own || solution
            ? t("Continue", "Continuar")
            : t("Show ", "Mostrar ") + num(current.san, ply)}
          <ChevronRight size={18} />
        </button>
      );
    return (
      <button onClick={() => save({ hint: Math.min(4, hint + 1), assisted: true })}>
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
  const canShuffle = !!nextBranch(paths, family, side, [], () => 0);
  const board = (
    <Board
      fen={position}
      color={perspective}
      lang={lang}
      last={correct ? new Chess(fen).move(answer).lan : previous?.lan}
      marks={correct ? [] : guided ? note?.highlight : hint >= 3 && expected ? [expected.from] : []}
      arrows={
        current && !correct && (guided || hint === 4)
          ? [guided ? current.lan : (expected?.lan ?? current.lan)]
          : []
      }
      onMove={own && !correct && !compare ? play : undefined}
    />
  );
  return (
    <section className="ds" data-ply={ply}>
      <header>
        <a href="#openings" aria-label={t("Openings", "Aperturas")}>
          <ChevronLeft />
        </a>
        <h1 title={!visible ? undefined : fullTitle}>{!visible ? course[lang] : fullTitle}</h1>
        <a href={courseUrl(id, side === "w" ? "b" : "w")}>
          {side === "w" ? t("White", "Blancas") : t("Black", "Negras")}
        </a>
      </header>
      <div className="ds-board">
        {visible ? (
          <RatedBoard fen={position} color={perspective} lang={lang} estimate={estimate} active={false}>
            {board}
          </RatedBoard>
        ) : (
          board
        )}
      </div>
      <div className="ds-lead">
        <div className="ds-status">
          <strong>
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
            {ply} / {moves.length}
          </span>
        </div>
        <progress value={ply} max={moves.length} />
        <div className="ds-actions">
          <button
            aria-label={t("Previous position", "Posición anterior")}
            disabled={!ply}
            onClick={() => jump(ply - 1, true)}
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
          {trial && (
            <p>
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
                    : t("Outside this line. Try again.", "Se aparta de esta línea. Inténtalo de nuevo.")}
            </p>
          )}
          {advice && visible && (
            <p>
              {display(advice[lang].brief)} {contrastMoves(fen, answer, next, lang, nl)}
            </p>
          )}
          {trial && !visible && (!other || historicalAttempt) && <p>{retryFocus(fen, answer, next, lang)}</p>}
          {trial && !visible && candidate?.[2] && (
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
              <small>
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
              <p>{display((solution || divergent || annotated || note)[lang].brief)}</p>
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
            <p>
              {cue ??
                (applied
                  ? t(
                      "How would you continue? Check threats and pawn breaks.",
                      "¿Cómo continuarías? Comprueba las amenazas y posibles rupturas.",
                    )
                  : t("Play the next move from memory.", "Juega de memoria la siguiente jugada."))}
            </p>
          ) : (
            <p>{t("Watch the reply.", "Observa la respuesta.")}</p>
          )}
        </div>
      </div>
      <div className="ds-tools">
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
        <button aria-pressed={!!state.flipped} onClick={() => save({ flipped: !state.flipped })}>
          {t("Flip board", "Girar tablero")}
        </button>
        <a href="#packages">{t("Offline lessons", "Lecciones sin conexión")}</a>
      </div>
    </section>
  );
}
