import { PieceTheme } from "./ui/pieceSet";
import { useProviderSync } from "./ui/useProviderSync";
import { mergeAnalysis } from "./domain/review-merge";
import { updateLink } from "./application/provider-sync";
import { progressSource } from "./ui/GameStatus";
import { useAutoSync } from "./ui/useAutoSync";
import { links, detach } from "./application/public-profiles";
import { Mission } from "./ui/Mission";
import { Recovery, Screen } from "./ui/Recovery";
import { queueDemonstration } from "./application/openingReview";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/manrope";
import "./style.css";
import "./ui/platform.css";
import "./ui/polish.css";
import "./ui/olive.css";
import "./ui/first-steps.css";
import "./ui/v2-polish.css";
import { entry, journey } from "./application/journey";
import { keepDrill } from "./application/activities";
const OpeningTransfer = lazy(() => import("./ui/OpeningTransfer"));
const LearningSignals = lazy(() =>
  import("./ui/LearningSignals").then((m) => ({ default: m.LearningSignals })),
);
const TodayHome = lazy(() => import("./ui/TodayHome").then((m) => ({ default: m.TodayHome })));
const Learn = lazy(() => import("./ui/TodayHome").then((m) => ({ default: m.Learn })));
import { Batch } from "./ui/Batch";
import { registerOffline } from "./infrastructure/appUpdate";
import { corrections } from "./application/repertoireReview";
import { blend } from "./application/plan";
import { mergeQueue } from "./application/batch";
const Rating = lazy(() => import("./ui/Setup").then((m) => ({ default: m.Rating })));

const TrainingPlan = lazy(() => import("./ui/TrainingPlan").then((m) => ({ default: m.TrainingPlan })));
import { londonMain } from "./application/whiteCourse";
const DeepStudy = lazy(() => import("./ui/DeepStudy"));
const StudyDownloads = lazy(() => import("./ui/StudyDownloads"));
const CourseLibrary = lazy(() => import("./ui/WhiteLibrary"));
const VariationPractice = lazy(() => import("./ui/VariationPractice"));
const CourseLesson = lazy(() => import("./ui/WhiteCourse"));
const Explorer = lazy(() => import("./ui/Explorer"));
import { useEffectEvent, useLayoutEffect, useEffect, useMemo, useState, lazy, Suspense, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  BookOpen,
  Target,
  ArrowUpRight,
  ChartNoAxesColumn,
  Layers,
  ChartNoAxesCombined,
  Play,
  Settings2,
  UserRound,
  Plus,
  Trophy,
  Route,
  Download,
  ChevronLeft,
} from "lucide-react";
import type { Visit } from "./ui/listVisit";
import { alternative, applyLine, guidedFrom, recapLine } from "./application/lessonPath";
import { freshAttempt } from "./application/practice";
import { courseFromGame, studyTrace } from "./application/game-lesson";
import { lessonsFrom } from "./application/latest-review";
import { recordCue, sawAnswer } from "./application/grade-exercise";
import { checkpoint, reviewReason, recordedLoss } from "./application/training";
import { type Profile, initial, type Attempt } from "./application/profile";
import { activeMemory, applyReview, familyReview, studyPool, mergeLibrary } from "./application/learner";
import type { Game } from "./domain/game";
import { type Exercise, exerciseKey, playableLine } from "./domain/courses";
import {
  day,
  distinct,
  fromError,
  personalDrills,
  openingHistory,
  progress,
  rank,
  review,
  reports,
  dueList,
  workout,
} from "./domain/learning";
import { makeLine } from "./domain/repertoire";
import type { AtlasLine } from "./domain/eco";
import { demos } from "./infrastructure/demo";
import { mergeGames } from "./infrastructure/import";
import { Engine } from "./infrastructure/engine";
import { localStore, download, recovery } from "./infrastructure/storage";
import { Practice, type Session, tr } from "./ui/Practice";
const Spar = lazy(() => import("./ui/Spar"));
const Social =
  import.meta.env.VITE_ARCHIVE_SERVICES === "1" ? lazy(() => import("./ui/social/Social")) : null;
const Academy = lazy(() => import("./ui/learning/Academy"));
const Hub = lazy(() => import("./ui/Hub").then((m) => ({ default: m.Hub })));
const Progress = lazy(() => import("./ui/Hub").then((m) => ({ default: m.Progress })));
const PuzzleHub = lazy(() => import("./ui/Hub").then((m) => ({ default: m.PuzzleHub })));
const PlanQuiz = lazy(() => import("./ui/PlanQuiz"));
const Welcome = lazy(() => import("./ui/Welcome"));
const Preferences = lazy(() => import("./ui/Preferences").then((m) => ({ default: m.Preferences })));
const Games = lazy(() => import("./ui/Games"));
const AnalysisView = lazy(() => import("./ui/AnalysisView"));
const RepertoireLab = lazy(() => import("./ui/RepertoireLab"));
const Repertoire = lazy(() => import("./ui/Repertoire"));
const Library = lazy(() => import("./ui/Library"));
const TransferPanel = lazy(() => import("./ui/TransferPanel"));
const LearningPath = lazy(() => import("./ui/LearningPath").then((m) => ({ default: m.LearningPath })));
const PersonalTactics = lazy(() => import("./ui/PersonalTactics"));
const Share =
  import.meta.env.VITE_ARCHIVE_SERVICES === "1"
    ? lazy(() => import("./ui/Share").then((m) => ({ default: m.Share })))
    : null;
const Prepare = lazy(() => import("./ui/Prepare"));
const Explore = lazy(() => import("./ui/Explore"));
const Trends = lazy(() => import("./ui/Trends"));
const Demo = lazy(() => import("./ui/Demo"));
const Linked = lazy(() => import("./ui/Linked"));
const Workshop = lazy(() => import("./ui/Workshop").then((m) => ({ default: m.Workshop })));
const Insights = lazy(() => import("./ui/Insights"));
const tour = new URLSearchParams(location.search).get("tour") === "1";
type Local = {
  follow?: Awaited<ReturnType<typeof localStore>>["follow"];
  automatic?: Awaited<ReturnType<typeof localStore>>["automatic"];
  fresh?: boolean;
  profile: Profile;
  save: (p: Profile) => Promise<void>;
};
function App({ store }: { store: Local }) {
  const [p, set] = useState(store.profile);
  const temporary = !store.automatic;
  const [error, fail] = useState("");
  const [saving, busy] = useState(0);
  const pending = useRef(0);
  async function persist(profile: Profile) {
    pending.current++;
    busy((x) => x + 1);
    try {
      await store.save(profile);
      if (profile.sync?.auto || profile.batch?.state === "working") providerSync.announce();
      fail("");
    } catch (e) {
      fail((e as Error)?.message || "storage");
      throw e;
    } finally {
      pending.current--;
      busy((x) => x - 1);
    }
  }
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (pending.current || error) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [error]);
  async function restore(profile: Profile) {
    await persist(profile);
    engine.dispose();

    sparAt("");
    visits.current = { games: {}, insights: {} };
    set(profile);
    current.current = profile;
  }
  const current = useRef(p);
  const [hash, route] = useState(() => entry(p, !!store.fresh, location.hash.slice(1)));
  // On standalone restart there may be no browser history. Reconstruct only
  // the incomplete setup steps. Explicit links always retain their target.
  useLayoutEffect(() => {
    if (location.hash || !["rating", "connect"].includes(hash.split("/")[0])) return;
    history.replaceState({ ...history.state, setupVisit: true }, "", "#rating");
    if (hash.startsWith("connect")) history.pushState({ setupVisit: true }, "", "#connect");
    if (hash.startsWith("connect/")) history.pushState({ setupVisit: true }, "", "#" + hash);
  }, [hash]);
  const gameOrigin: string = [
    "home",
    "transfer",
    "insights",
    "today",
    "explore",
    "prepare",
    "trends",
    "path",
    "tactics",
  ].includes(history.state?.reviewFrom)
    ? history.state.reviewFrom
    : "games";
  const visits = useRef<{ games: Visit; insights: Visit }>({ games: {}, insights: {} });
  const [observed, observe] = useState<Map<string, string[]>>();
  const [fen, sparAt] = useState("");
  const [sparColor, setSparColor] = useState<"w" | "b">();
  const [time, refresh] = useState(Date.now);
  const [notice, notify] = useState("");
  const [offline, disconnect] = useState(!navigator.onLine);
  const [manual, setManual] = useState(false);
  const [engine] = useState(() => new Engine());
  const [area, id, n, requestedView] = hash.split("/");
  const lang = p.lang,
    t = tr(lang);
  const go = (path: string) => {
    // Consume this explicit action once. A reload or external link must not start polling.
    if (path === "games/just-played") {
      providerSync.expectGame();
      path = "games";
    }
    if (area === "connect" && (path === "today" || path === "training" || path === "home")) {
      history.replaceState(null, "", "#" + path);
    } else {
      location.hash = path;
      if (path === "connect" || path === "rating" || path.startsWith("connect/"))
        history.replaceState({ ...history.state, setupVisit: true }, "");
    }
    route(path);
  };
  function replace(profile: Profile) {
    set(profile);
    current.current = profile;
    return persist(profile).catch(() => {});
  }
  const [batchProgress] = useState(progressSource);
  const providerSync = useProviderSync(
    p,
    current,
    store,
    persist,
    (profile) => {
      current.current = profile;
      set(profile);
    },
    () => !error && !pending.current && !manual,
    !temporary && !tour,
  );
  const autoSync = useAutoSync(
    p,
    current,
    replace,
    !!error ||
      manual ||
      saving > 0 ||
      ["lesson", "analysis", "spar", "tactics", "today", "academy", "study"].includes(area),
    store,
  );
  const change = (values: Partial<Profile>) => replace({ ...current.current, ...values });
  function cue(fen: string, solutions?: string[]) {
    const seen = current.current.cues;
    if (seen?.[0]?.fen === fen && seen[0].solutions === solutions && Date.now() - seen[0].at < 1000) return;
    void change({ cues: recordCue(seen, fen, Date.now(), solutions) });
  }
  const hashChanged = useEffectEvent(() => {
    const now = current.current;
    let next = entry(now, !!store.fresh, location.hash.slice(1));
    const setupVisit = history.state?.setupVisit;
    if (setupVisit && now.onboarded && /^(rating|connect)(\/|$)/.test(next)) {
      next = "home";
      history.replaceState(null, "", "#home");
    } else if (next === "rating" && now.onboarding?.step === "choice") {
      change({ onboarding: { version: 1, step: "level" } });
    } else if (next === "connect" && now.onboarding?.step === "import") {
      change({ onboarding: { version: 1, step: "choice" } });
    }
    if (now.onboarding?.step === "diagnosis" && next !== "training") change({ onboarding: undefined });
    route(next);
    refresh(Date.now());
  });
  useEffect(() => {
    const update = () => hashChanged();
    const net = () => {
      disconnect(!navigator.onLine);
      refresh(Date.now());
    };
    document.addEventListener("visibilitychange", net);
    window.addEventListener("hashchange", update);
    window.addEventListener("offline", net);
    window.addEventListener("online", net);
    const timer = setInterval(() => refresh(Date.now()), 30000);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", net);
      window.removeEventListener("hashchange", update);
      window.removeEventListener("online", net);
      window.removeEventListener("offline", net);
      engine.dispose();
    };
  }, [engine]);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const system = matchMedia("(prefers-color-scheme: light)");
    const sync = () => {
      const light = p.systemTheme ? system.matches : p.light;
      root.dataset.theme = light ? "light" : "dark";
      document
        .querySelector("meta[name=theme-color]")
        ?.setAttribute(
          "content",
          light
            ? "#f7f5f0"
            : p.palette === "olive"
              ? "#212320"
              : p.palette === "ocean"
                ? "#101b2c"
                : "#242320",
        );
    };
    root.lang = lang;
    root.dataset.audio = String(!!p.audio);
    root.dataset.haptics = String(!!p.haptics);
    root.dataset.palette = p.palette ?? "classic";
    root.dataset.board = p.board ?? "classic";
    root.dataset.contrast = String(p.contrast);
    sync();
    if (p.systemTheme) system.addEventListener("change", sync);
    return () => system.removeEventListener("change", sync);
  }, [lang, p.audio, p.board, p.palette, p.light, p.contrast, p.haptics, p.systemTheme]);
  const focusedArea = useRef<string>("");
  useLayoutEffect(() => {
    const label = tr(lang);
    const titles: Record<string, string> = {
      study: label("Study", "Estudio"),
      packages: label("Offline courses", "Cursos sin conexión"),
      academy: label("Academy", "Academia"),
      learn: label("Learn", "Aprender"),
      home: label("Today", "Hoy"),
      rating: label("Your level", "Tu nivel"),
      connect: label("Connect", "Conecta"),
      training: label("Training plan", "Plan de práctica"),
      path: label("Learning path", "Ruta de aprendizaje"),
      tactics: label("Personal puzzles", "Problemas personales"),
      social: label("Community", "Comunidad"),
      share: label("Share repertoire", "Compartir repertorio"),
      prepare: label("Opponent preparation", "Preparar rival"),
      explore: label("Position explorer", "Explorador de posiciones"),
      trends: label("Learning trends", "Evolución del aprendizaje"),
      demo: label("Synthetic tour", "Recorrido de ejemplo"),
      workshop: label("Decision workshop", "Taller de decisiones"),
      today: label("Today", "Hoy"),
      welcome: label("Profile", "Perfil"),
      openings: label("Openings", "Aperturas"),
      practice: label("Practice", "Práctica"),
      games: label("Games", "Partidas"),
      analysis: label("Game analysis", "Análisis de partida"),
      transfer: label("Learning transfer", "Aplicación en partidas"),
      insights: label("Insights", "Tendencias"),
      repertoire: label("Repertoire", "Repertorio"),
      puzzles: label("Puzzles", "Ejercicios"),
      lesson: label("Lesson", "Lección"),
      plans: label("Plans", "Planes"),
      progress: label("Progress", "Progreso"),
      settings: label("Settings", "Ajustes"),
      spar: label("Play", "Jugar"),
    };
    document.title = "Tempofoil · " + (titles[area] ?? titles.today);
    if (focusedArea.current === area) return;
    focusedArea.current = area;
    window.scrollTo(0, 0);
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [area, lang]);
  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => notify(""), 4000);
      return () => clearTimeout(timer);
    }
  }, [notice]);
  const [catalog, index] = useState<typeof import("./infrastructure/eco")>();
  const [education, setEducation] = useState<typeof import("./domain/education")>();
  const needEducation = !!(p.trainingPlan || p.drill?.items.some((q) => q.line?.startsWith("eco-")));
  useEffect(() => {
    if (needEducation && !education) void import("./domain/education").then(setEducation);
  }, [needEducation, education]);
  const needCatalog = !!(
    p.games.length ||
    area === "openings" ||
    area === "lesson" ||
    p.session?.attempt?.answer ||
    p.lines.length ||
    p.drill?.items.some((q) => q.line?.startsWith("eco-")) ||
    p.session?.items.some((q) => q.line?.startsWith("eco-")) ||
    p.trainingPlan
  );
  useEffect(() => {
    if (needCatalog && !catalog) void import("./infrastructure/eco").then(index);
  }, [needCatalog, catalog]);
  const rows = useMemo(
    () => (catalog ? reports(p.games, p.analyses, p.lines, catalog.identify) : []),
    [catalog, p.games, p.analyses, p.lines],
  );
  const { relevant, real } = useMemo(() => studyPool(rows, p.sync), [rows, p.sync]);
  const practiceMemory = useMemo(
    () => activeMemory({ games: p.games, study: p.study, sync: p.sync }),
    [p.games, p.study, p.sync],
  );
  const ranked = useMemo(() => rank(relevant, practiceMemory, time), [relevant, practiceMemory, time]);
  const stats = progress(p.study.history, time);
  const start = (items: Exercise[], mode: Session["mode"], masteryTest?: boolean) => {
    if (mode === "mixed" || mode === "timed") items = distinct(items);
    if (mode === "recall" || mode === "guided") items = playableLine(items);
    if (!items.length) {
      notify(t("No moves for this side.", "No hay jugadas para este lado."));
      return;
    }
    if (mode === "daily") return go("today");
    const newLines = items.flatMap((q) => {
      if (!q.line?.startsWith("eco-")) return [];
      const id = q.line.slice(4);
      return [catalog?.lessonLine(id)?.sourceId ?? id];
    });
    change({
      ...(newLines.length
        ? { recent: [...new Set([...newLines, ...(current.current.recent ?? [])])].slice(0, 30) }
        : {}),
      onboarding: undefined,
      ...keepDrill(current.current, {
        mode,
        masteryTest,
        budget: mode === "mixed" ? current.current.sessionSeconds : undefined,
        items,
        index: 0,
        day: day(Date.now()),
        origin:
          area === "lesson"
            ? (current.current.drill?.origin ?? "practice")
            : location.hash.slice(1) || "practice",
      }),
    });
    runDrill((v) => v + 1);
    go("lesson");
    if (area === "analysis" || area === "lesson")
      history.replaceState({ ...history.state, reviewFrom: gameOrigin }, "");
  };
  const spar = (fen: string, color?: "w" | "b", source?: string, model?: Map<string, string[]>) => {
    observe(model);
    if (source) notify(source);
    setSparColor(color);
    sparAt(fen);
    go("spar");
  };
  const reviewActions = (source: Pick<Game, "color">) => ({
    games: relevant.map((r) => r.game),
    reviewFamily: (line: AtlasLine) => {
      const decisions = familyReview(real, p.analyses, line.family, source.color);
      if (!decisions.length) return;
      return () => {
        const items: Exercise[] = [];
        const keys = new Set<string>();
        for (const { game, move } of decisions) {
          const q = fromError(game, move);
          if (!q || keys.has(exerciseKey(q))) continue;
          keys.add(exerciseKey(q));
          items.push(q);
          if (items.length >= (p.decisions ?? 5)) break;
        }
        if (items.length) start(items, "recall");
      };
    },
    reviewGame: (g: Game, ply: number) => go("analysis/" + g.id + "/" + ply),
    studyLine: async (line: AtlasLine, mode: "family" | "practice" | "save" | "explore") => {
      if (mode === "explore") return go("openings/eco/" + line.id);
      const color = source.color;
      if (mode === "practice") return go("study/" + line.id + "/" + color + "/practice-0");
      if (mode === "save") {
        if (p.lines.length >= 2000) return notify(t("Repertoire is full", "El repertorio está lleno"));
        const cut = line.warnings.findIndex((w, i) => !!w && (i % 2 ? "b" : "w") === color);
        const moves =
          cut === -1 ? line.moves : [...line.moves.slice(0, cut), line.warnings[cut]?.[0] ?? line.moves[cut]];
        if (!p.lines.some((l) => l.color === color && l.moves.join() === moves.join()))
          change({
            lines: [
              ...p.lines,
              makeLine((lang === "es" ? line.nameEs : line.name).slice(0, 120), color, moves),
            ],
          });
        notify(
          cut === -1
            ? t("Saved in your repertoire", "Guardada en tu repertorio")
            : t("Saved with a tactical correction", "Guardada con una corrección táctica"),
        );
        return;
      }
      const path = location.hash;
      const { lesson } = await import("./domain/education");
      if (path !== location.hash) return;
      const relatives = (catalog?.atlas ?? [])
        .filter((l) => l.family === line.family && l.id !== line.id)
        .sort((a, b) => a.moves.length - b.moves.length);
      const items = [line, ...relatives.slice(0, 6)].flatMap((l) => lesson(l, color, "puzzle", p.elo));
      start(distinct(items).slice(0, p.decisions ?? 5), "mixed");
    },
  });
  const openGame = (g: Game, ply?: number, view?: "solution") => {
    const reviewFrom = area;
    go("analysis/" + g.id + (ply === undefined ? "" : "/" + ply + (view === "solution" ? "/solution" : "")));
    history.replaceState({ ...history.state, reviewFrom }, "");
  };
  const game = p.games.find((g) => g.id === id);
  const bookmarks = p.bookmarks[id] ?? [];
  const due = useMemo(() => dueList(practiceMemory, time), [practiceMemory, time]);
  const savedSession = p.session && p.session.index < p.session.items.length ? p.session : undefined;
  const planned = useMemo(() => {
    if (!p.trainingPlan || !education || !catalog) return [];
    return blend(p.trainingPlan, p.decisions ?? 5, p.elo, (id, color, elo) => {
      const line = catalog.byId.get(id);
      return line ? education.lesson(line, color, "puzzle", elo) : [];
    });
  }, [catalog, education, p.trainingPlan, p.decisions, p.elo]);
  const daily = {
    mode: "daily" as const,
    items: savedSession?.items ?? workout(practiceMemory, ranked, p.decisions ?? 5, time, planned),
    budget: savedSession ? savedSession.budget : p.sessionSeconds,
    elapsed: savedSession?.elapsed,
    paused: savedSession?.paused,
    start: savedSession?.index,
    attempt: savedSession?.attempt,
    missed: savedSession?.missed,
    evidence: savedSession?.evidence,
  };
  const drill = p.drill;
  const base: Session = area === "lesson" && drill ? { ...drill, start: drill.index } : daily;
  const protect = useMemo(
    () => corrections(p.lines.length ? (catalog?.atlas ?? []) : [], p.lines.length ? p.analyses : {}),
    [catalog, p.analyses, p.lines.length],
  );
  const items = useMemo(
    () => (base.items.some((q) => q.kind === "personal") ? base.items.map(protect) : base.items),
    [base.items, protect],
  );
  const session: Session = { ...base, items };
  const resume = area === "today" && drill?.items[drill.index];
  const at = session.start ?? 0;
  const exercise = session.items[at];
  const studying = exercise?.line?.startsWith("eco-")
    ? catalog?.lessonLine(exercise.line.slice(4))
    : undefined;
  const lineFor = (q: Exercise) =>
    q.line?.startsWith("eco-") ? catalog?.lessonLine(q.line.slice(4)) : undefined;
  const lastItem = session.items.at(-1);
  const courseColor = session.items[0]?.fen.split(" ")[1] === "b" ? "b" : "w";
  const courseStudy =
    area === "lesson" &&
    (session.mode === "guided" || session.mode === "recall") &&
    !!drill &&
    (courseColor === "b"
      ? drill.origin.startsWith("openings/black/") || drill.origin.startsWith("openings/eco/")
      : drill.origin === "openings/london" || drill.origin.startsWith("openings/learn/"));
  const [materials, setMaterials] = useState<typeof import("./infrastructure/whiteTraining")>();
  useEffect(() => {
    if (courseStudy && !materials) void import("./infrastructure/whiteTraining").then(setMaterials);
  }, [courseStudy, materials]);
  const endLine =
    lastItem && catalog && at === session.items.length
      ? recapLine(lastItem, lineFor(lastItem), session.lastSolution, catalog.exact)
      : undefined;
  const activeLine = studying ?? endLine;
  const activePly = (exercise ?? lastItem)?.ply;
  const step = useMemo(() => {
    if (!courseStudy || !materials || !activeLine || activePly === undefined) return;
    return materials.courseStep(
      materials.bookFor(courseColor).family(activeLine),
      activeLine,
      activePly,
      lang,
      p.elo,
      courseColor,
    );
  }, [courseStudy, materials, activeLine, activePly, lang, p.elo, courseColor]);
  async function followLesson(stage: "guided" | "recall" | "apply", previous: Exercise[]) {
    const hash = location.hash;
    const [source, lessons] = await Promise.all([
      catalog ?? import("./infrastructure/eco"),
      education ?? import("./domain/education"),
    ]);
    if (hash !== location.hash) return;
    const first = previous[0];
    const line = first.line?.startsWith("eco-") ? source.lessonLine(first.line.slice(4)) : undefined;
    if (stage === "guided") start(guidedFrom(first, line, source.exact, lessons.lesson, p.elo), "guided");
    else if (stage === "recall")
      start(
        line ? lessons.lesson(line, first.fen.split(" ")[1] === "w" ? "w" : "b", "recall", p.elo) : previous,
        "recall",
      );
    else start(applyLine(previous, line, source.exact, lessons.lesson, p.elo), "mixed");
    window.scrollTo(0, 0);
  }
  const original = exercise?.source ? rows.find((row) => row.game.id === exercise.source) : undefined;
  const courseLink = useMemo(() => {
    if (!original || !catalog) return;
    const { game, opening } = original;
    const trace = studyTrace(game, openingHistory(game, 128), p, catalog.lessonLine);
    const matched = opening && catalog.lookup(opening.fen);
    return courseFromGame(trace, game.color, matched, true);
  }, [original, catalog, p]);
  const [drillRun, runDrill] = useState(0);
  const saveAttempt = (attempt: Attempt, elapsed: number) =>
    change(checkpoint(current.current, { ...session, elapsed }, Date.now(), at, attempt));
  const saveTime = (elapsed: number, paused: boolean) => {
    const profile = current.current;
    const daily = session.mode === "daily";
    const slot = daily ? profile.session : profile.drill;
    // Ignore obsolete timers on replay, navigation or a completed session.
    if (
      slot !== (daily ? p.session : p.drill) ||
      !exercise ||
      (slot && slot.index !== at && slot.index < slot.items.length)
    )
      return;
    if (slot && slot.index === at) {
      if ((slot.elapsed ?? 0) > elapsed || (slot.elapsed === elapsed && !!slot.paused === paused)) return;
      if (daily) change({ lastWorkout: "daily", session: { ...slot, elapsed, paused } });
      else if (profile.drill) change({ lastWorkout: "lesson", drill: { ...profile.drill, elapsed, paused } });
    } else if (daily)
      change(
        checkpoint(
          profile,
          { ...session, elapsed, paused },
          Date.now(),
          at,
          session.attempt ?? freshAttempt(),
        ),
      );
  };
  const exit = area === "lesson" ? drill?.origin : area === "spar" ? "practice" : undefined;
  const hub = { p, change, ranked, go, spar, start };
  const sections = [
    ["home", House, t("Today", "Hoy")],
    ["openings", BookOpen, t("Openings", "Aperturas")],
    ["games", Layers, t("My games", "Mis partidas")],
    ["progress", ChartNoAxesColumn, t("Progress", "Progreso")],
  ] as const;
  const active = ["home", "today"].includes(area)
    ? "home"
    : ["games", "insights", "analysis", "training", "prepare"].includes(area)
      ? "games"
      : ["progress", "trends", "transfer", "social"].includes(area)
        ? "progress"
        : ["welcome", "settings", "demo", "rating", "connect"].includes(area)
          ? undefined
          : "openings";
  const nav = (
    <nav aria-label={t("Main", "Principal")}>
      {sections.map(([path, Icon, title]) => (
        <a key={path} href={"#" + path} aria-current={active === path ? "page" : undefined}>
          <Icon />
          <span>{title}</span>
        </a>
      ))}
    </nav>
  );
  function gamesChanged(games: Game[], sync = p.sync, imported?: Game[]) {
    sparAt("");
    const latest = current.current;
    const switching = sync?.provider !== latest.sync?.provider || sync?.username !== latest.sync?.username;
    const batch = imported?.length || switching ? mergeQueue(latest, games, sync, imported) : latest.batch;
    change({
      ...mergeLibrary(latest, games, sync),
      batch,
      linkedProfiles: links(latest, sync),
      ...(area === "connect" && imported?.length
        ? { onboarded: true, onboarding: { version: 1 as const, step: "diagnosis" as const } }
        : {}),
    });
    if (area === "connect" && imported?.length) go("training");
  }
  const preparing = (
    <section role="status" className="loading-view">
      <img src="/icon.svg" alt="" width={36} height={36} />
      <strong>
        {area === "home" || area === "training"
          ? t("Preparing your training…", "Preparando tu entrenamiento…")
          : t("Opening Tempofoil…", "Abriendo Tempofoil…")}
      </strong>
      <progress aria-label={t("Loading", "Cargando")} />
    </section>
  );
  function render() {
    if (tour && ["settings", "share", "social", "welcome", "games", "connect", "prepare"].includes(area))
      return <Demo p={p} />;
    switch (area) {
      case "home":
        if ((p.games.length && !catalog) || (p.trainingPlan && (!education || !catalog))) return preparing;
        return (
          <TodayHome
            retryGame={({ game }) => {
              const a = p.analyses[game.id];
              if (a) {
                const tasks = lessonsFrom(a, game.color).missed.flatMap((m) => fromError(game, m) ?? []);
                if (tasks.length) start(tasks, "recall");
              }
            }}
            {...{ p, change, go, catalog, ranked, planned, progress: batchProgress, openGame }}
            now={time}
            rows={real}
            memory={practiceMemory}
          />
        );
      case "learn":
        return <Learn p={p} />;
      case "rating":
        return <Rating p={p} change={change} go={tour ? () => go("demo") : go} />;
      case "training":
        if (!catalog && p.games.length)
          return (
            <p role="status">
              {t(
                "Identifying openings and preparing your plan…",
                "Identificando aperturas y preparando tu plan…",
              )}
            </p>
          );
        return (
          <TrainingPlan
            p={p}
            change={change}
            go={go}
            rows={relevant.filter((r) => r.game.provider !== "demo")}
            start={start}
          />
        );
      case "welcome":
        return (
          <Welcome
            p={p}
            change={change}
            go={go}
            loadDemo={() => gamesChanged(mergeGames(p.games, demos()))}
          />
        );
      case "plans":
        return <PlanQuiz ranked={ranked} lang={lang} start={start} />;
      case "openings":
        if (id === "shuffle" && !n)
          return <CourseLibrary key={id} shuffle color="w" study={p.study} lang={lang} />;
        if (id === "shuffle" && n) {
          const [side, selected] = n.split(":");
          return (
            <VariationPractice
              profile={p}
              rows={relevant}
              onSpar={spar}
              onRepertoire={(items) => start(items, "recall")}
              key={n}
              study={p.study}
              color={side === "b" ? "b" : "w"}
              id={selected}
              lang={lang}
              record={(exercise, correct, assisted, sourceId) => {
                const previous = current.current;
                change({
                  study: review(previous.study, exercise, correct, assisted, Date.now()),
                  recent: [...new Set([sourceId, ...(previous.recent ?? [])])].slice(0, 30),
                });
              }}
            />
          );
        }
        if (id === "white" || (id === "black" && !n))
          return <CourseLibrary key={id} color={id === "black" ? "b" : "w"} study={p.study} lang={lang} />;
        if (id === "london" || id === "learn" || id === "black") {
          const selected = id === "london" ? londonMain.id : n;
          return (
            <CourseLesson
              onMiss={(q) => change({ study: queueDemonstration(current.current.study, q, Date.now()) })}
              color={id === "black" ? "b" : "w"}
              study={p.study}
              key={id + selected}
              id={selected}
              lang={lang}
              elo={p.elo}
              start={start}
            />
          );
        }
        if (!id || id === "eco")
          return (
            <Explorer
              p={p}
              patch={change}
              start={start}
              go={go}
              asBlack={n?.startsWith("b:")}
              id={n?.replace(/^b:/, "")}
            />
          );
        return (
          <>
            {id === "courses" && (
              <a className="catalog-return" href="#openings">
                <ChevronLeft />
                {t("All openings", "Todas las aperturas")}
              </a>
            )}
            <Library
              study={p.study}
              lang={lang}
              onStart={start}
              onSpar={spar}
              onSave={(name, color, moves) => {
                if (p.lines.length >= 2000) {
                  notify(t("Repertoire is full", "El repertorio está lleno"));
                  return;
                }
                if (!p.lines.some((l) => l.moves.join() === moves.join() && l.color === color))
                  change({ lines: [...p.lines, makeLine(name, color, moves)] });
                notify(t("Saved in your repertoire", "Guardada en tu repertorio"));
              }}
            />
          </>
        );
      case "connect":
      case "games":
        return (
          <div className={area === "connect" ? "link-games stack" : "stack"}>
            <Games
              key={area + "/" + (id ?? "")}
              method={area === "connect" || id === "pgn" ? id : undefined}
              connections={
                <Suspense fallback={null}>
                  {!temporary && <Linked p={p} change={change} onImport={gamesChanged} />}
                </Suspense>
              }
              analyses={p.analyses}
              setup={area === "connect" ? { p, go, change } : undefined}
              providerSync={providerSync}
              progress={batchProgress}
              onConnected={() => {
                if (area === "connect") {
                  change({ onboarded: true, onboarding: { version: 1, step: "diagnosis" } });
                  go("training");
                }
              }}
              setAutomatic={(auto) => {
                if (p.sync) {
                  if (!auto) providerSync.cancel();
                  change(updateLink(p, { ...p.sync, auto }));
                }
              }}
              onDisconnect={() => {
                providerSync.cancel();
                if (p.sync) change(detach(p, p.sync));
              }}
              visit={visits.current.games}
              lang={lang}
              games={p.games}
              sync={p.sync}
              onImport={gamesChanged}
              onReview={openGame}
              onDemo={() => gamesChanged(mergeGames(p.games, demos()))}
              analyzed={Object.keys(p.analyses)}
              opening={(g) => {
                const opening = rows.find((r) => r.game.id === g.id)?.opening;
                return opening
                  ? lang === "es"
                    ? (opening.nameEs ?? opening.name)
                    : opening.name
                  : t("Unclassified", "Sin clasificar");
              }}
            />
          </div>
        );
      case "analysis":
        if (game)
          return (
            <div className="stack review-page">
              <div className="row spread review-heading">
                <h1>
                  {t("Game analysis", "Análisis de partida")}
                  {game.provider === "demo" && <small> · Demo</small>}
                </h1>
                <button className="plain" onClick={() => go(gameOrigin)}>
                  <ChevronLeft />
                  {gameOrigin === "trends"
                    ? t("Learning trends", "Evolución del aprendizaje")
                    : gameOrigin === "prepare"
                      ? t("Opponent preparation", "Preparar rival")
                      : gameOrigin === "explore"
                        ? t("Position explorer", "Explorador de posiciones")
                        : gameOrigin === "transfer"
                          ? t("Applied in your games", "Lo aplicaste en tus partidas")
                          : gameOrigin === "insights"
                            ? t("Insights", "Tendencias")
                            : gameOrigin === "tactics"
                              ? t("Personal puzzles", "Problemas personales")
                              : gameOrigin === "path"
                                ? t("Learning path", "Ruta de aprendizaje")
                                : gameOrigin === "today" || gameOrigin === "home"
                                  ? t("Today", "Hoy")
                                  : t("Games", "Partidas")}
                </button>
              </div>
              <AnalysisView
                historyProfile={p}
                batchProgress={batchProgress}
                elo={p.elo}
                remember={(ply) => {
                  const last = current.current.lastReview;
                  if (last?.id !== game.id || last.ply !== ply)
                    void change({ lastReview: { id: game.id, ply } });
                }}
                onDemonstrate={cue}
                initialSolution={requestedView === "solution"}
                key={game.id}
                notationLang={p.notationLang ?? "en"}
                lines={p.lines}
                actions={reviewActions(game)}
                busy={setManual}
                durable={!temporary && !tour}
                game={game}
                analysis={p.analyses[id]}
                settings={p.settings}
                engine={engine}
                lang={lang}
                onRatingPace={(ratingPace) => {
                  const games = current.current.games.map((g) =>
                    g.id === game.id && g.provider === "pgn" && g.timeControl === "?" && !g.timeClass
                      ? { ...g, ratingPace }
                      : g,
                  );
                  void change({ games });
                }}
                onAnalysis={(a) => {
                  const at = Date.now();
                  const owner = current.current.games.find((row) => row.id === game.id);
                  const merged = owner && mergeAnalysis(current.current.analyses[game.id], a, owner);
                  if (!merged || !owner) {
                    notify(t("Previous analysis kept.", "Se conservó el análisis anterior."));
                    return false;
                  }
                  const update = applyReview(current.current, owner, merged, at, () =>
                    window.confirm(
                      t(
                        "This search cannot confirm some earlier solutions. Replace the analysis and remove those linked exercises and review dates? Cancel to keep them.",
                        "Esta búsqueda no confirma algunas soluciones anteriores. ¿Reemplazar el análisis y quitar esos ejercicios y fechas de repaso? Cancela para conservarlos.",
                      ),
                    ),
                  );
                  if (!update.analyses) {
                    notify(t("Previous analysis kept.", "Se conservó el análisis anterior."));
                    return false;
                  }

                  refresh(at);
                  change(update);
                  return true;
                }}
                saved={p.saved.filter((q) => q.source === game.id).map((q) => q.ply)}
                onSave={(m) => {
                  const q = fromError(game, m);
                  if (q) change({ saved: distinct([q, ...current.current.saved]) });
                }}
                onRetryAll={(moves) => {
                  const tasks = moves.flatMap((m) => fromError(game, m) ?? []);
                  if (tasks.length) start(tasks, "recall");
                }}
                onPractice={(m) => {
                  const q = fromError(game, m);
                  if (q) {
                    change({ saved: distinct([q, ...current.current.saved]) });
                    start([q], "recall");
                  }
                }}
                onSpar={spar}
                bookmarks={bookmarks}
                onBookmark={(ply) =>
                  change({
                    bookmarks: {
                      ...p.bookmarks,
                      [id]: bookmarks.includes(ply)
                        ? bookmarks.filter((x) => x !== ply)
                        : [...bookmarks, ply],
                    },
                  })
                }
                initialPly={n && Number.isSafeInteger(Number(n)) ? Number(n) : undefined}
              />
            </div>
          );
        return <button onClick={() => go("games")}>{t("Go to games", "Ver partidas")}</button>;
      case "transfer":
        return <TransferPanel p={p} rows={relevant} open={openGame} go={go} />;
      case "insights":
        return (
          <>
            <Insights
              p={p}
              onSession={(items) => start(items, "mixed")}
              lines={p.lines}
              visit={visits.current.insights}
              rows={relevant}
              analyses={p.analyses}
              onPlan={() => go("training")}
              onLine={(line) => go("openings/eco/" + line)}
              lang={lang}
              onReview={openGame}
              onPractice={(q) => start([q], "recall")}
              memory={practiceMemory}
              onImport={() => go("games")}
            />
            {p.sync && (
              <p className="muted">
                {p.sync.provider} · @{p.sync.username} + PGN
              </p>
            )}
            <a className="tf-trend-link" href="#trends">
              {t("Compare 7, 30 and 90 days", "Comparar 7, 30 y 90 días")}
              <ChartNoAxesCombined />
            </a>
            <button onClick={() => go("transfer")}>
              {t("Applied in your games", "Lo aplicaste en tus partidas")}
            </button>
          </>
        );
      case "path":
        return (
          <LearningPath
            key={hash}
            id={id}
            side={n === "b" ? "b" : "w"}
            action={requestedView}
            p={p}
            rows={relevant}
            start={start}
            update={change}
          />
        );
      case "tactics":
        return <PersonalTactics p={p} rows={relevant} change={change} open={openGame} engine={engine} />;
      case "share":
        if (!Share) return <Learn p={p} />;
        if (temporary)
          return (
            <p>
              {t(
                "Sharing is unavailable in a temporary session.",
                "No se puede compartir en una sesión temporal.",
              )}
            </p>
          );
        return <Share key={id} p={p} change={change} go={go} token={id} />;
      case "prepare":
        return (
          <Prepare
            onSpar={(fen, side, model) => spar(fen, side, undefined, model)}
            p={p}
            rows={relevant}
            start={start}
            open={openGame}
          />
        );
      case "explore":
        return <Explore localOnly={temporary} p={p} rows={relevant} start={start} open={openGame} id={id} />;
      case "trends":
        return <Trends p={p} rows={real} start={start} open={openGame} />;
      case "demo":
        return <Demo p={p} />;
      case "study":
        return (
          <DeepStudy
            key={hash}
            {...{ p, go, change, start }}
            id={id}
            side={n === "b" ? "b" : "w"}
            action={requestedView}
          />
        );
      case "packages":
        return <StudyDownloads lang={lang} />;
      case "social":
        if (!Social) return <Learn p={p} />;
        return (
          <Social tab={id} slug={n} p={p} change={change} go={go} offline={offline} temporary={temporary} />
        );
      case "academy":
        return (
          <Academy key={id ?? "root"} slug={id} p={p} change={change} go={go} start={start} rows={real} />
        );
      case "workshop":
        return <Workshop p={p} start={start} />;
      case "practice":
        return <Hub {...hub} />;
      case "puzzles":
        return <PuzzleHub {...hub} />;
      case "progress":
        return (
          <>
            <Progress {...hub} />
            <OpeningTransfer p={p} rows={real} />
            <LearningSignals p={p} rows={real} />
          </>
        );
      case "settings":
        return (
          <Preferences
            autoSync={autoSync}
            showAccount={id === "account"}
            p={p}
            change={change}
            replace={restore}
            onLink={() => go("games")}
            temporary={temporary}
            storageBlocked={temporary || saving > 0 || !!error}
            offline={offline}
          />
        );
      case "repertoire":
        return (
          <>
            <RepertoireLab
              p={p}
              rows={relevant}
              change={change}
              start={start}
              go={go}
              game={game}
              ply={n ? Number(n) : undefined}
            >
              <Repertoire
                onSpar={spar}
                lang={lang}
                lines={p.lines}
                onChange={(lines) => {
                  const valid = new Set(
                    lines.flatMap(personalDrills).map((q) => q.line + exerciseKey(q) + q.solutions.join()),
                  );
                  const memory = Object.fromEntries(
                    Object.entries(p.study.memory).filter(([, m]) => {
                      const q = m.exercise;
                      return q.kind !== "personal" || valid.has(q.line + exerciseKey(q) + q.solutions.join());
                    }),
                  );
                  const affected = (q: Exercise) =>
                    q.kind === "personal" && !valid.has(q.line + exerciseKey(q) + q.solutions.join());
                  change({
                    lines,
                    study: { ...p.study, memory },
                    saved: p.saved.filter((q) => !affected(q)),
                    session: p.session?.items.some(affected) ? undefined : p.session,
                    drill: p.drill?.items.some(affected) ? undefined : p.drill,
                    pausedDrills: p.pausedDrills?.filter((d) => !d.items.some(affected)),
                  });
                }}
                onTrain={(l, ply = 0) =>
                  start(
                    personalDrills(l).filter((q) => (q.ply ?? 0) >= ply),
                    "recall",
                  )
                }
              />
            </RepertoireLab>
            <a className="tf-trend-link" href="#openings">
              {t("Opening library", "Biblioteca de aperturas")}
              <ArrowUpRight />
            </a>
          </>
        );
      case "spar":
        if (fen)
          return (
            <Spar
              reviewActions={reviewActions}
              notationLang={p.notationLang}
              observed={observed}
              initialColor={sparColor}
              fen={fen}
              lang={lang}
              engine={engine}
              elo={p.elo}
            />
          );
        return <Hub {...hub} />;
      default:
        if (courseStudy && (!materials || !catalog))
          return <progress aria-label={t("Loading the lesson", "Cargando la lección")} />;
        if (exercise?.kind === "personal" && p.lines.length && !catalog)
          return <progress aria-label={t("Checking your line", "Verificando tu línea")} />;
        return (
          <>
            {resume && (
              <a className="resume" href="#lesson">
                <Play />
                <span>
                  {t("Resume", "Retomar")} · {resume.title[lang]}
                </span>
                <small>
                  {drill.index + 1}/{drill.items.length}
                </small>
              </a>
            )}
            <Practice
              firstVisit={!!p.onboarded && !p.study.history.length}
              elo={p.elo}
              onSave={(exercise) => {
                if (
                  !current.current.saved.some((existing) => exerciseKey(existing) === exerciseKey(exercise))
                )
                  change({ saved: [exercise, ...current.current.saved] });
              }}
              saved={p.saved}
              notationLang={p.notationLang}
              key={area + String(p.decisions) + "-" + drillRun}
              engine={engine}
              sourceGame={original?.game}
              cue={cue}
              onSearching={setManual}
              recentlySeen={(fen, solutions) => sawAnswer(current.current.cues, fen, Date.now(), solutions)}
              report={exercise?.source ? p.analyses[exercise.source] : undefined}
              line={studying}
              endLine={endLine}
              courseStep={step}
              courseStudy={courseStudy}
              courseCheck={
                courseStudy && endLine ? materials?.planCheck(endLine.id, lang, courseColor) : undefined
              }
              follow={(stage, items) =>
                void followLesson(stage, items).catch(() =>
                  notify(
                    t(
                      "Could not load this lesson. Try again.",
                      "No se pudo cargar la lección. Inténtalo de nuevo.",
                    ),
                  ),
                )
              }
              describeAlternative={(q, san) => catalog && alternative(q, studying, san, lang, catalog.exact)}
              restart={(completed) => {
                if (completed.mode !== "daily") return start(completed.items, completed.mode);
                change(
                  checkpoint(
                    current.current,
                    { ...completed, elapsed: 0, paused: false, missed: [], evidence: {} },
                    Date.now(),
                    0,
                    freshAttempt(),
                  ),
                );
                runDrill((v) => v + 1);
                window.scrollTo(0, 0);
              }}
              replyText={
                studying && exercise.ply && session.mode === "guided"
                  ? education?.teach(studying, exercise.ply - 1, lang, p.elo)
                  : undefined
              }
              retry={(items) => start(items, "mixed")}
              trainOpening={courseLink ? () => go(courseLink.slice(1)) : undefined}
              due={due.length}
              dueReason={reviewReason(p, due[0])?.[lang]}
              loss={recordedLoss(p, session.items[at])}
              onDue={() => start(due, "mixed")}
              onAttempt={saveAttempt}
              onTime={saveTime}
              session={session}
              lang={lang}
              minutes={p.minutes}
              study={p.study}
              onMinutes={(minutes) => change({ minutes })}
              onRecord={(exercise, correct, assisted, attempt, elapsed) => {
                change(
                  checkpoint(current.current, { ...session, elapsed }, Date.now(), at, attempt, {
                    exercise,
                    correct,
                    assisted,
                  }),
                );
              }}
              onIndex={(index, attempt, elapsed, limit?: number) => {
                change(
                  checkpoint(
                    current.current,
                    {
                      ...session,
                      items: limit === undefined ? session.items : session.items.slice(0, limit),
                      elapsed,
                    },
                    Date.now(),
                    index,
                    attempt,
                  ),
                );
                window.scrollTo(0, 0);
              }}
              onSource={(q) => {
                go("analysis/" + q.source + "/" + (q.ply ?? 0));
                if (drill?.origin.split("/")[1] === q.source)
                  history.replaceState({ ...history.state, reviewFrom: gameOrigin }, "");
              }}
              onDone={() => {
                if (area === "lesson") change({ drill: undefined });
                go(session.masteryTest ? "path" : "progress");
              }}
              onSpar={spar}
            />
            {session.mode === "daily" && (
              <Mission p={p} reports={real} stats={stats} due={due.length} open={openGame} />
            )}
            {session.mode === "daily" && (
              <div className="row shortcuts">
                <a href="#openings">{t("Openings", "Aperturas")}</a>
                <a href="#demo">{t("Sample games", "Partidas de ejemplo")}</a>
                {p.trainingPlan && (
                  <a href="#training">
                    <Target />
                    {t("Training plan", "Plan de práctica")}
                  </a>
                )}
                <a href="#games">
                  <Plus />
                  {t("Import games", "Importar partidas")}
                </a>
                <a href="#repertoire">
                  <Route />
                  {t("My repertoire", "Mi repertorio")}
                </a>
                <a href="#progress">
                  <Trophy />
                  {t("Progress", "Progreso")}{" "}
                  {p.pathSettings?.gamification !== false && "· " + stats.xp + " XP"}
                </a>
              </div>
            )}
          </>
        );
    }
  }
  return (
    <PieceTheme value={p.pieces ?? "tempo"}>
      <button
        className="skip"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        {t("Skip to content", "Saltar al contenido")}
      </button>
      <header className="top">
        <div className="shell">
          <a href="#home" className="logo" aria-label="Tempofoil">
            <svg viewBox="4 2 54 56" width="28" height="28" aria-hidden="true">
              <path
                d="M12 48h39l1 6H10zm3-5c18-4 19-19 19-19L21 35l-8-1-5-7 13-12 3-9 7 6 6-5 1 7C51 20 52 35 51 43z"
                fill="currentColor"
              />
              <path
                d="M37 20q7 5 8 17"
                fill="none"
                stroke="var(--bg)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="24" cy="21" r="2.1" fill="var(--bg)" />
            </svg>
            <b>Tempofoil</b>
          </a>
          <div id="workoutTools" />
          {exit && (
            <a className="leave" href={"#" + exit}>
              <ChevronLeft />
              <span>{t("Back", "Volver")}</span>
            </a>
          )}
          {area === "today" && (
            <a className="leave exit14" href="#home" aria-label={t("Save and exit", "Guardar y salir")}>
              <ChevronLeft />
              <span>{t("Exit", "Salir")}</span>
            </a>
          )}
          {nav}
          <div className="tools">
            <a
              href="#settings"
              aria-current={area === "settings" ? "page" : undefined}
              aria-label={t("Settings", "Ajustes")}
            >
              <Settings2 />
              <span>{t("Settings", "Ajustes")}</span>
            </a>
            <a
              href="#welcome"
              aria-current={area === "welcome" ? "page" : undefined}
              className="user"
              aria-label={t("Your profile", "Tu perfil")}
            >
              <UserRound />
              <span>{t("Your profile", "Tu perfil")}</span>
            </a>
          </div>
        </div>
      </header>
      <main
        className="shell"
        data-area={area}
        data-journey={journey(p, area, time)}
        id="main"
        aria-busy={saving > 0}
        tabIndex={-1}
      >
        {tour && (
          <div className="tour-notice">
            <a href="#demo">{t("Synthetic games · Tour", "Partidas sintéticas · Recorrido")}</a>
            <a href="./">{t("Exit", "Salir")}</a>
          </div>
        )}
        {error && (
          <div className="panel negative" role="alert">
            {error === "conflict"
              ? t(
                  "Another tab saved changes. Export this version before reloading.",
                  "Otra pestaña guardó cambios. Exporta esta versión antes de recargar.",
                )
              : t(
                  "Storage unavailable. Export your data now.",
                  "Almacenamiento no disponible. Exporta tus datos.",
                )}{" "}
            <button onClick={() => download(p)}>
              <Download /> JSON
            </button>
            {error !== "conflict" && (
              <button disabled={!!saving} onClick={() => void persist(current.current).catch(() => {})}>
                {t("Retry saving", "Reintentar guardado")}
              </button>
            )}
          </div>
        )}
        {offline && (
          <small className="offline">
            {t("Offline · local lessons available", "Sin conexión · lecciones locales disponibles")}
          </small>
        )}
        {relevant.length > 0 &&
          !real.length &&
          !["today", "lesson", "spar", "openings", "repertoire", "plans", "analysis"].includes(area) && (
            <p className="demo">
              {t("Demo profile · sample games", "Perfil de demostración · partidas de ejemplo")}
            </p>
          )}
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
        <Recovery profile={p} key={area}>
          <Batch
            synthetic={tour}
            onProgress={batchProgress.publish}
            beforeAnalysis={async (game, previous) => {
              if (pending.current) return false;
              if (!temporary && !tour)
                await store.follow?.((next) => {
                  if (pending.current || error || manual) return false;
                  current.current = next;
                  set(next);
                  return true;
                });
              return (
                !pending.current &&
                current.current.games.includes(game) &&
                current.current.analyses[game.id] === previous
              );
            }}
            temporary={temporary}
            plan={area === "training"}
            p={p}
            change={change}
            active={area === "analysis" ? id : undefined}
            saving={!!saving}
            suspend={
              ["tactics", "spar"].includes(area) ||
              manual ||
              !!error ||
              providerSync.status.state === "checking"
            }
            show={["training", "games", "welcome", "demo"].includes(area)}
            open={() => go(area === "training" ? "insights" : "training")}
          />
          <Suspense fallback={preparing}>
            <Screen draw={render} />
          </Suspense>
        </Recovery>
      </main>
    </PieceTheme>
  );
}
const mount = document.getElementById("root");
if (!mount) throw Error("Missing mount point");
const root = createRoot(mount);
const lang = navigator.language.startsWith("es") ? "es" : "en";
(tour
  ? import("./application/tour").then(({ tourProfile }) => ({
      profile: tourProfile(lang),
      fresh: true,
      save: async () => {},
    }))
  : localStore(lang)
)
  .then((store) => root.render(<App store={store} />))
  .catch(() =>
    root.render(
      <main className="shell stack">
        <h1>Tempofoil</h1>
        <p>
          {tr(lang)(
            "Unable to open the local profile. Existing data has been preserved.",
            "No se pudo abrir el perfil local. Los datos existentes se conservaron.",
          )}
        </p>
        <button onClick={() => recovery()}>JSON</button>
        <button
          onClick={() =>
            root.render(
              <App
                store={{
                  profile: initial(lang),
                  save: async () => {
                    throw Error("storage");
                  },
                }}
              />,
            )
          }
        >
          {tr(lang)("Use a temporary session", "Usar sesión temporal")}
        </button>
      </main>,
    ),
  );
if (import.meta.env.PROD && "serviceWorker" in navigator)
  registerOffline().catch(() => console.warn("Offline installation failed"));
