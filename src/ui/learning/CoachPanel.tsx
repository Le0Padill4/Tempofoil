import { useEffect, useState, useRef } from "react";
import { Chess } from "chess.js";
import { MessagesSquare, ArrowUpRight } from "lucide-react";
import { Board } from "../Board";
import { scoreText } from "../ReviewDecision";
import { Engine, hasOfflineEngine } from "../../infrastructure/engine";
import { notation } from "../../domain/notation";
import type { Evaluation } from "../../domain/analysis";
import { useLearning } from "./contract";
import { positionFacts, questions, type Position, type Question } from "./coach-position";
import "./coach-panel.css";

export type CoachOverlay = { fen: string; marks: string[]; arrows: string[]; choose?: (san: string) => void };
type Props = Position & {
  overlay?: (state?: CoachOverlay) => void;
  explore?: (san: string) => void;
  busy?: boolean;
};
export default function CoachPanel(props: Props) {
  const [open, expand] = useState(false);
  return (
    <details className="position-coach" onToggle={(e) => expand(e.currentTarget.open)}>
      <summary>
        <MessagesSquare size={18} />
        {props.lang === "es" ? "Preguntar al entrenador" : "Ask the coach"}
      </summary>
      {open && (
        <Conversation
          key={JSON.stringify([props.fen, props.history, props.lang, props.move, props.objective])}
          {...props}
        />
      )}
    </details>
  );
}

function Conversation({ overlay, explore, busy, notationLang, ...position }: Props) {
  const { fen, lang, history, startFen } = position;
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const san = (s: string) => notation(s, notationLang ?? lang);
  const [topic, ask] = useState<Question>();
  const [previous, follow] = useState<Question>();
  const [alternative, choose] = useState<string>();
  const [followup, setFollowup] = useState<{ san: string; score: Evaluation }>();
  const [search, setSearch] = useState<Evaluation>();
  const [state, status] = useState<"ready" | "loading" | "failed" | "offline" | "cancelled">("ready");
  const task = useRef<AbortController | undefined>(undefined);
  const view = useRef<HTMLDivElement>(null);
  const active = topic === "try" && !alternative;
  const current = { ...position, evaluation: search ?? position.evaluation };
  const facts = positionFacts({ ...current, notationLang }, topic ?? "why", alternative);
  const { best, played, variants } = facts;
  const title = (q: Question) => questions[q][lang === "es" ? 1 : 0];
  const before = position.move;
  const move = before ?? best?.san;
  const other = alternative ?? (topic === "why" && best?.san !== move ? best?.san : undefined);
  const qa = useLearning(
    other && move && other !== move
      ? "compareMoves"
      : move && topic === "why"
        ? "explainMove"
        : "explainPosition",
    topic && !active && state !== "loading" && state !== "cancelled"
      ? {
          ...current,
          move,
          alternative: other,
          question: previous ? title(previous) + " " + title(topic) : title(topic),
        }
      : undefined,
  );
  const topics = useLearning(
    "identifyConcepts",
    topic && !active && state !== "cancelled" ? { ...position, move, alternative: other } : undefined,
  );
  const arrows = qa.data?.arrows?.map((a) => a.from + a.to) ?? facts.arrows;
  const marks = qa.data?.squares ?? facts.marks;
  const layers = JSON.stringify({ fen, arrows, marks });
  useEffect(() => {
    if (!overlay || !topic || state === "cancelled") return;
    const layer = JSON.parse(layers) as CoachOverlay;
    if (active) {
      layer.marks = [];
      layer.arrows = [];
      layer.choose = (san) => {
        choose(san);
        view.current?.scrollIntoView({ block: "center" });
      };
    }
    overlay(layer);
    return () => overlay(undefined);
  }, [overlay, active, layers, topic, state]);
  useEffect(() => () => task.current?.abort(), []);
  const cancel = () => {
    task.current?.abort();
    qa.cancel();
    status("cancelled");
  };
  async function calculate() {
    task.current?.abort();
    const controller = new AbortController();
    task.current = controller;
    const engine = new Engine();
    const { signal } = controller;
    const suspend = () => {
      if (document.hidden) {
        controller.abort();
        status("cancelled");
      }
    };
    document.addEventListener("visibilitychange", suspend);
    status("loading");
    try {
      if (!navigator.onLine && !(await hasOfflineEngine())) {
        if (!signal.aborted) status("offline");
        return;
      }
      const result = await engine.position(
        history ? (startFen ?? new Chess().fen()) : fen,
        { depth: 12, multiPV: 3, timeMs: 1200 },
        signal,
        history,
      );
      // A chosen move outside MultiPV needs a separate search at the child.
      // Never report it as a same-depth root comparison.
      if (!signal.aborted && alternative && !result.lines.some((l) => l.san === alternative)) {
        const score = await engine.position(
          history ? (startFen ?? new Chess().fen()) : fen,
          { depth: 11, multiPV: 1, timeMs: 800 },
          signal,
          [...(history ?? []), alternative],
        );
        if (!signal.aborted) setFollowup({ san: alternative, score });
      }
      if (!signal.aborted) {
        setSearch(result);
        status("ready");
      }
    } catch {
      if (!signal.aborted) status("failed");
    } finally {
      engine.dispose();
      document.removeEventListener("visibilitychange", suspend);
    }
  }
  function request(next: Question) {
    task.current?.abort();
    status("ready");
    follow(next === "easy" && topic !== "easy" ? topic : undefined);
    if (next !== "easy") choose(undefined);
    ask(next);
    if (next === "try" && overlay) document.querySelector(".rv-board")?.scrollIntoView({ block: "center" });
  }
  const loading = state === "loading" || qa.status === "loading";
  const board = new Chess(fen);
  const terminal = !!position.evaluation?.terminal || board.isGameOver();
  const answer = facts.summary || qa.data?.summary;
  return (
    <div className="coach-body" ref={view}>
      <small>
        {board.moveNumber()}
        {board.turn() === "b" ? "…" : "."}{" "}
        {board.turn() === "w" ? t("White", "Blancas") : t("Black", "Negras")} ·{" "}
        {t("Exploration only. Your game stays intact.", "Exploración sin cambiar la partida.")}
      </small>
      {!terminal && (
        <div className="coach-questions">
          {(Object.keys(questions) as Question[]).map((q) => (
            <button type="button" key={q} aria-pressed={q === topic} onClick={() => request(q)}>
              {title(q)}
            </button>
          ))}
        </div>
      )}
      {terminal ? (
        <p>{t("This position ends the game.", "La partida termina aquí.")}</p>
      ) : (
        topic && (
          <>
            {!overlay && (
              <div className="coach-preview">
                <Board
                  lang={lang}
                  fen={fen}
                  color={position.color ?? board.turn()}
                  onMove={active ? choose : undefined}
                  marks={active ? [] : marks}
                  arrows={active ? [] : arrows}
                />
              </div>
            )}
            {active ? (
              <div className="row">
                <p>
                  {t(
                    "Play a move on the board to compare it.",
                    "Juega una alternativa en el tablero para compararla.",
                  )}
                </p>
                <button type="button" onClick={() => ask(undefined)}>
                  {t("Cancel", "Cancelar")}
                </button>
              </div>
            ) : (
              <div className="coach-answer" aria-live="polite">
                {alternative && (
                  <strong>
                    {t("Your alternative", "Tu alternativa")} · {san(alternative)}
                  </strong>
                )}
                {loading ? (
                  <div className="row">
                    <span>
                      {state === "loading"
                        ? "Stockfish 19"
                        : t("Preparing explanation…", "Preparando explicación…")}
                    </span>
                    <button type="button" onClick={cancel}>
                      {t("Cancel", "Cancelar")}
                    </button>
                  </div>
                ) : state === "cancelled" ? (
                  <p>{t("Cancelled", "Cancelado")}</p>
                ) : (
                  <>
                    {answer && <p>{answer}</p>}
                    {!qa.data && (
                      <small>
                        {qa.status === "offline" || state === "offline"
                          ? t("Offline. ", "Sin conexión. ")
                          : ""}
                        {state === "failed" ? t("Search unavailable. ", "Búsqueda no disponible. ") : ""}
                        {t(
                          "Local evidence only. Personalized explanation unavailable.",
                          "Solo datos locales. Explicación personalizada no disponible.",
                        )}
                      </small>
                    )}
                    {topics.data?.concepts.length ? (
                      <details>
                        <summary>{t("Concepts", "Conceptos")}</summary>
                        {topics.data.concepts.map((c) => (
                          <p key={c.id}>{c.summary}</p>
                        ))}
                      </details>
                    ) : null}
                    {qa.data?.summary && qa.data.summary !== answer && <p>{qa.data.summary}</p>}
                    {qa.data?.detail && (
                      <details>
                        <summary>{t("More detail", "Más detalle")}</summary>
                        <p>{qa.data.detail}</p>
                      </details>
                    )}
                    {qa.data?.moves?.length ? <p>{qa.data.moves.map(san).join(" ")}</p> : null}
                    {variants.length > 0 && (
                      <>
                        <small>
                          Stockfish 19 · D{current.evaluation?.depth} ·{" "}
                          {t("White evaluation", "Evaluación de blancas")}
                        </small>
                        {variants.map(({ line, difference }) => (
                          <button
                            key={line.uci}
                            className="coach-pv"
                            aria-pressed={line.san === played?.san}
                            onClick={() => {
                              choose(line.san);
                              ask("try");
                            }}
                          >
                            <strong>{san(line.san)}</strong>
                            <span>
                              {scoreText(line)} · {difference === 0 ? "0" : "−" + difference} pp
                            </span>
                            <small>{line.pv.slice(0, 6).map(san).join(" ")}</small>
                          </button>
                        ))}
                      </>
                    )}
                    {alternative &&
                      !variants.some(({ line }) => line.san === alternative) &&
                      (followup?.san === alternative ? (
                        <div className="coach-child">
                          <strong>
                            {t("After ", "Tras ")}
                            {san(alternative)} · {scoreText(followup.score)}
                          </strong>
                          {followup.score.lines[0] && (
                            <p>{followup.score.lines[0].pv.slice(0, 6).map(san).join(" ")}</p>
                          )}
                          <small>
                            {t("Separate search", "Búsqueda independiente")} · D{followup.score.depth}
                          </small>
                        </div>
                      ) : (
                        <small>
                          {t(
                            "Run Stockfish to check the reply.",
                            "Usa Stockfish para comprobar la respuesta.",
                          )}
                        </small>
                      ))}
                    <div className="row">
                      <button disabled={busy} onClick={calculate}>
                        {t("Compare with Stockfish", "Comparar con Stockfish")}
                      </button>
                      {explore && played && (
                        <button type="button" onClick={() => explore(played.san)}>
                          {t("Explore", "Explorar")} {san(played.san)} <ArrowUpRight size={16} />
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </>
        )
      )}
    </div>
  );
}
