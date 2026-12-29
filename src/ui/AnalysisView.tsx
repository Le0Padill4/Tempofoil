import type { ReviewGame } from "../application/simulation";
import type { Replay } from "../domain/review-learning";
import type { EvaluatedDecision } from "../domain/review-search";
import { pausedReview, saveReview, removeReview } from "../infrastructure/review-checkpoint";
import { ReviewReplay } from "./ReviewReplay";
import { ReviewOrigin } from "./ReviewOrigin";
import { ReviewFocused } from "./ReviewFocused";
import CoachPanel, { type CoachOverlay } from "./learning/CoachPanel";
import type { Color } from "chess.js";
import { replay } from "../domain/courses";
import { reviewKind } from "../domain/classification";
import { ReviewCandidates } from "./ReviewCandidates";
import { reviewSteps, nextMoment, strongestLoss, trainable, variation } from "../application/game-review";
import {
  ListPlus,
  StepForward,
  Check,
  ChevronLeft,
  ChevronRight,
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
  PRESETS,
  accuracy,
  strongerReport,
  type Analysis,
  type Assessment,
  type Evaluation,
  type Settings,
} from "../domain/analysis";
import type { Engine } from "../infrastructure/engine";
import { Board } from "./Board";
import { RatedBoard } from "./PositionMeter";
import { notation as renderSan } from "../domain/notation";
import { ReviewNavigator, ReviewSheet } from "./ReviewNotation";
import { ReviewSettings, Overview, type Branch, label } from "./ReviewPanels";
import { ReviewDecision } from "./ReviewDecision";
import { reviewFrame, type ReviewStage } from "../application/game-review";
import "./analysis.css";
import { AutoPlay, Classes, Player, TheoryPanel, type TheoryActions } from "./ReviewTools";
import type { Lang } from "../domain/courses";
import { lookup, continuations, exact } from "../infrastructure/eco";
import { theory } from "../application/theory";

import type { PersonalLine } from "../domain/repertoire";
import { firstUnprepared } from "../domain/repertoire-lab";
import type { HistoryProfile } from "../application/game-lesson";
import { Performance } from "./Performance";
import { GameStatus, type ProgressSource } from "./GameStatus";
import { GameFacts, gamePace } from "./GameFacts";
import { ReviewStudy } from "./ReviewStudy";
interface Props {
  batchProgress?: ProgressSource;
  historyProfile?: HistoryProfile;
  elo?: number;
  lines?: PersonalLine[];
  actions: TheoryActions;
  busy?: (v: boolean) => void;
  game: ReviewGame;
  analysis?: Analysis;
  settings: Settings;
  engine: Engine;
  lang: "en" | "es";
  onAnalysis: (a: Analysis) => boolean;
  saved: (number | undefined)[];
  onSave?: (m: Assessment) => void;
  onPractice: (m: Assessment) => void;
  onSpar?: (fen: string) => void;
  bookmarks: number[];
  onBookmark: (ply: number) => void;
  initialPly?: number;
  initialSolution?: boolean;
  notationLang?: Lang;
}
type Translate = (en: string, es: string) => string;
export default function AnalysisView(props: Props) {
  return <Review key={props.game.id} {...props} />;
}
function Review({
  batchProgress,
  historyProfile,
  lines = [],
  elo,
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
  bookmarks,
  onBookmark,
  initialPly,
  initialSolution,
  notationLang = "en",
}: Props) {
  const t: Translate = (en, es) => (lang === "en" ? en : es);
  const [color, setColor] = useState<Color>(game.color);
  const outside = useMemo(
    () => (game.provider === "simulation" ? undefined : firstUnprepared(game, lines)),
    [game, lines],
  );
  const [ply, setPly] = useState(
    Math.min(game.moves.length, Math.max(0, Number.isInteger(initialPly) ? (initialPly ?? 0) : 0)),
  );
  const [section, tab] = useState<"overview" | "review" | "analysis">(
    analysis && initialPly === undefined ? "overview" : "review",
  );
  const [both, setBoth] = useState(false);
  const focusSide = both ? undefined : game.color;
  const steps = useMemo(() => (analysis ? reviewSteps(analysis, focusSide) : []), [analysis, focusSide]);
  const [revealing, reveal] = useState(!!initialSolution);
  const san = (s: string) => renderSan(s, notationLang);
  const [stage, selectStage] = useState<ReviewStage>("before");
  const [compared, setCompared] = useState<number>();
  const [auto, play] = useState(false);
  const [ink, annotate] = useState<string[]>([]);
  const [drawing, draw] = useState(false);
  const arrow = (uci: string) =>
    annotate((old) => (old.includes(uci) ? old.filter((x) => x !== uci) : [...old.slice(-7), uci]));
  const [resume] = useState(() => (game.provider === "simulation" ? undefined : pausedReview(game)));
  const completed = useRef(resume?.completed ?? new Map<number, EvaluatedDecision>());
  const [params, setParams] = useState(resume?.settings ?? settings);
  const [walkthrough, walk] = useState<Replay>();
  const [focusResult, focus] = useState<EvaluatedDecision>();
  const [arrows, setArrows] = useState(true);
  const [status, setStatus] = useState<"idle" | "review" | "paused" | "branch" | "failed" | "deep">(
    resume ? "paused" : "idle",
  );
  const [progress, setProgress] = useState(resume?.completed.size ?? 0);
  const task = useRef<AbortController | null>(null);
  const [variations, setVariations] = useState<Branch[]>([]);
  const [line, setLine] = useState<string[]>([]);
  const [lineScore, setLineScore] = useState<{ fen: string; score: Evaluation }>();
  const running = status === "review" || status === "branch" || status === "deep";
  const revision = useRef(0);
  const branchTask = useRef<AbortController | null>(null);
  const [partial, preview] = useState<Evaluation[]>([]);
  const main = useMemo(() => replay(game.moves, game.fen), [game]);
  const root = ply ? main[ply - 1].after : game.fen;
  const prefix = useMemo(() => main.slice(0, ply), [main, ply]);
  const historySan = useMemo(() => prefix.map((m) => m.san), [prefix]);
  const branch = !!line.length || !!walkthrough;
  const move = branch ? undefined : analysis?.moves[ply];
  const loaded = branch ? undefined : (analysis?.positions[ply] ?? partial[ply]);
  const decision = move && section === "review" ? move : undefined;
  const frame = useMemo(
    () => (decision && loaded ? reviewFrame(decision, loaded, stage, prefix) : undefined),
    [decision, loaded, stage, prefix],
  );
  const previewing = stage === "solution" && !!frame?.move;
  const sheet = {
    game,
    analysis,
    lang,
    notationLang,
    main,
    ply,
    branch,
    section,
    solution: previewing ? frame.move : undefined,
  };
  const originalScore = useMemo(
    () =>
      frame?.move && decision && loaded
        ? stage === "played"
          ? frame.score
          : reviewFrame(decision, loaded, "played", prefix)?.score
        : undefined,
    [frame, decision, stage, loaded, prefix],
  );
  const path = useMemo(() => (frame?.move ? [frame.move.san] : line), [frame, line]);
  const { fen, last, finished } = useMemo(
    () => variation(root, path, main[ply - 1]?.lan, prefix),
    [root, path, main, ply, prefix],
  );
  const [layer, overlay] = useState<CoachOverlay>();
  const sketch = layer?.fen === fen ? layer : undefined;
  const track = walkthrough?.tracks[walkthrough.choice];
  const replayScore =
    walkthrough && (track?.kind === "record" || !walkthrough.at)
      ? analysis?.positions[ply + walkthrough.at]
      : undefined;
  const visibleScore = branch
    ? lineScore?.fen === fen
      ? lineScore.score
      : replayScore
    : frame?.move
      ? frame.score
      : loaded;
  const cursor = frame?.index ?? ply;
  const historyMoves = useMemo(() => [...prefix, ...replay(path, root)], [prefix, path, root]);
  useEffect(() => {
    if (!walkthrough || visibleScore || finished || status !== "idle") return;
    // Re-evaluate the hypothetical position, preserving repetition history.
    // Pause before starting a search while a learner scrolls through the line.
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      if (document.hidden) return;
      void engine
        .position(
          game.fen,
          PRESETS.quick,
          controller.signal,
          historyMoves.map((m) => m.san),
        )
        .then((score) => {
          if (!controller.signal.aborted) setLineScore({ fen, score });
        })
        .catch(() => {
          /* No substitute score when unavailable. */
        });
    }, 230);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [walkthrough, visibleScore, finished, status, engine, game.fen, historyMoves, fen]);
  const recognition = useMemo(
    () => theory(historyMoves, game.fen, { lookup, continuations, exact }),
    [historyMoves, game.fen],
  );
  const opening = recognition.last;
  const overview = useMemo(
    () => (section === "overview" ? theory(main, game.fen, { lookup, continuations, exact }) : undefined),
    [game.fen, main, section],
  );
  const summaryOpening = overview?.last;
  const repeatFamily =
    summaryOpening && section === "overview" && game.provider !== "simulation"
      ? actions.reviewFamily?.(summaryOpening)
      : undefined;
  const mark = branch ? undefined : frame ? frame.mark : reviewKind(analysis?.moves[ply - 1]);
  const moment = analysis && !branch ? nextMoment(analysis, focusSide, ply) : undefined;
  const canTrain = useMemo(
    () => trainable(move, root, game.moves[ply], loaded),
    [move, root, game, ply, loaded],
  );
  const isSaved = saved.includes(ply);
  const comparison = lineScore?.fen === fen ? lineScore.score : visibleScore;
  const first = comparison?.lines[0];
  const recommendation =
    canTrain && decision && (revealing || previewing) ? loaded?.lines[0]?.uci : undefined;
  useEffect(() => {
    if (!revealing || !recommendation) return;
    const timer = window.setTimeout(
      () => {
        reveal(false);
        selectStage("solution");
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320,
    );
    return () => window.clearTimeout(timer);
  }, [revealing, recommendation]);
  const marker = bookmarks.includes(cursor);
  const cancelPosition = useCallback((clearScore = true) => {
    if (branchTask.current) {
      branchTask.current.abort();
      branchTask.current = null;
      setStatus("idle");
    }
    if (clearScore) {
      setLineScore(undefined);
      focus(undefined);
    }
  }, []);
  const go = useCallback(
    (index: number, path: string[] = [], preserveFocus = false) => {
      revision.current++;
      selectStage("before");
      annotate([]);
      cancelPosition(!preserveFocus);
      if (preserveFocus) setLineScore(undefined);
      reveal(false);
      setCompared((previous) => (previous === index ? previous : undefined));
      setPly(Math.min(game.moves.length, Math.max(0, index)));
      walk(undefined);
      setLine(path);
    },
    [game.moves.length, cancelPosition],
  );
  const navigateLine = useCallback(
    (value: Replay) => {
      play(false);
      const path = value.tracks[value.choice].moves.slice(0, value.at);
      go(ply, path, true);
      walk(value);
      if (window.scrollY > 80) window.scrollTo(0, 0);
    },
    [ply, go],
  );
  useEffect(() => {
    if (!auto) return;
    if (branch || ply >= main.length) {
      play(false);
      return;
    }
    const next = decision ? (steps.find((i) => i > ply) ?? main.length) : ply + 1;
    const timer = setTimeout(() => go(next), 1350);
    return () => clearTimeout(timer);
  }, [auto, branch, ply, main.length, go, steps, decision]);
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
      if (walkthrough && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        const max = walkthrough.tracks[walkthrough.choice].moves.length;
        navigateLine({
          ...walkthrough,
          at: Math.max(0, Math.min(max, walkthrough.at + (e.key === "ArrowLeft" ? -1 : 1))),
        });
      } else if (e.key === "ArrowLeft") {
        if (line.length) go(ply, line.slice(0, -1));
        else go(cursor - 1);
      } else if (e.key === "ArrowRight") go(ply + 1);
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [ply, cursor, go, line, walkthrough, navigateLine]);
  const stop = useCallback(
    (pause: boolean) => {
      const current = task.current;
      task.current = null;
      current?.abort();
      setStatus(pause ? "paused" : "idle");
      if (pause && game.provider !== "simulation") saveReview(game, params, completed.current);
      if (!pause) {
        completed.current.clear();
        removeReview(game);
        setProgress(0);
        preview([]);
        branchTask.current = null;
      }
    },
    [game, params],
  );
  useEffect(() => {
    if (!running) return;
    const suspend = () => {
      if (document.hidden) stop(status === "review");
    };
    document.addEventListener("visibilitychange", suspend);
    return () => document.removeEventListener("visibilitychange", suspend);
  }, [running, status, stop]);
  async function deepen() {
    if (!decision || running || status === "paused") return;
    play(false);
    toggleStage("before");
    const controller = new AbortController();
    task.current = branchTask.current = controller;
    setStatus("deep");
    try {
      const result = await engine.decision(
        game.fen,
        game.moves,
        ply,
        {
          depth: Math.min(22, Math.max(PRESETS.deep.depth, decision.depth + 2)),
          multiPV: 3,
          timeMs: Math.max(PRESETS.deep.timeMs, params.timeMs),
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      focus(result);
      setStatus("idle");
    } catch {
      if (!controller.signal.aborted) setStatus("failed");
    } finally {
      if (task.current === controller) task.current = null;
      if (branchTask.current === controller) branchTask.current = null;
    }
  }
  async function run(single: boolean, deep = false) {
    const controller = new AbortController();
    const anchor = revision.current;
    task.current?.abort();
    task.current = controller;
    if (single) branchTask.current = controller;
    else if (status !== "paused") {
      completed.current.clear();
      removeReview(game);
      preview([]);
    }
    focus(undefined);
    setStatus(single ? "branch" : "review");
    try {
      if (single) {
        const options = deep
          ? {
              multiPV: 3,
              timeMs: Math.max(PRESETS.deep.timeMs, params.timeMs),
              depth: Math.min(22, Math.max(PRESETS.deep.depth, params.depth, (comparison?.depth ?? 0) + 2)),
            }
          : params;
        const score = await engine.position(
          game.fen,
          options,
          controller.signal,
          historyMoves.map((m) => m.san),
        );
        if (controller.signal.aborted) return;
        setLineScore({ fen, score });
      } else {
        const result = await engine.analyze(
          game.fen,
          game.moves,
          params,
          (n, _total, result, index) => {
            if (controller.signal.aborted) return;
            setProgress(n);
            if (result && !analysis)
              preview((prev) => {
                const next = prev.slice();
                next[index ?? n - 1] = result;
                return next;
              });
          },
          controller.signal,
          {
            completed: completed.current,
            first:
              params.depth >= 18 && analysis
                ? analysis.moves
                    .filter((m) => m.grade === "uncertain" || m.loss >= 4 || m.classification === "miss")
                    .sort((a, b) => b.loss - a.loss)
                    .map((m) => m.ply - 1)
                : undefined,
          },
        );
        if (controller.signal.aborted) return;
        removeReview(game);
        completed.current.clear();
        // A quick manual search can finish below an automatic report's depth.
        // Open the retained report from the summary, without navigating away
        // from a decision if the user declined to replace saved exercises.
        const accepted = onAnalysis(result);
        const report = accepted
          ? result
          : section === "overview" && analysis && !strongerReport(analysis, result)
            ? analysis
            : undefined;
        if (report && anchor === revision.current && !branch) {
          const focus = strongestLoss(report, focusSide);
          tab("review");
          go(focus ? focus.ply - 1 : (reviewSteps(report, focusSide)[0] ?? ply));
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
    cancelPosition();
    const show = next === "solution" && canTrain;
    reveal(show);
    selectStage(show ? "before" : next);
    if (window.scrollY > 80) window.scrollTo(0, 0);
  };
  const scope = (
    <div className="rv-scope">
      <button
        aria-pressed={!both}
        onClick={() => {
          setBoth(false);
          if (analysis && section === "review" && move?.color !== game.color) {
            const own = reviewSteps(analysis, game.color);
            jump(own.find((n) => n > ply) ?? own[0] ?? main.length);
          }
        }}
      >
        {t("My moves", "Mis jugadas")}
      </button>
      <button aria-pressed={both} onClick={() => setBoth(true)}>
        {t("Both players", "Ambos jugadores")}
      </button>
    </div>
  );
  const engineControls = (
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
      {(status === "review" || status === "paused") && (
        <>
          <progress
            aria-label={t("Game analysis", "Análisis de partida")}
            value={progress}
            max={main.length + 1}
          />
          <span>
            {progress} / {main.length + 1} {t("positions", "posiciones")} · {t("Target", "Objetivo")} D
            {params.depth}
          </span>
          {status === "paused" && (
            <small>
              {t(
                "Resume continues from completed positions in this tab.",
                "Reanudar conserva las posiciones ya analizadas en esta pestaña.",
              )}
            </small>
          )}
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
  );
  return (
    <div className="split rv">
      <div className="stack rv-board" data-recommendation={recommendation}>
        <Player game={game} color={color === "w" ? "b" : "w"} />
        <RatedBoard fen={fen} score={visibleScore} lang={lang} color={color} active={false}>
          <Board
            lang={lang}
            fen={fen}
            color={color}
            onMove={!finished && line.length < 100 && !walkthrough ? (sketch?.choose ?? explore) : undefined}
            last={last}
            classification={mark}
            onAnnotation={arrow}
            onArrow={drawing && !sketch?.choose && section === "analysis" ? arrow : undefined}
            marks={
              walkthrough && last && walkthrough.at
                ? [last.slice(2, 4)]
                : recommendation && revealing
                  ? [recommendation.slice(0, 2)]
                  : sketch?.marks
            }
            arrows={
              walkthrough
                ? walkthrough.at && last && arrows
                  ? [last]
                  : []
                : recommendation
                  ? [recommendation]
                  : [
                      ...ink,
                      ...(sketch?.arrows ?? []),
                      ...(!sketch &&
                      arrows &&
                      first &&
                      section !== "overview" &&
                      (!decision || compared === ply)
                        ? [first.uci]
                        : []),
                    ]
            }
          />
        </RatedBoard>
        <Player game={game} color={color} />
      </div>
      <div className={"stack rv-study mode-" + section}>
        {walkthrough && (
          <ReviewReplay
            replay={walkthrough}
            lang={lang}
            notationLang={notationLang}
            change={navigateLine}
            close={() => {
              go(ply, [], true);
              if (window.scrollY > 80) window.scrollTo(0, 0);
            }}
          />
        )}
        {decision && move && loaded && (
          <div className="stack rv-coach">
            <ReviewDecision
              key={ply}
              move={move}
              history={historySan}
              next={analysis?.moves[ply + 1]}
              elo={elo}
              opening={opening?.name}
              context={
                <ReviewOrigin
                  start={game.fen}
                  move={move}
                  history={historySan}
                  after={main[ply].after}
                  deviation={outside === ply}
                  lang={lang}
                />
              }
              walk={navigateLine}
              analyze={() => void deepen()}
              running={running || status === "paused"}
              calculating={status === "deep"}
              recorded={game.moves.slice(ply, ply + 12)}
              visit={(count, path) => {
                play(false);
                if (path) jump(ply, path);
                else {
                  jump(ply + count - 1);
                  selectStage("played");
                }
              }}
              root={loaded}
              played={originalScore}
              after={frame?.score}
              verified={canTrain}
              own={move.color === game.color}
              stage={stage}
              choose={toggleStage}
              lang={lang}
              notationLang={notationLang}
              retry={() => onPractice(move)}
            >
              {canTrain && onSave && game.provider !== "simulation" && (
                <button
                  aria-label={
                    isSaved
                      ? t("Saved for practice", "Guardada para practicar")
                      : t("Save for practice", "Guardar para practicar")
                  }
                  title={
                    isSaved
                      ? t("Saved for practice", "Guardada para practicar")
                      : t("Save for review", "Guardar para repasar")
                  }
                  disabled={isSaved}
                  onClick={() => onSave(move)}
                >
                  {isSaved ? <Check /> : <ListPlus />}
                  <span>{isSaved ? t("Saved", "Guardada") : t("Save", "Guardar")}</span>
                </button>
              )}
            </ReviewDecision>
            {status === "deep" && (
              <button type="button" onClick={() => stop(false)}>
                {t("Stop position analysis", "Detener análisis de posición")}
              </button>
            )}
            {focusResult && analysis && (
              <ReviewFocused
                result={focusResult}
                previousDepth={move.depth}
                recorded={game.moves.slice(ply, ply + 12)}
                lang={lang}
                notationLang={notationLang}
                walk={navigateLine}
                close={() => focus(undefined)}
                apply={() => {
                  const moves = analysis.moves.with(ply, focusResult.assessment);
                  const positions = analysis.positions.with(ply, focusResult.root);
                  if (
                    onAnalysis({
                      ...analysis,
                      moves,
                      positions,
                      accuracy: { w: accuracy(moves, "w"), b: accuracy(moves, "b") },
                    })
                  )
                    go(ply);
                }}
              />
            )}
            {!previewing && (
              <div className="rv-steps">
                <button
                  aria-label={t("Previous decision", "Decisión anterior")}
                  disabled={!steps.some((i) => i < ply)}
                  onClick={() => jump(steps.filter((i) => i < ply).at(-1) ?? ply)}
                >
                  <ChevronLeft />
                </button>
                {moment ? (
                  <button type="button" className="plain rv-moment" onClick={() => jump(moment.ply - 1)}>
                    <StepForward />
                    {t("Next key moment", "Siguiente momento clave")}
                  </button>
                ) : (
                  <button type="button" className="plain rv-moment" onClick={() => tab("overview")}>
                    {t("Game summary", "Resumen de partida")}
                  </button>
                )}
                <button
                  aria-label={t("Next decision", "Siguiente decisión")}
                  disabled={!steps.some((i) => i > ply)}
                  onClick={() => jump(steps.find((i) => i > ply) ?? ply)}
                >
                  <ChevronRight />
                </button>
              </div>
            )}
          </div>
        )}
        {section !== "overview" && !auto && !revealing && !walkthrough && (
          <CoachPanel
            key={section + ply + fen}
            lang={lang}
            fen={fen}
            startFen={game.fen}
            history={historyMoves.map((m) => m.san)}
            notationLang={notationLang}
            elo={elo}
            openingId={opening?.id}
            move={move?.fen === fen ? move.san : undefined}
            classification={move?.fen === fen ? reviewKind(move) : undefined}
            color={game.color}
            evaluation={comparison}
            overlay={overlay}
            busy={running}
            explore={(san) => {
              explore(san);
              window.scrollTo(0, 0);
            }}
          />
        )}
        {!analysis && engineControls}
        <div className="rv-tabs">
          <button
            aria-pressed={section === "overview"}
            onClick={() => {
              go(ply);
              play(false);
              tab("overview");
            }}
          >
            {t("Summary", "Resumen")}
          </button>
          <button
            aria-pressed={section === "review"}
            onClick={() => {
              go(steps.includes(ply) ? ply : (steps.find((i) => i > ply) ?? steps[0] ?? ply));
              play(false);
              tab("review");
              window.scrollTo(0, 0);
            }}
          >
            {t("Review", "Revisión")}
          </button>
          <button
            aria-pressed={section === "analysis"}
            onClick={() => {
              go(ply, line);
              play(false);
              tab("analysis");
            }}
          >
            {t("Analysis", "Análisis")}
          </button>
        </div>
        {game.provider === "simulation" && analysis && (
          <small className="rv-status">
            {t("Analysis complete", "Análisis completo")} · {t("Training", "Entrenamiento")} ·{" "}
            {analysis.moves.length} {t("moves", "jugadas")}
          </small>
        )}
        {game.provider !== "simulation" && !running && (
          <div className={analysis ? "rv-status" : "rv-pending"}>
            <GameStatus
              id={game.id}
              report={analysis}
              lang={lang}
              source={batchProgress}
              batch={historyProfile?.batch}
            />
          </div>
        )}
        {section === "overview" && (
          <>
            <div className="rv-summary">
              <strong>
                {game.white} {game.whiteRating} · {game.black} {game.blackRating}
              </strong>
              <small>
                {game.result} · {gamePace(game, lang)}
                {game.timeControl.includes("+") && " (" + game.timeControl + ")"}
              </small>
              {summaryOpening && (
                <strong>
                  {summaryOpening.eco} · {lang === "es" ? summaryOpening.nameEs : summaryOpening.name}
                </strong>
              )}
              {game.provider !== "simulation" && <GameFacts game={game} analysis={analysis} lang={lang} />}
            </div>
            {analysis && (
              <>
                {scope}
                <button
                  className="primary"
                  disabled={!steps.length}
                  onClick={() => {
                    tab("review");
                    const loss = strongestLoss(analysis, focusSide);
                    jump(loss ? loss.ply - 1 : steps[0]);
                  }}
                >
                  {t("Start review", "Comenzar revisión")}
                </button>
              </>
            )}
          </>
        )}
        {section === "review" && analysis && !branch && scope}
        <ReviewNavigator
          sheet={sheet}
          line={line}
          cursor={cursor}
          marker={marker}
          onBookmark={onBookmark}
          flip={() => setColor(color === "w" ? "b" : "w")}
          go={go}
          originalScore={originalScore}
          visibleScore={visibleScore}
          fen={fen}
        />
        {analysis && (
          <details className="rv-precision" open={section === "overview" || branch}>
            <summary>{t("Accuracy and key moments", "Precisión y momentos clave")}</summary>
            <Overview
              providerAccuracy={game.provider !== "simulation" ? game.accuracies : undefined}
              lang={lang}
              notationLang={notationLang}
              report={analysis}
              color={game.color}
              onGo={(n) => {
                tab("review");
                jump(n);
              }}
              t={t}
            />
          </details>
        )}
        {section === "overview" && analysis && (
          <>
            {game.provider !== "simulation" && (
              <Performance game={game} analysis={analysis} history={historyProfile} lang={lang} />
            )}
            {overview && game.provider !== "simulation" && (
              <ReviewStudy
                game={game}
                moves={main}
                analysis={analysis}
                profile={historyProfile}
                practice={onPractice}
                recognition={overview}
                lang={lang}
                notationLang={notationLang}
                visit={(index, variation) => {
                  play(false);
                  tab(variation ? "analysis" : "review");
                  jump(index, variation);
                }}
              />
            )}
            {summaryOpening && (
              <button type="button" onClick={() => actions.studyLine(summaryOpening, "family")}>
                {t("Quick family practice", "Práctica breve de la familia")} ·{" "}
                {lang === "es" ? summaryOpening.nameEs : summaryOpening.name}
              </button>
            )}
            {repeatFamily && (
              <button type="button" onClick={repeatFamily}>
                {t("Review errors in this opening", "Repasar errores de esta apertura")}
              </button>
            )}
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
        {branch && !walkthrough && (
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
                <button
                  type="button"
                  className="primary"
                  disabled={running || status === "paused"}
                  onClick={() => void run(true)}
                >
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
        {section !== "overview" && (
          <div className="rv-tools row">
            {section === "review" && (
              <AutoPlay
                active={auto}
                toggle={() => {
                  if (branch || ply === main.length) go(steps[0] ?? 0);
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
        {comparison && !finished && line.length < 100 && section !== "overview" && !walkthrough && (
          <div className="stack rv-more">
            <details
              key={fen}
              open={compared === ply}
              onToggle={(e) => {
                const open = e.currentTarget.open;
                if (!open) cancelPosition(!branch);
                setCompared(open ? ply : undefined);
              }}
            >
              <summary>{t("Compare lines", "Comparar líneas")}</summary>
              {compared === ply && (
                <>
                  <div className="rv-pair">
                    <strong>Stockfish 19 · Lite</strong>
                    <button type="button" aria-pressed={arrows} onClick={() => setArrows(!arrows)}>
                      {arrows ? <Eye /> : <EyeOff />}
                      {t("Arrow", "Flecha")}
                    </button>
                  </div>
                  <ReviewCandidates
                    fen={fen}
                    evaluation={comparison}
                    lang={lang}
                    notationLang={notationLang}
                    running={running || status === "paused"}
                    pending={status === "branch"}
                    search={() => void run(true, true)}
                    explore={(san) => {
                      explore(san);
                      window.scrollTo(0, 0);
                    }}
                  />
                </>
              )}
            </details>
          </div>
        )}
        {analysis && engineControls}
        {game.provider !== "simulation" && !branch && stage !== "solution" && cursor > 0 && (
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
        <ReviewSheet
          sheet={sheet}
          bookmarks={bookmarks}
          variations={variations}
          jump={(i, path) => {
            if (section === "overview") tab("review");
            jump(i, path);
          }}
        />
      </div>
    </div>
  );
}
