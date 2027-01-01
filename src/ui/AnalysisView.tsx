import { immediateContrast } from "../domain/review-facts";
import { canDeclarePace, gameRating } from "../domain/game-rating";
import { lessonsFrom } from "../application/latest-review";
import type { TeachingScene } from "./DecisionCoach";
import type { CoachLevel } from "../application/position-coach";
import { lazy, Suspense } from "react";
import type { Game } from "../domain/game";
import type { ReviewGame } from "../application/simulation";
import type { Replay } from "../domain/review-learning";
import type { EvaluatedDecision } from "../domain/review-search";
import { recoverReview, pausedReview, saveReview, removeReview } from "../infrastructure/review-checkpoint";
import { insufficientIndices, summarizeAnalysis, mergeAnalysis } from "../domain/review-merge";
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
  Crosshair,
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
import { PacePicker, RatingComparison } from "./GameRating";
import { GameStatus, type ProgressSource } from "./GameStatus";
import { GameFacts, gamePace } from "./GameFacts";
import { ReviewStudy } from "./ReviewStudy";
const DecisionCoach = lazy(() => import("./DecisionCoach"));
interface Props {
  durable?: boolean;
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
  onRatingPace?: (pace: Game["ratingPace"]) => void;
  saved: (number | undefined)[];
  onSave?: (m: Assessment) => void;
  onPractice: (m: Assessment) => void;
  onRetryAll?: (m: Assessment[]) => void;
  onSpar?: (fen: string) => void;
  bookmarks: number[];
  onBookmark: (ply: number) => void;
  remember?: (ply: number) => void;
  initialPly?: number;
  initialSolution?: boolean;
  onDemonstrate?: (fen: string, solutions?: string[]) => void;
  notationLang?: Lang;
}
type Translate = (en: string, es: string) => string;
export default function AnalysisView(props: Props) {
  return <Review key={props.game.id} {...props} />;
}
function Review({
  durable = false,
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
  onRatingPace,
  onPractice,
  onRetryAll,
  onSave,
  saved,
  bookmarks,
  onBookmark,
  initialPly,
  remember,
  initialSolution,
  onDemonstrate,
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
  const personal = durable && game.provider !== "simulation" && game.provider !== "demo";
  const [resume] = useState(() => (personal ? pausedReview(game) : undefined));
  const limited = useMemo(() => (analysis ? insufficientIndices(analysis) : []), [analysis]);
  const purpose = useRef(resume?.purpose ?? "game");
  const touched = useRef(false);
  const persist = useRef<(() => void) | undefined>(undefined);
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
  const [comparing, markComparing] = useState(false);
  const running = status === "review" || status === "branch" || status === "deep";
  const revision = useRef(0);
  const branchTask = useRef<AbortController | null>(null);
  const [partial, preview] = useState<Evaluation[]>([]);
  const main = useMemo(() => replay(game.moves, game.fen), [game]);
  const root = ply ? main[ply - 1].after : game.fen;
  const prefix = useMemo(() => main.slice(0, ply), [main, ply]);
  const historySan = useMemo(() => prefix.map((m) => m.san), [prefix]);
  const branch = !!line.length || !!walkthrough;
  const demo =
    game.provider !== "simulation" &&
    (revealing ||
      (!!walkthrough && !walkthrough.replyOnly) ||
      (section === "analysis" && !!analysis?.moves[ply]?.solutions.length));
  const demonstrated = analysis?.moves[ply]?.solutions;
  const cueRef = useRef(onDemonstrate);
  useEffect(() => {
    cueRef.current = onDemonstrate;
  }, [onDemonstrate]);
  useEffect(() => {
    if (demo) cueRef.current?.(root, demonstrated?.length ? demonstrated : undefined);
  }, [demo, root, demonstrated]);
  const move = branch ? undefined : analysis?.moves[ply];
  const loaded = branch ? undefined : (analysis?.positions[ply] ?? partial[ply]);
  const decision = move && section === "review" ? move : undefined;
  const contrast = useMemo(
    () => (decision && loaded ? immediateContrast(decision, loaded) : undefined),
    [decision, loaded],
  );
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
  const [complexity, setComplexity] = useState<CoachLevel>();
  const [scene, showScene] = useState<TeachingScene>();
  const departure = recognition.departure;
  const left = departure ? label(departure.move.before, san(departure.move.san)) : undefined;
  const identify = lang === "es" ? (opening?.nameEs ?? opening?.name) : opening?.name;
  const coachInput = useMemo(
    () =>
      move && loaded && fen === move.fen
        ? {
            move,
            root: loaded,
            recorded: game.moves.slice(ply, ply + 12),
            history: historySan,
            prefix,
            startFen: game.fen,
            lang,
            notationLang,
            elo,
            opening: identify,
            deviation: left,
          }
        : undefined,
    [
      move,
      loaded,
      fen,
      game.moves,
      game.fen,
      ply,
      historySan,
      prefix,
      lang,
      notationLang,
      elo,
      identify,
      left,
    ],
  );
  const diagram =
    scene?.root === fen && coachInput && section !== "overview" && !walkthrough && !auto ? scene : undefined;
  const threat =
    contrast &&
    stage === "played" &&
    arrows &&
    !ink.length &&
    !sketch &&
    !diagram &&
    !walkthrough &&
    !revealing
      ? contrast.reply
      : undefined;
  const diagramFen = diagram?.fen ?? fen;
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
  const summary = useMemo(
    () => (section === "overview" && analysis ? lessonsFrom(analysis, game.color) : undefined),
    [section, analysis, game.color],
  );
  const rememberRef = useRef(remember);
  useEffect(() => {
    rememberRef.current = remember;
  }, [remember]);
  useEffect(() => {
    if (section !== "review" || auto || branch || game.provider === "simulation" || !analysis) return;
    const timer = setTimeout(() => rememberRef.current?.(ply), 450);
    return () => clearTimeout(timer);
  }, [section, auto, branch, game.provider, analysis, ply]);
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
    busy?.(running || comparing);
    return () => busy?.(false);
  }, [running, comparing, busy]);
  const jump = (index: number, path?: string[]) => {
    go(index, path);
    if (window.scrollY > 80) window.scrollTo(0, 0);
  };
  useEffect(() => {
    // Scrubbing updates this history entry; Back always returns to the list.
    if (location.hash.split("/")[1] === game.id)
      history.replaceState(history.state, "", "#analysis/" + game.id + "/" + ply);
  }, [ply, game.id]);
  useEffect(() => {
    if (!personal || touched.current) return;
    let current = true;
    void recoverReview(game).then((saved) => {
      if (!current || touched.current || !saved || (resume && resume.at >= saved.at)) return;
      completed.current = saved.completed;
      purpose.current = saved.purpose;
      setParams(saved.settings);
      setProgress(saved.completed.size);
      setStatus("paused");
    });
    return () => {
      current = false;
    };
  }, [game, personal, resume]);
  useEffect(() => {
    const flush = () => persist.current?.();
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      task.current?.abort();
      flush();
    };
  }, []);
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
      touched.current = true;
      if (pause) persist.current?.();
      persist.current = undefined;
      if (!pause) {
        completed.current.clear();
        if (personal) void removeReview(game);
        setProgress(0);
        preview([]);
        branchTask.current = null;
      }
    },
    [game, personal],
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
  async function run(mode: "game" | "limited" | "position" | "deep" | "rating") {
    const single = mode === "position" || mode === "deep",
      deep = mode === "deep";
    if (!single && status !== "paused") purpose.current = mode;
    const upgrading = !single && purpose.current === "rating";
    if (upgrading) {
      setParams(PRESETS.standard);
      tab("overview");
      play(false);
      go(ply);
    }
    if (!single) window.scrollTo(0, 0);
    touched.current = true;
    const controller = new AbortController();
    const anchor = revision.current;
    task.current?.abort();
    task.current = controller;
    if (single) branchTask.current = controller;
    else if (status !== "paused") {
      setProgress(0);
      completed.current.clear();
      if (personal) void removeReview(game);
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
        const restricted = purpose.current === "limited" && analysis && limited.length > 0;
        const target = restricted ? PRESETS.deep : upgrading ? PRESETS.standard : params;
        let lastSave = 0,
          lastSize = completed.current.size;
        if (personal)
          persist.current = () => {
            if (completed.current.size === lastSize) return;
            lastSize = completed.current.size;
            lastSave = performance.now();
            void saveReview(game, target, completed.current, undefined, purpose.current);
          };
        const progress = (n: number, _total: number, result?: Evaluation, index?: number) => {
          if (controller.signal.aborted) return;
          setProgress(n);
          if (n && (n === 1 || performance.now() - lastSave > 1200)) persist.current?.();
          if (result && !analysis)
            preview((prev) => {
              const next = prev.slice();
              next[index ?? n - 1] = result;
              return next;
            });
        };
        const result =
          restricted && analysis
            ? await engine.refine(
                game.fen,
                game.moves,
                analysis,
                progress,
                controller.signal,
                completed.current,
              )
            : upgrading && analysis
              ? await engine.automatic(
                  game.fen,
                  game.moves,
                  analysis,
                  progress,
                  controller.signal,
                  completed.current,
                )
              : await engine.analyze(game.fen, game.moves, target, progress, controller.signal, {
                  completed: completed.current,
                  preview: analysis,
                  first:
                    target.depth >= 18 && analysis
                      ? analysis.moves
                          .filter(
                            (m) => m.grade === "uncertain" || m.loss >= 4 || m.classification === "miss",
                          )
                          .sort((a, b) => b.loss - a.loss)
                          .map((m) => m.ply - 1)
                      : undefined,
                });
        if (controller.signal.aborted) return;
        persist.current = undefined;
        if (personal) void removeReview(game);
        completed.current.clear();
        // A quick manual search can finish below an automatic report's depth.
        // Open the retained report from the summary, without navigating away
        // from a decision if the user declined to replace saved exercises.
        // A direct Elo request can skip the quick pass. Keep the same
        // critical-position list and per-move depth checks as an upgrade.
        const completedReport = upgrading && !analysis ? summarizeAnalysis(result, "standard") : result;
        const accepted = onAnalysis(completedReport);
        const report = accepted
          ? (mergeAnalysis(analysis, completedReport, game) ?? completedReport)
          : section === "overview" && analysis && !strongerReport(analysis, completedReport)
            ? analysis
            : undefined;
        if (
          report &&
          !upgrading &&
          !(restricted && section === "overview") &&
          anchor === revision.current &&
          !branch
        ) {
          const focus = strongestLoss(report, focusSide);
          tab("review");
          go(focus ? focus.ply - 1 : (reviewSteps(report, focusSide)[0] ?? ply));
          window.scrollTo(0, 0);
        }
        preview([]);
      }
      setStatus("idle");
    } catch {
      if (!controller.signal.aborted) {
        persist.current?.();
        setStatus(!single && completed.current.size ? "paused" : "failed");
      }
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
  const retryLimited = purpose.current === "limited" && limited.length > 0;
  const total = retryLimited ? limited.length : main.length + 1;
  const inProgress = status === "review" || status === "paused";
  const earlyControls = !analysis || inProgress || status === "failed";
  const allowRating =
    !running &&
    status !== "paused" &&
    game.provider !== "simulation" &&
    !(
      historyProfile?.batch?.state === "working" &&
      historyProfile.batch.ids.includes(game.id) &&
      !historyProfile.batch.protected?.includes(game.id)
    );
  const directRating =
    allowRating &&
    !analysis &&
    (gameRating(game, undefined, "w").status === "pending" ||
      gameRating(game, undefined, "b").status === "pending");
  const engineControls = (
    <div className="stack rv-run" data-early={earlyControls} data-active={inProgress}>
      {!analysis && !inProgress && (
        <>
          <strong>Stockfish 19 · Lite</strong>
          <p className="muted">
            {directRating &&
              !canDeclarePace(game) &&
              t(
                "The Elo estimate uses standard analysis (D14). ",
                "Para estimar el Elo se usa el análisis estándar (D14). ",
              )}
            {t(
              "The engine runs on your device after an initial download of about 1.9 MB.",
              "El motor trabaja en tu dispositivo tras una descarga inicial de unos 1,9 MB.",
            )}
          </p>
        </>
      )}
      {inProgress && (
        <>
          <div className="rv-run-heading">
            <strong aria-live="polite">
              {status === "paused"
                ? t("Analysis paused", "Análisis en pausa")
                : purpose.current === "rating"
                  ? t("Analyzing for Elo", "Analizando para estimar el Elo")
                  : retryLimited
                    ? t("Checking critical positions", "Verificando posiciones críticas")
                    : t("Analyzing game", "Analizando partida")}
            </strong>
            <b>{Math.round((100 * progress) / total)} %</b>
          </div>
          <progress aria-label={t("Game analysis", "Análisis de partida")} value={progress} max={total} />
          <span>
            {progress} / {total} {t("positions", "posiciones")} · {t("Target", "Objetivo")} D
            {retryLimited ? "18–22" : params.depth}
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
      {running || status === "paused" ? (
        <>
          <div className="row">
            {status === "review" && (
              <button type="button" onClick={() => stop(true)}>
                <Pause />
                {t("Pause", "Pausar")}
              </button>
            )}
            {status === "paused" && (
              <button type="button" className="primary" data-run-engine onClick={() => void run("game")}>
                <Play />
                {t("Resume", "Reanudar")}
              </button>
            )}
            <button type="button" onClick={() => stop(false)}>
              <Square />
              {t("Cancel", "Cancelar")}
            </button>
          </div>
          {status === "paused" && (
            <small>
              {t(
                "Resume continues from recovered positions.",
                "Reanudar conserva las posiciones ya recuperadas.",
              )}
            </small>
          )}
        </>
      ) : (
        <>
          {!analysis && allowRating && onRatingPace && canDeclarePace(game) && (
            <PacePicker game={game} lang={lang} onChange={onRatingPace} />
          )}
          <button
            type="button"
            data-run-engine
            className={analysis ? "" : "primary"}
            onClick={() => void run("game")}
          >
            <Play />
            {analysis ? t("Analyze again", "Volver a analizar") : t("Analyze game", "Analizar partida")}
          </button>
          {directRating && (
            <button type="button" className="rv-direct-rating" onClick={() => void run("rating")}>
              <Crosshair aria-hidden="true" />
              {t("Analyze and estimate Elo", "Analizar y estimar Elo")}
            </button>
          )}
          {analysis && limited.length > 0 && analysis.pipeline?.stage === "insufficient" && (
            <button type="button" onClick={() => void run("limited")}>
              {t("Retry only incomplete positions", "Reintentar solo posiciones pendientes")} ·{" "}
              {limited.length}
            </button>
          )}
          <ReviewSettings value={params} onChange={setParams} t={t} />
        </>
      )}
    </div>
  );
  return (
    <div className="split rv">
      <div className="stack rv-board" data-recommendation={recommendation}>
        <Player game={game} color={color === "w" ? "b" : "w"} />
        <RatedBoard
          fen={diagramFen}
          score={diagramFen === fen ? visibleScore : undefined}
          lang={lang}
          color={color}
          active={false}
        >
          <Board
            lang={lang}
            fen={diagramFen}
            demonstration={!!walkthrough || diagramFen !== fen || previewing}
            color={color}
            relations={
              threat
                ? [{ from: threat.from, to: threat.to, kind: "reply", label: threat.san }]
                : diagram?.question?.arrows
            }
            onMove={
              diagram
                ? diagram.choose
                : !finished && line.length < 100 && !walkthrough
                  ? (sketch?.choose ?? explore)
                  : undefined
            }
            last={diagramFen === fen ? last : undefined}
            classification={diagram ? undefined : mark}
            onAnnotation={arrow}
            onArrow={drawing && !sketch?.choose && section === "analysis" ? arrow : undefined}
            marks={
              diagram
                ? diagram.question?.squares
                : walkthrough && last && walkthrough.at
                  ? [last.slice(2, 4)]
                  : recommendation && revealing
                    ? [recommendation.slice(0, 2)]
                    : sketch?.marks
            }
            arrows={
              diagram
                ? []
                : walkthrough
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
        <fieldset className="rv-tabs" aria-label={t("Game view", "Vista de partida")} data-section={section}>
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
        </fieldset>
        {earlyControls && engineControls}
        {walkthrough && (
          <ReviewReplay
            replay={walkthrough}
            lang={lang}
            notationLang={notationLang}
            change={navigateLine}
            close={() => {
              go(ply, [], true);
              if (walkthrough.replyOnly) selectStage("played");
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
              contrast={contrast}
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
              prefix={prefix}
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
              demonstrate={() => onDemonstrate?.(move.fen, demonstrated?.length ? demonstrated : undefined)}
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
                prefix={prefix}
                recorded={game.moves.slice(ply, ply + 12)}
                lang={lang}
                notationLang={notationLang}
                walk={navigateLine}
                close={() => focus(undefined)}
                apply={() => {
                  const moves = analysis.moves.with(ply, focusResult.assessment);
                  const positions = analysis.positions.with(ply, focusResult.root);
                  if (
                    onAnalysis(
                      summarizeAnalysis(
                        { ...analysis, moves, positions },
                        analysis.pipeline?.stage === "insufficient" || analysis.pipeline?.stage === "verified"
                          ? "finished"
                          : undefined,
                      ),
                    )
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
        {section !== "overview" &&
          !auto &&
          !revealing &&
          !walkthrough &&
          (coachInput ? (
            <Suspense fallback={<progress aria-label={t("Loading coach", "Cargando entrenador")} />}>
              <DecisionCoach
                key={section + ply + fen}
                input={coachInput}
                search={engine}
                onSearching={markComparing}
                overlay={showScene}
                level={complexity}
                setLevel={setComplexity}
                walk={navigateLine}
                busy={running}
                demonstrate={(fen) => onDemonstrate?.(fen, demonstrated?.length ? demonstrated : undefined)}
              />
            </Suspense>
          ) : (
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
          ))}
        {game.provider === "simulation" && analysis && (
          <small className="rv-status">
            {t("Analysis complete", "Análisis completo")} · {t("Training", "Entrenamiento")} ·{" "}
            {analysis.moves.length} {t("moves", "jugadas")}
          </small>
        )}
        {game.provider !== "simulation" && !running && status !== "paused" && (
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
            {analysis && (
              <>
                <button
                  className="primary rv-begin"
                  disabled={!steps.length}
                  onClick={() => {
                    tab("review");
                    const loss = strongestLoss(analysis, focusSide);
                    jump(loss ? loss.ply - 1 : steps[0]);
                  }}
                >
                  <Play aria-hidden="true" /> {t("Start review", "Comenzar revisión")}
                </button>
                {game.provider !== "simulation" && !(inProgress && purpose.current === "rating") && (
                  <RatingComparison
                    game={game}
                    onPace={onRatingPace}
                    review={(target) => {
                      if (analysis.moves[target - 1]?.color !== game.color) setBoth(true);
                      tab("review");
                      jump(target - 1);
                    }}
                    analysis={analysis}
                    history={historyProfile}
                    lang={lang}
                    upgrade={allowRating ? () => void run("rating") : undefined}
                    retry={allowRating && limited.length ? () => void run("limited") : undefined}
                  />
                )}
              </>
            )}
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
                {summary && (
                  <div className="v2-balance">
                    <div className="v2-quick">
                      {summary.worst && (
                        <button
                          onClick={() => {
                            tab("review");
                            jump((summary.worst?.ply ?? 1) - 1);
                          }}
                        >
                          {t("Largest loss", "Mayor pérdida")} · {Math.ceil(summary.worst.ply / 2)}
                        </button>
                      )}
                      {summary.resource && (
                        <button
                          onClick={() => {
                            tab("review");
                            jump((summary.resource?.ply ?? 1) - 1);
                          }}
                        >
                          {t("Best decision", "Mejor decisión")} · {Math.ceil(summary.resource.ply / 2)}
                        </button>
                      )}
                      {summary.opportunities.length > 0 && (
                        <button
                          onClick={() => {
                            tab("review");
                            jump(summary.opportunities[0].ply - 1);
                          }}
                        >
                          {t("Missed chances", "Omisiones")} · {summary.opportunities.length}
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {scope}
                <div className="v2-quick">
                  {game.provider !== "simulation" && !!summary?.missed.length && (
                    <button
                      onClick={() => {
                        const missed = summary.missed;
                        if (onRetryAll) onRetryAll(missed);
                        else onPractice(missed[0]);
                      }}
                    >
                      {t("Retry my mistakes", "Reintentar mis errores")}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      go(0);
                      tab("analysis");
                      window.scrollTo(0, 0);
                    }}
                  >
                    {t("View full game", "Ver partida completa")}
                  </button>
                </div>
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
                  onClick={() => void run("position")}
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
                    search={() => void run("deep")}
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
        {!earlyControls && engineControls}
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
