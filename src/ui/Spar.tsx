import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeftRight, RotateCcw, Swords, Undo2 } from "lucide-react";
import { Chess, type Color } from "chess.js";
import type { Lang } from "../domain/courses";
import type { Engine } from "../infrastructure/engine";
import { positionKey } from "../domain/eco";
import { notation } from "../domain/notation";
import { sparFrame, sparLevel, sparReply } from "../application/practice";
import {
  type Band,
  type Observation,
  type SimulationMode,
  selectReply,
  sampleFrequencies,
  transcript,
} from "../application/simulation";
import type { TheoryActions } from "./ReviewTools";
import { BoardTools, MoveList, tr } from "./Practice";
import { Board } from "./Board";
import { ContinueStudy } from "./ContinueStudy";
import "./spar.css";

const SimulationReview = lazy(() => import("./SimulationReview"));
type Props = {
  fen: string;
  lang: Lang;
  engine: Engine;
  elo: number;
  initialColor?: Color;
  observed?: Map<string, string[]>;
  notationLang?: Lang;
  reviewActions: (g: { color: Color }) => TheoryActions;
};
const stockfish = { source: "engine", count: 0, total: 0 } as const;
type Turn = { san: string; reply?: Observation };

async function reply(
  engine: Engine,
  mode: SimulationMode,
  initial: string,
  moves: string[],
  current: string,
  level: number,
  samples: string[],
  signal: AbortSignal,
): Promise<Observation> {
  if (mode !== "engine") {
    const direct = selectReply(current, mode, samples, [], []);
    if (direct) return direct;
    const { continuations } = await import("../infrastructure/eco");
    signal.throwIfAborted();
    const book = continuations(current);
    const frequencies =
      mode === "human" && book.length
        ? sampleFrequencies(
            current,
            book,
            (await import("../infrastructure/stats.json")).default as unknown as Band[],
          )
        : [];
    signal.throwIfAborted();
    const response = selectReply(current, mode, [], frequencies, book);
    if (response) return response;
  }
  // Feeding the reversible history preserves threefold repetition after a branch.
  const san = await sparReply(
    { position: (_, options, abort) => engine.position(initial, options, abort, moves) },
    current,
    level,
    signal,
  );
  return { san, ...stockfish };
}

function TurnTimer({ limit, running, expired }: { limit: number; running: boolean; expired: () => void }) {
  const left = useRef(limit * 1000);
  const [value, read] = useState(limit);
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    const elapsed = () => performance.now() - start;
    const tick = () => {
      const now = Math.max(0, Math.ceil((left.current - elapsed()) / 1000));
      read(now);
      if (!now) expired();
    };
    const handle = setInterval(tick, 100);
    return () => {
      clearInterval(handle);
      left.current -= elapsed();
    };
  }, [running, expired]);
  return <strong role="timer">{value} s</strong>;
}

export default function Spar({
  initialColor,
  fen,
  lang,
  engine,
  elo,
  observed,
  notationLang = "en",
  reviewActions,
}: Props) {
  const t = tr(lang);
  const [level, setLevel] = useState(() => sparLevel(elo));
  const [mode, style] = useState<SimulationMode>(observed?.size ? "human" : "engine");
  const [turns, save] = useState<Turn[]>([]);
  const moves = useMemo(() => turns.map((m) => m.san), [turns]);
  const [error, setError] = useState(false);
  const [flip, setFlip] = useState(false);
  const frame = useMemo(() => sparFrame(fen, moves), [fen, moves]);
  const [human, side] = useState(initialColor ?? frame.firstSide);
  const [changed, changeSides] = useState(false);
  const [limit, seconds] = useState(0);
  const [ended, finish] = useState<"clock" | "review">();
  const [target, setTarget] = useState(3);
  const reached = turns.filter((m) => !m.reply).length >= target && frame.turn === human;
  const think = !reached && frame.turn !== human && !frame.over && !ended;
  const [visible, show] = useState(!document.hidden);
  useEffect(() => {
    const sync = () => show(!document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  const current = frame.fen;
  const expire = useMemo(() => () => finish("clock"), []);
  useEffect(() => {
    if (!think || error || !visible) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const event = await reply(
          engine,
          mode,
          fen,
          moves,
          current,
          level,
          observed?.get(positionKey(current)) ?? [],
          abort.signal,
        );
        if (!abort.signal.aborted) {
          if (!new Chess(current).moves().includes(event.san)) throw Error("illegal");
          save((old) => [...old, { san: event.san, reply: event }]);
        }
      } catch {
        if (!abort.signal.aborted) setError(true);
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [current, fen, moves, mode, observed, think, level, error, engine, visible]);
  const reset = () => {
    save([]);
    setError(false);
    finish(undefined);
    changeSides(false);
  };
  const game = useMemo(
    () => (ended === "review" ? transcript(fen, moves, human, lang, limit, changed) : undefined),
    [ended, fen, moves, human, lang, limit, changed],
  );
  if (game)
    return (
      <Suspense fallback={<p role="status">{t("Opening review…", "Abriendo revisión…")}</p>}>
        <SimulationReview
          game={game}
          lang={lang}
          notationLang={notationLang}
          engine={engine}
          elo={elo}
          actions={reviewActions(game)}
          reset={reset}
        />
      </Suspense>
    );
  const last = turns.at(-1)?.reply;
  const sources = {
    observed: t("Observed replies", "Respuestas observadas"),
    sample: t("Lichess sample", "Muestra Lichess"),
    book: t("Catalog", "Catálogo"),
    engine: "Stockfish 19",
  };
  const done = frame.over || !!ended || reached;
  return (
    <div className="workout tf-spar">
      <div className="tf-session">
        <h1>
          <Swords />
          {t("Plan practice", "Ensaya un plan")}
        </h1>
        <label>
          {t("Opponent", "Rival")}
          <select
            value={level}
            onChange={(e) => {
              setError(false);
              setLevel(+e.target.value);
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
          onMove={done || think ? undefined : (m) => save([...turns, { san: m }])}
        />
        <BoardTools
          lang={lang}
          side={frame.turn}
          finished={done}
          moves={moves.map((m) => notation(m, notationLang))}
          firstSide={frame.firstSide}
          firstMove={frame.firstMove}
          flip={() => setFlip(!flip)}
        />
      </div>
      <section className="tf-spar-tools">
        <div className="spar-status">
          <h2 className="tf-cue" role="status">
            {frame.over
              ? frame.mate
                ? t("Checkmate", "Jaque mate")
                : t("Draw", "Tablas")
              : reached
                ? t("Review your plan", "Revisa tu plan")
                : ended
                  ? t("Time is up", "Tiempo agotado")
                  : error
                    ? t(
                        "Engine unavailable. Reconnect and retry.",
                        "Motor no disponible. Vuelve a conectarte.",
                      )
                    : think
                      ? t("Thinking…", "Pensando…")
                      : t("Your move", "Tu turno")}
          </h2>
          {limit > 0 && !think && !done && (
            <TurnTimer key={turns.length + "-" + limit} limit={limit} running={visible} expired={expire} />
          )}
          {last && (
            <small>
              {sources[last.source]} · {notation(last.san, notationLang)}
              {last.total > 0 ? " · " + last.count + "/" + last.total : ""}
            </small>
          )}
        </div>
        {error && (
          <button className="primary" onClick={() => setError(false)}>
            {t("Retry", "Reintentar")}
          </button>
        )}
        <div className="spar-inputs">
          <label>
            {t("Replies", "Respuestas")}
            <select
              value={mode}
              onChange={(e) => {
                style(e.target.value as SimulationMode);
                setError(false);
              }}
            >
              <option value="engine">Stockfish</option>
              <option value="human">
                {observed?.size ? t("Observed", "Observadas") : t("Frequencies", "Frecuencias")}
              </option>
              <option value="book">{t("Random book", "Libro al azar")}</option>
            </select>
          </label>
          <label>
            {t("Per move", "Por jugada")}
            <select value={limit} disabled={done} onChange={(e) => seconds(+e.target.value)}>
              <option value="0">{t("Untimed", "Sin reloj")}</option>
              {[15, 30, 60, 120].map((n) => (
                <option key={n} value={n}>
                  {n} s
                </option>
              ))}
            </select>
          </label>
        </div>
        {mode !== "engine" && (
          <small>
            {mode === "human"
              ? t(
                  "Observed replies, then Lichess sample, catalog and CPU. Counts refer to available moves.",
                  "Respuestas observadas, luego muestra Lichess, catálogo y CPU. Las cifras corresponden a las opciones disponibles.",
                )
              : t(
                  "Random catalog replies. The CPU takes over outside the book.",
                  "Respuestas del catálogo al azar. Fuera del libro sigue la CPU.",
                )}
          </small>
        )}
        <button
          disabled={!moves.length || !!ended}
          onClick={() => {
            setError(false);
            save(turns.slice(0, think ? -1 : -2));
          }}
        >
          <Undo2 />
          {t("Take back", "Deshacer")}
        </button>
        <button
          disabled={done}
          onClick={() => {
            setError(false);
            setFlip(false);
            changeSides(changed || moves.length > 0);
            side(human === "w" ? "b" : "w");
          }}
        >
          <ArrowLeftRight />
          {t("Switch sides", "Cambiar de lado")}
        </button>
        <button className="plain" onClick={reset}>
          <RotateCcw />
          {t("Restart", "Reiniciar")}
        </button>
        {moves.length > 0 && (
          <button
            className={done ? "primary" : "spar-finish"}
            onClick={() => {
              finish("review");
              window.scrollTo(0, 0);
            }}
          >
            {done ? t("Review session", "Revisar sesión") : t("End and review", "Terminar y revisar")}
          </button>
        )}
        <ContinueStudy
          target={target}
          set={setTarget}
          fen={fen}
          moves={moves}
          human={human}
          lang={lang}
          current={current}
          ready={!think && !done}
        />
        <MoveList moves={moves.map((m) => notation(m, notationLang))} lang={lang} />
      </section>
    </div>
  );
}
