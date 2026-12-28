import { Chess, type Color } from "chess.js";
import { replay } from "../domain/courses";
import { nextMoment, strongestLoss, keyMoments, trainable, variation } from "../application/game-review";
import {
  ArrowRightLeft,
  ListPlus,
  StepForward,
  Check,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Eye,
  EyeOff,
  GitBranch,
  Pause,
  Play,
  RotateCcw,
  Square,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CLASSIFIER_VERSION,
  accuracy,
  PRESETS,
  type Analysis,
  type Assessment,
  type Evaluation,
  type Settings,
} from "../domain/analysis";
import type { Game } from "../domain/game";
import type { Engine } from "../infrastructure/engine";
import { Board } from "./Board";
import { RatedBoard } from "./PositionMeter";
import { notation as renderSan } from "../domain/notation";
import { ReviewGraph } from "./ReviewGraph";
import { ReviewDecision, scoreText } from "./ReviewDecision";
import { reviewFrame, type ReviewStage } from "../application/game-review";
import "./analysis.css";
import { MoveClassificationBadge as Badge, classNameFor } from "./MoveClassificationBadge";
import { AutoPlay, Classes, Player, TheoryPanel, type TheoryActions } from "./ReviewTools";
import type { Lang } from "../domain/courses";
import { lookup, continuations, exact } from "../infrastructure/eco";
import { theory } from "../application/theory";

import type { PersonalLine } from "../domain/repertoire";
import { firstUnprepared } from "../domain/repertoire-lab";
interface Props {
  lines?: PersonalLine[];
  actions: TheoryActions;
  busy?: (v: boolean) => void;
  game: Game;
  analysis?: Analysis;
  settings: Settings;
  engine: Engine;
  lang: "en" | "es";
  onAnalysis: (a: Analysis) => boolean;
  saved: (number | undefined)[];
  onSave: (m: Assessment) => void;
  onPractice: (m: Assessment) => void;
  onSpar: (fen: string) => void;
  bookmarks: number[];
  onBookmark: (ply: number) => void;
  initialPly?: number;
  notationLang?: Lang;
}
type Translate = (en: string, es: string) => string;
type Branch = { ply: number; moves: string[] };

function gradeText(grade: Assessment["grade"], t: Translate) {
  return {
    optimal: t("Optimal", "Óptima"),
    sound: t("Sound", "Sólida"),
    forced: t("Forced", "Forzada"),
    uncertain: t("Uncertain", "Incierta"),
    slip: t("Slip", "Imprecisión"),
    mistake: t("Mistake", "Error"),
    major: t("Major error", "Error grave"),
  }[grade];
}
function label(fen: string, san: string) {
  const fields = fen.split(" ");
  return fields[5] + (fields[1] === "w" ? ". " : "… ") + san;
}
function download(name: string, data: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function annotated(game: Game, analysis: Analysis, t: Translate) {
  const board = new Chess(game.fen);
  board.header(
    "White",
    game.white.replace(/["\\\r\n]/g, ""),
    "Black",
    game.black.replace(/["\\\r\n]/g, ""),
    "Result",
    game.result,
    "Event",
    "Tempofoil",
  );
  analysis.moves.forEach((m, i) => {
    board.move(m.san);
    const after = analysis.positions[i + 1];
    const scoreTag =
      after.mate === 0
        ? ""
        : ` [%eval ${after.mate === undefined ? (after.cp / 100).toFixed(2) : `#${after.mate}`}]`;
    board.setComment(
      `${gradeText(m.grade, t)} • ${t("Engine", "Motor")} ${m.best} • ${t("Depth", "Profundidad")} ${m.depth}${scoreTag}`,
    );
  });
  return board.pgn({ maxWidth: 80 });
}
function controlsLabel(settings: Settings) {
  return `D${settings.depth} · ${settings.timeMs} ms · ${settings.multiPV} PV`;
}
function ReviewSettings({
  value,
  onChange,
  t,
}: {
  value: Settings;
  onChange: (s: Settings) => void;
  t: Translate;
}) {
  const names = {
    quick: t("Quick", "Rápido"),
    standard: t("Standard", "Estándar"),
    deep: t("Deep", "Profundo"),
  };
  return (
    <details className="rv-details">
      <summary>
        {t("Search", "Búsqueda")} · {controlsLabel(value)}
      </summary>
      <div className="row">
        {Object.entries(PRESETS).map(([key, preset]) => (
          <button
            type="button"
            key={key}
            aria-pressed={controlsLabel(value) === controlsLabel(preset)}
            onClick={() => onChange(preset)}
          >
            {names[key as keyof typeof names]}
          </button>
        ))}
      </div>
      <div className="rv-options">
        <label>
          {t("Depth", "Profundidad")}
          <select value={value.depth} onChange={(e) => onChange({ ...value, depth: Number(e.target.value) })}>
            {Array.from({ length: 22 }, (_, i) => i + 1).map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label>
          ms
          <select
            value={value.timeMs}
            onChange={(e) => onChange({ ...value, timeMs: Number(e.target.value) })}
          >
            {Array.from(new Set([50, 150, 300, 650, 1200, 2400, 5000, value.timeMs]))
              .sort((a, b) => a - b)
              .map((d) => (
                <option key={d}>{d}</option>
              ))}
          </select>
        </label>
        <label>
          {t("Lines", "Líneas")}
          <select
            value={value.multiPV}
            onChange={(e) => onChange({ ...value, multiPV: Number(e.target.value) })}
          >
            {[1, 2, 3].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="muted">
        {t(
          "Time per search. A move may need two searches. Depth below 5 receives no grade.",
          "Tiempo por búsqueda. Una jugada puede requerir dos búsquedas. Sin nota por debajo de profundidad 5.",
        )}
      </p>
    </details>
  );
}

function Overview({
  notationLang,
  report,
  color,
  onGo,
  t,
}: {
  notationLang: Lang;
  report: Analysis;
  color: Color;
  onGo: (ply: number) => void;
  t: Translate;
}) {
  const phases = {
    opening: t("Opening", "Apertura"),
    middlegame: t("Middlegame", "Medio juego"),
    endgame: t("Endgame", "Final"),
  };
  const own = report.moves.filter((m) => m.color === color);
  const turns = keyMoments(report, color)
    .sort((a, b) => b.loss - a.loss)
    .slice(0, 4);
  return (
    <div className="panel stack">
      <div className="rv-pair">
        <strong>{t("Move precision", "Precisión de jugadas")}</strong>
        <span className="muted">
          {t("Target depth", "Profundidad objetivo")} {report.settings.depth}
        </span>
      </div>
      <div className="rv-two">
        {(["w", "b"] as const).map((c) => (
          <div key={c}>
            {c === "w" ? t("White", "Blancas") : t("Black", "Negras")} {c === color ? t("(you)", "(tú)") : ""}
            <b>
              {report.accuracy[c] ?? "—"}
              {report.accuracy[c] !== null ? "%" : ""}
            </b>
          </div>
        ))}
      </div>
      <div className="rv-options">
        {Object.entries(phases).map(([key, name]) => {
          const pct = accuracy(
            own.filter((m) => m.phase === key),
            color,
          );
          return (
            <div key={key}>
              <small>{name}</small>
              <br />
              <b>{pct === null ? "—" : `${pct}%`}</b>
            </div>
          );
        })}
      </div>
      <details>
        <summary>{t("How to read this score", "Cómo interpretar la puntuación")}</summary>
        <p>
          {t(
            "Your phase scores use only your moves. We compare the played move and engine alternatives at equal depth. Larger losses weigh more. Forced and uncertain turns do not count. A short search can miss tactics. This is not a rating.",
            "Las fases incluyen solo tus jugadas. Comparamos las opciones del motor y la jugada real a igual profundidad. Los errores grandes pesan más. Excluimos jugadas forzadas e inciertas. Una búsqueda corta puede omitir tácticas. No es una puntuación Elo.",
          )}
        </p>
      </details>
      <strong>{t("Your turning points", "Tus momentos decisivos")}</strong>
      {turns.length ? (
        turns.map((m) => (
          <button className="rv-pair" type="button" key={m.ply} onClick={() => onGo(m.ply - 1)}>
            <b>{label(m.fen, renderSan(m.san, notationLang))}</b>
            <span>
              {gradeText(m.grade, t)} · −{m.loss}
            </span>
          </button>
        ))
      ) : (
        <p className="muted">
          {t("No clear losses found at this depth.", "No se detectaron pérdidas claras a esta profundidad.")}
        </p>
      )}
    </div>
  );
}

export default function AnalysisView(props: Props) {
  return <Review key={props.game.id} {...props} />;
}
function Review({
  lines = [],
  actions,
  busy,
  game,
  analysis,
  settings,
  engine,
  lang,
  onAnalysis,
  onPractice,
  onSave,
  saved,
  onSpar,
  bookmarks,
  onBookmark,
  initialPly,
  notationLang = "en",
}: Props) {
  const t: Translate = (en, es) => (lang === "en" ? en : es);
  const [color, setColor] = useState<Color>(game.color);
  const outside = useMemo(() => firstUnprepared(game, lines), [game, lines]);
  const [ply, setPly] = useState(
    Math.min(game.moves.length, Math.max(0, Number.isInteger(initialPly) ? (initialPly ?? 0) : 0)),
  );
  const [section, tab] = useState<"overview" | "review" | "analysis">("review");
  const san = (s: string) => renderSan(s, notationLang);
  const [stage, selectStage] = useState<ReviewStage>("before");
  const [compared, setCompared] = useState<number>();
  const [auto, play] = useState(false);
  const [ink, annotate] = useState<string[]>([]);
  const [drawing, draw] = useState(false);
  const arrow = (uci: string) =>
    annotate((old) => (old.includes(uci) ? old.filter((x) => x !== uci) : [...old.slice(-7), uci]));
  const [params, setParams] = useState(settings);
  const [arrows, setArrows] = useState(true);
  const [status, setStatus] = useState<"idle" | "review" | "paused" | "branch" | "failed">("idle");
  const [progress, setProgress] = useState(0);
  const task = useRef<AbortController | null>(null);
  const [variations, setVariations] = useState<Branch[]>([]);
  const [line, setLine] = useState<string[]>([]);
  const [lineScore, setLineScore] = useState<{ fen: string; score: Evaluation }>();
  const running = status === "review" || status === "branch";
  const revision = useRef(0);
  const branchTask = useRef<AbortController | null>(null);
  const rail = useRef<HTMLElement>(null);
  const notation = useRef<HTMLDivElement>(null);
  const [partial, preview] = useState<Evaluation[]>([]);
  const main = useMemo(() => replay(game.moves, game.fen), [game]);
  const root = ply ? main[ply - 1].after : game.fen;
  const branch = !!line.length;
  const move = branch ? undefined : analysis?.moves[ply];
  const loaded = branch ? undefined : (analysis?.positions[ply] ?? partial[ply]);
  const decision = move && section === "review" ? move : undefined;
  const frame = useMemo(
    () => (decision && loaded ? reviewFrame(decision, loaded, stage) : undefined),
    [decision, loaded, stage],
  );
  // A solution diverges at this decision. Do not append the recorded replies to it.
  const previewing = stage === "solution" && !!frame?.move;
  const sheetMoves = previewing ? main.slice(0, ply + 1) : main;
  const originalScore = useMemo(
    () =>
      frame?.move && decision && loaded
        ? stage === "played"
          ? frame.score
          : reviewFrame(decision, loaded, "played")?.score
        : undefined,
    [frame, decision, stage, loaded],
  );
  const path = useMemo(() => (frame?.move ? [frame.move.san] : line), [frame, line]);
  const { fen, last, finished } = useMemo(
    () => variation(root, path, main[ply - 1]?.lan),
    [root, path, main, ply],
  );
  const visibleScore = branch
    ? lineScore?.fen === fen
      ? lineScore.score
      : undefined
    : frame?.move
      ? frame.score
      : loaded;
  const cursor = frame?.index ?? ply;
  const historyMoves = useMemo(() => [...main.slice(0, ply), ...replay(path, root)], [main, ply, path, root]);
  const recognition = useMemo(
    () => theory(historyMoves, game.fen, { lookup, continuations, exact }),
    [historyMoves, game.fen],
  );
  const opening = recognition.last;
  const mark = branch ? undefined : frame ? frame.mark : analysis?.moves[ply - 1]?.classification;
  const moment = analysis && !branch ? nextMoment(analysis, game.color, ply) : undefined;
  const canTrain = useMemo(
    () => trainable(move, root, game.moves[ply], loaded),
    [move, root, game, ply, loaded],
  );
  const isSaved = saved.includes(ply);
  const first = visibleScore?.lines[0];
  const marker = bookmarks.includes(cursor);
  const go = useCallback(
    (index: number, path: string[] = []) => {
      revision.current++;
      selectStage("before");
      annotate([]);
      if (branchTask.current) {
        branchTask.current.abort();
        branchTask.current = null;
        setStatus("idle");
      }
      setPly(Math.min(game.moves.length, Math.max(0, index)));
      setLine(path);
      setLineScore(undefined);
    },
    [game.moves.length],
  );
  useEffect(() => {
    if (!auto) return;
    if (branch || ply >= main.length) {
      play(false);
      return;
    }
    const timer = setTimeout(() => go(ply + 1), 1350);
    return () => clearTimeout(timer);
  }, [auto, branch, ply, main.length, go]);
  useEffect(() => {
    busy?.(running);
    return () => busy?.(false);
  }, [running, busy]);
  const jump = (index: number, path?: string[]) => {
    go(index, path);
    if (window.scrollY > 80) window.scrollTo(0, 0);
  };
  useEffect(() => {
    // Scrubbing updates this history entry; Back always returns to the list.
    if (location.hash.split("/")[1] === game.id)
      history.replaceState(history.state, "", "#analysis/" + game.id + "/" + ply);
    const list = rail.current;
    const current = list?.querySelector<HTMLElement>("[aria-current]");
    if (list && current) list.scrollLeft = current.offsetLeft - (list.clientWidth - current.clientWidth) / 2;
    const sheet = notation.current;
    const active = sheet?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (sheet && active) sheet.scrollTop = active.offsetTop - (sheet.clientHeight - active.clientHeight) / 2;
  }, [ply, game.id]);
  useEffect(() => () => task.current?.abort(), []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (
        e.target instanceof HTMLElement &&
        e.target.closest("input,select,textarea,[contenteditable=true],.chess,[role=dialog]")
      )
        return;
      if (e.key === "ArrowLeft") {
        if (line.length) go(ply, line.slice(0, -1));
        else go(cursor - 1);
      } else if (e.key === "ArrowRight") go(ply + 1);
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [ply, cursor, go, line]);
  function stop(pause: boolean) {
    const current = task.current;
    task.current = null;
    current?.abort();
    setStatus(pause ? "paused" : "idle");
    if (!pause) {
      setProgress(0);
      preview([]);
      branchTask.current = null;
    }
  }
  async function run(single: boolean) {
    const controller = new AbortController();
    const anchor = revision.current;
    task.current?.abort();
    task.current = controller;
    if (single) branchTask.current = controller;
    else if (status !== "paused") preview([]);
    setStatus(single ? "branch" : "review");
    try {
      if (single) {
        const score = await engine.position(fen, params, controller.signal);
        if (controller.signal.aborted) return;
        setLineScore({ fen, score });
      } else {
        const result = await engine.analyze(
          game.fen,
          game.moves,
          params,
          (n, _total, result) => {
            if (controller.signal.aborted) return;
            setProgress(n);
            if (result && !analysis)
              preview((prev) => {
                const next = prev.slice();
                next[n - 1] = result;
                return next;
              });
          },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        const focus = strongestLoss(result, game.color);
        if (onAnalysis(result) !== false && anchor === revision.current && !branch) {
          go(focus ? focus.ply - 1 : ply);
          window.scrollTo(0, 0);
        }
        preview([]);
      }
      setStatus("idle");
    } catch {
      if (!controller.signal.aborted) setStatus("failed");
    } finally {
      if (task.current === controller) task.current = null;
      if (branchTask.current === controller) branchTask.current = null;
    }
  }
  function explore(san: string) {
    const path = [...(frame?.move ? [frame.move.san] : line), san];
    if (section === "overview") tab("analysis");
    go(ply, path);
    setVariations((prev) => {
      const prefix = (a: string[], b: string[]) =>
        a.length <= b.length && a.every((move, i) => move === b[i]);
      if (prev.some((v) => v.ply === ply && prefix(path, v.moves))) return prev;
      return [...prev.filter((v) => v.ply !== ply || !prefix(v.moves, path)), { ply, moves: path }];
    });
  }
  const toggleStage = (next: ReviewStage) => {
    play(false);
    annotate([]);
    setCompared(undefined);
    selectStage(next);
  };
  const terminalNames = {
    mate: t("Checkmate", "Jaque mate"),
    repetition: t("Threefold repetition", "Triple repetición"),
    fifty: t("50-move rule", "Regla de 50 jugadas"),
    stalemate: t("Stalemate", "Ahogado"),
    insufficient: t("Insufficient material", "Material insuficiente"),
  };
  return (
    <div className="split rv">
      <div className="stack rv-board">
        <Player game={game} color={color === "w" ? "b" : "w"} />
        <RatedBoard fen={fen} score={visibleScore} lang={lang} color={color} active={false}>
          <Board
            lang={lang}
            fen={fen}
            color={color}
            onMove={!finished && line.length < 100 ? explore : undefined}
            last={last}
            classification={mark}
            onAnnotation={arrow}
            onArrow={drawing && section === "analysis" ? arrow : undefined}
            arrows={[...ink, ...(arrows && first && (!decision || compared === ply) ? [first.uci] : [])]}
          />
        </RatedBoard>
        <Player game={game} color={color} />
        <div className="rv-nav">
          <button
            type="button"
            disabled={!cursor && !branch}
            aria-label={t("First position", "Primera posición")}
            onClick={() => go(0)}
          >
            <ChevronsLeft />
          </button>
          <button
            type="button"
            disabled={!cursor && !branch}
            aria-label={t("Previous move", "Jugada anterior")}
            onClick={() => (branch ? go(ply, line.slice(0, -1)) : go(cursor - 1))}
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            aria-label={t("Flip board", "Girar tablero")}
            onClick={() => setColor(color === "w" ? "b" : "w")}
          >
            <ArrowRightLeft />
          </button>
          <button
            type="button"
            disabled={ply === main.length && !branch}
            aria-label={t("Next move", "Jugada siguiente")}
            onClick={() => go(ply + 1)}
          >
            <ChevronRight />
          </button>
          <button
            type="button"
            disabled={ply === main.length && !branch}
            aria-label={t("Last position", "Última posición")}
            onClick={() => go(main.length)}
          >
            <ChevronsRight />
          </button>
          <button
            type="button"
            disabled={branch || (!!frame?.move && stage === "solution")}
            aria-pressed={marker}
            aria-label={t("Bookmark position", "Marcar posición")}
            onClick={() => onBookmark(cursor)}
          >
            <Bookmark fill={marker ? "currentColor" : "none"} />
          </button>
        </div>
        <section
          className="rv-strip"
          onScroll={(e) => {
            const el = e.currentTarget;
            el.toggleAttribute("data-left", el.scrollLeft > 3);
            el.toggleAttribute("data-right", el.scrollLeft + el.clientWidth < el.scrollWidth - 3);
          }}
          ref={rail}
          onFocus={(e) => {
            if (e.target.matches("button:focus-visible")) {
              const el = e.target;
              e.currentTarget.scrollLeft = el.offsetLeft - (e.currentTarget.clientWidth - el.clientWidth) / 2;
            }
          }}
          aria-label={
            frame?.move && stage === "solution"
              ? t("Solution preview", "Vista de la solución")
              : t("Game line", "Partida")
          }
        >
          {sheetMoves.map((m, index) => (
            <button
              key={label(m.before, san(frame?.move && index === ply ? frame.move.san : m.san))}
              aria-current={!branch && index === ply ? "step" : undefined}
              onClick={() => go(index)}
            >
              {label(m.before, san(frame?.move && index === ply ? frame.move.san : m.san))}
              {analysis?.moves[index]?.classification && (
                <Badge
                  decorative
                  kind={index === ply && frame?.mark ? frame.mark : analysis.moves[index].classification}
                  lang={lang}
                  size={18}
                />
              )}
            </button>
          ))}
          <button
            aria-current={!branch && ply === main.length ? "step" : undefined}
            onClick={() => go(previewing ? ply : main.length)}
          >
            {previewing ? t("Return to game", "Volver a la partida") : game.result}
          </button>
        </section>
        {analysis && !branch && (
          <ReviewGraph
            report={analysis}
            lang={lang}
            notationLang={notationLang}
            ply={cursor}
            onChange={go}
            played={originalScore}
            alternative={
              frame?.move && frame.score && stage === "solution"
                ? { score: frame.score, san: frame.move.san }
                : undefined
            }
          />
        )}
        <div className="rv-pair muted">
          <span>
            {branch
              ? t("Variation", "Variante")
              : stage === "solution"
                ? t("Solution", "Solución")
                : t("Position", "Posición") + " " + cursor + "/" + main.length}
          </span>
          <span aria-live="polite">
            {!analysis && !branch && loaded && t("Partial · ", "Parcial · ")}
            {visibleScore?.terminal
              ? terminalNames[visibleScore.terminal]
              : visibleScore
                ? `${t("White", "Blancas")} ${scoreText(visibleScore)} · D${visibleScore.depth} · ${fen.split(" ")[1] === "w" ? t("White to move", "Juegan blancas") : t("Black to move", "Juegan negras")}`
                : fen.split(" ")[1] === "w"
                  ? t("White to move", "Juegan blancas")
                  : t("Black to move", "Juegan negras")}
          </span>
        </div>
      </div>
      <div className={"stack rv-study mode-" + section}>
        <div className="rv-tabs">
          <button
            aria-pressed={section === "overview"}
            onClick={() => {
              if (branch) go(ply);
              selectStage("before");
              tab("overview");
            }}
          >
            {t("Summary", "Resumen")}
          </button>
          <button
            aria-pressed={section === "review"}
            onClick={() => {
              if (branch) go(ply);
              tab("review");
            }}
          >
            {t("Review", "Revisión")}
          </button>
          <button
            aria-pressed={section === "analysis"}
            onClick={() => {
              selectStage("before");
              tab("analysis");
            }}
          >
            {t("Analysis", "Análisis")}
          </button>
        </div>
        {analysis && (
          <small className="rv-status">
            {analysis.classifier === CLASSIFIER_VERSION
              ? t("Analysis complete", "Análisis completo")
              : t(
                  "Earlier analysis · refresh to update grades",
                  "Análisis anterior · repite para actualizar notas",
                )}{" "}
            · {analysis.moves.length} {t("moves", "jugadas")}
          </small>
        )}
        {section === "overview" && (
          <>
            <h2>
              {game.white} · {game.black} · {game.result}
            </h2>
            {opening && (
              <strong>
                {opening.eco} · {lang === "es" ? opening.nameEs : opening.name}
              </strong>
            )}
            {analysis && (
              <>
                <button
                  className="primary"
                  onClick={() => {
                    tab("review");
                    jump(
                      strongestLoss(analysis, game.color)?.ply
                        ? (strongestLoss(analysis, game.color)?.ply ?? 1) - 1
                        : 0,
                    );
                  }}
                >
                  {t("Start review", "Empezar revisión")}
                </button>
                <Classes
                  report={analysis}
                  notationLang={notationLang}
                  lang={lang}
                  ply={ply}
                  jump={(n) => {
                    tab("review");
                    jump(n);
                  }}
                />
              </>
            )}
          </>
        )}
        {section === "analysis" && (
          <div className="row rv-explore-tools">
            <AutoPlay
              active={auto}
              toggle={() => {
                if (branch || ply === main.length) go(0);
                play(!auto);
              }}
              lang={lang}
            />
            <button aria-pressed={drawing} onClick={() => draw(!drawing)}>
              {drawing ? t("Finish arrows", "Terminar flechas") : t("Draw arrows", "Dibujar flechas")}
            </button>
            {ink.length > 0 && (
              <button onClick={() => annotate([])}>{t("Clear arrows", "Borrar flechas")}</button>
            )}
          </div>
        )}
        {branch && (
          <div className="panel stack">
            <strong>
              <GitBranch size={16} /> {t("Variation", "Variante")} · {label(root, san(line[0]))}{" "}
              {line.slice(1).map(san).join(" ")}
            </strong>
            <div className="row">
              <button type="button" onClick={() => go(ply)}>
                <RotateCcw />
                {t("Game line", "Partida")}
              </button>
              {!finished && (
                <button type="button" className="primary" disabled={running} onClick={() => void run(true)}>
                  {t("Evaluate line", "Evaluar línea")}
                </button>
              )}
            </div>
          </div>
        )}
        {moment && !move && (
          <button onClick={() => go(moment.ply - 1)}>
            <StepForward />
            {t("Next key moment", "Siguiente momento clave")}
          </button>
        )}
        {decision && move && loaded && (
          <div className="stack rv-coach">
            <ReviewDecision
              move={move}
              recorded={game.moves.slice(ply, ply + 8)}
              visit={(count, path) => {
                play(false);
                if (path) jump(ply, path);
                else {
                  jump(ply + count - 1);
                  selectStage("played");
                }
              }}
              root={loaded}
              verified={canTrain}
              own={move.color === game.color}
              stage={stage}
              choose={toggleStage}
              lang={lang}
              notationLang={notationLang}
            />
            <div className="row rv-actions">
              {canTrain && (
                <button type="button" className="primary" onClick={() => onPractice(move)}>
                  <Play />
                  {t("Practice position", "Practicar posición")}
                </button>
              )}
              {canTrain && (
                <button
                  aria-label={
                    isSaved
                      ? t("Saved for practice", "Guardada para practicar")
                      : t("Save for practice", "Guardar para practicar")
                  }
                  title={
                    isSaved
                      ? t("Saved for practice", "Guardada para practicar")
                      : t("Save for practice", "Guardar para practicar")
                  }
                  disabled={isSaved}
                  onClick={() => onSave(move)}
                >
                  {isSaved ? <Check /> : <ListPlus />}
                  <span>{isSaved ? t("Saved", "Guardada") : t("Save", "Guardar")}</span>
                </button>
              )}
              {moment && (
                <button type="button" className="plain rv-moment" onClick={() => go(moment.ply - 1)}>
                  <StepForward />
                  {t("Next key moment", "Siguiente momento clave")} · {label(moment.fen, san(moment.san))}
                </button>
              )}
            </div>
          </div>
        )}
        {section !== "overview" && (
          <div className="rv-tools row">
            {section === "review" && (
              <AutoPlay
                active={auto}
                toggle={() => {
                  if (branch || ply === main.length) go(0);
                  play(!auto);
                }}
                lang={lang}
              />
            )}
            {opening && (
              <span>
                {opening.eco} · {lang === "es" ? opening.nameEs : opening.name}
              </span>
            )}
          </div>
        )}
        {first && (
          <div className="stack rv-more">
            <div className="rv-pair">
              <strong>Stockfish 19 · Lite</strong>
              <button type="button" aria-pressed={arrows} onClick={() => setArrows(!arrows)}>
                {arrows ? <Eye /> : <EyeOff />}
                {t("Arrow", "Flecha")}
              </button>
            </div>
            <details
              key={ply}
              onToggle={(e) => {
                if (e.currentTarget.open) setCompared(ply);
              }}
            >
              <summary>{t("Compare lines", "Comparar líneas")}</summary>
              <div className="rv-pvs">
                {visibleScore?.lines.map((l) => (
                  <button
                    type="button"
                    key={l.uci}
                    disabled={finished || line.length >= 100}
                    onClick={() => {
                      explore(l.san);
                      window.scrollTo(0, 0);
                    }}
                  >
                    <b>{scoreText(l)}</b>
                    <span>{l.pv.map(san).join(" ")}</span>
                  </button>
                ))}
              </div>
            </details>
          </div>
        )}
        <div className="stack rv-run">
          {!analysis && (
            <>
              <strong>Stockfish 19 · Lite</strong>
              <p className="muted">
                {t(
                  "Review this finished game on your device. The first search downloads about 1.9 MB.",
                  "Analiza esta partida terminada en tu dispositivo. La primera búsqueda descarga unos 1,9 MB.",
                )}
              </p>
            </>
          )}
          {move && (
            <button type="button" onClick={() => onSpar(fen)}>
              {t("Play against CPU", "Jugar contra CPU")}
            </button>
          )}
          {(status === "review" || status === "paused") && (
            <>
              <progress
                aria-label={t("Game analysis", "Análisis de partida")}
                value={progress}
                max={main.length + 1}
              />
              <span>
                {progress} / {main.length + 1} {t("positions", "posiciones")}
              </span>
            </>
          )}
          {status === "failed" && (
            <p role="alert">
              {t(
                "Review failed. Reconnect, check WebAssembly support and retry with Quick.",
                "Falló el análisis. Revisa tu conexión y WebAssembly, y prueba el modo rápido.",
              )}
            </p>
          )}
          {running ? (
            <div className="row">
              {status === "review" && (
                <button type="button" onClick={() => stop(true)}>
                  <Pause />
                  {t("Pause", "Pausar")}
                </button>
              )}
              <button type="button" onClick={() => stop(false)}>
                <Square />
                {t("Cancel", "Cancelar")}
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                data-run-engine
                className={analysis ? "" : "primary"}
                onClick={() => void run(false)}
              >
                <Play />
                {status === "paused"
                  ? t("Resume", "Reanudar")
                  : analysis
                    ? t("Analyze again", "Volver a analizar")
                    : t("Analyze game", "Analizar partida")}
              </button>
              {status === "paused" ? (
                <button type="button" onClick={() => stop(false)}>
                  {t("Cancel", "Cancelar")}
                </button>
              ) : (
                <ReviewSettings value={params} onChange={setParams} t={t} />
              )}
            </>
          )}
        </div>
        {!branch && stage !== "solution" && cursor > 0 && (
          <a className="rv-add" href={`#repertoire/${game.id}/${cursor}`}>
            {t("Edit this game line in my repertoire", "Editar esta línea de partida en mi repertorio")}
          </a>
        )}
        {outside !== undefined && (
          <button
            className="rv-add"
            onClick={() => {
              tab("review");
              jump(outside);
            }}
          >
            {t("First decision outside my repertoire", "Primera decisión fuera de mi repertorio")} ·{" "}
            {Math.floor(outside / 2) + 1}
            {outside % 2 ? "…" : "."}
          </button>
        )}
        <TheoryPanel
          notationLang={notationLang}
          lang={lang}
          game={game}
          history={historyMoves}
          recognition={recognition}
          actions={actions}
          play={explore}
          branch={branch || !!frame?.move}
          jump={(n) => (n <= ply ? jump(n) : jump(ply, path.slice(0, n - ply)))}
        />
        {analysis && (
          <Overview
            notationLang={notationLang}
            report={analysis}
            color={game.color}
            onGo={(n) => {
              tab("review");
              jump(n);
            }}
            t={t}
          />
        )}
        <div className="panel stack">
          <strong>
            {previewing
              ? t("Solution preview", "Vista de la solución")
              : t("Game notation", "Notación de la partida")}
          </strong>
          <small className="muted">
            {t(
              "Select a move to see the preceding position. Use ← and → to navigate. Play on the board to explore branches.",
              "Elige una jugada para ver la posición previa. Usa ← y → para navegar. Juega en el tablero para explorar variantes.",
            )}
          </small>
          <div className="rv-notation" ref={notation}>
            {sheetMoves.map((m, index) => {
              const grade = analysis?.moves[index]?.grade;
              const kind = index === ply && frame?.mark ? frame.mark : analysis?.moves[index]?.classification;
              const warning =
                kind !== "best" && (grade === "slip" || grade === "mistake" || grade === "major");
              return (
                <button
                  key={label(m.before, san(frame?.move && index === ply ? frame.move.san : m.san))}
                  type="button"
                  aria-pressed={!branch && ply === index}
                  onClick={() => jump(index)}
                >
                  {label(m.before, san(frame?.move && index === ply ? frame.move.san : m.san))}{" "}
                  {grade && (
                    <small className={warning ? "rv-error" : ""}>
                      {kind ? (
                        <>
                          <Badge decorative kind={kind} size={20} lang={lang} />
                          {classNameFor(kind, lang)}
                        </>
                      ) : (
                        gradeText(grade, t)
                      )}
                    </small>
                  )}
                </button>
              );
            })}
          </div>
          {bookmarks.length > 0 && (
            <div className="row">
              <Bookmark size={16} aria-label={t("Saved", "Guardadas")} />
              {bookmarks.map((n) => (
                <button key={n} type="button" onClick={() => jump(n)}>
                  {main[n] ? label(main[n].before, san(main[n].san)) : game.result}
                </button>
              ))}
            </div>
          )}
          {variations.length > 0 && (
            <div className="stack rv-branches">
              <strong>{t("Session branches", "Variantes de esta sesión")}</strong>
              {variations.map((v) => (
                <div key={v.ply + v.moves.join(" ")} className="row">
                  <button type="button" onClick={() => jump(v.ply)}>
                    <GitBranch />
                    {main[v.ply] ? label(main[v.ply].before, "") : game.result}
                  </button>
                  {v.moves.map((san, i) => (
                    <button
                      type="button"
                      key={v.moves.slice(0, i + 1).join(" ")}
                      onClick={() => {
                        jump(v.ply, v.moves.slice(0, i + 1));
                      }}
                    >
                      {renderSan(san, notationLang)}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
          <div className="row">
            <button
              type="button"
              onClick={() => download("original.pgn", game.pgn, "application/x-chess-pgn")}
            >
              <Download />
              {t("Original PGN", "PGN original")}
            </button>
            {analysis && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    download("tempofoil.pgn", annotated(game, analysis, t), "application/x-chess-pgn")
                  }
                >
                  <Download />
                  {t("Annotated PGN", "PGN anotado")}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    download(
                      "tempofoil.json",
                      JSON.stringify({ gameId: game.id, analysis, variations }, null, 2),
                      "application/json",
                    )
                  }
                >
                  <Download />
                  JSON
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
