import { useEffectEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MessagesSquare, Play, Undo2, ArrowUpRight } from "lucide-react";
import {
  positionCoach,
  type CoachInput,
  type CoachLevel,
  type CoachQuestion,
  learningLevels,
} from "../application/position-coach";
import { compareDecision } from "../application/compare-decision";
import type { DecisionSearch } from "../application/grade-exercise";
import { notation } from "../domain/notation";
import { candidates } from "../application/game-review";
import { replayTracks, type Replay } from "../domain/review-learning";
import { scoreText } from "./ReviewDecision";
import { tr } from "./Practice";
import "./decision-coach.css";
export type TeachingScene = {
  root: string;
  fen: string;
  question?: CoachQuestion;
  choose?: (san: string) => void;
};
interface Props {
  input: CoachInput;
  search: DecisionSearch;
  overlay: (v?: TeachingScene) => void;
  level?: CoachLevel;
  setLevel: (level?: CoachLevel) => void;
  walk: (replay: Replay) => void;
  busy: boolean;
  onSearching: (v: boolean) => void;
  demonstrate?: (fen: string) => void;
}
const names = {
  beginner: ["Beginner", "Inicial"],
  developing: ["Developing", "En desarrollo"],
  intermediate: ["Intermediate", "Intermedio"],
  advanced: ["Advanced", "Avanzado"],
  expert: ["Expert", "Experto"],
} as const;
export default function DecisionCoach(props: Props) {
  const [open, setOpen] = useState(false);
  const t = tr(props.input.lang);
  return (
    <details className="position-coach v2-coach" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <MessagesSquare size={18} />
        {t("Ask the coach", "Preguntar al entrenador")}
      </summary>
      {open && <Conversation {...props} />}
    </details>
  );
}
function Conversation({
  input,
  search,
  overlay,
  level,
  setLevel,
  walk,
  busy,
  onSearching,
  demonstrate,
}: Props) {
  const t = tr(input.lang);
  const san = (s: string) => notation(s, input.notationLang ?? input.lang);
  const [topic, select] = useState<string>();
  const [branch, setBranch] = useState<{ san: string }>();
  const trial = branch?.san;
  const pick = useCallback((value?: string) => setBranch(value ? { san: value } : undefined), []);
  const [result, save] = useState<Awaited<ReturnType<typeof compareDecision>>>();
  const [status, update] = useState<"idle" | "search" | "failed">("idle");
  useEffect(() => {
    if (status !== "search") return;
    onSearching(true);
    return () => onSearching(false);
  }, [onSearching, status]);
  const [more, expand] = useState(false);

  const controller = useRef<AbortController | null>(null);
  const root = input.move.fen;
  const lesson = useMemo(() => positionCoach({ ...input, ...result, level }), [input, result, level]);
  const question = lesson.questions.find((q) => q.id === (topic === "try" ? "counterfactual" : topic));
  const active = topic === "try" && !trial;
  const comparing = topic === "try" && !!trial;
  const shown = active || (comparing && !lesson.alternative.length) ? undefined : question;
  const cancel = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    update("idle");
  }, []);
  useEffect(() => {
    const stop = () => {
      if (document.hidden) cancel();
    };
    document.addEventListener("visibilitychange", stop);
    return () => {
      controller.current?.abort();
      document.removeEventListener("visibilitychange", stop);
      overlay(undefined);
    };
  }, [overlay, cancel]);
  useEffect(() => {
    if (!topic) {
      overlay(undefined);
      return;
    }
    overlay({ root, fen: shown?.fen ?? root, question: shown, choose: active ? pick : undefined });
  }, [topic, shown, overlay, active, root, pick]);
  const response = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (topic && !active && window.matchMedia("(max-width: 900px)").matches)
      response.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [topic, active]);
  const open = (id?: string) => {
    cancel();
    select(id);
    pick(undefined);
    save(undefined);
    if (id && id !== "try") demonstrate?.(root);
    if (id === "try") document.querySelector(".rv-board")?.scrollIntoView({ block: "center" });
  };
  useEffect(() => {
    if (!branch || busy) return;
    const task = new AbortController();
    controller.current = task;
    update("search");
    void compareDecision(search, input, branch.san, task.signal)
      .then((data) => {
        if (!task.signal.aborted) {
          save(data);
          update("idle");
        }
      })
      .catch(() => {
        if (!task.signal.aborted) update("failed");
      });
    return () => task.abort();
  }, [search, input, branch, busy]);
  const remember = useEffectEvent(() => demonstrate?.(root));
  useEffect(() => {
    if (result && topic === "try") remember();
  }, [result, topic]);
  const questions = lesson.questions.filter((q) => q.id !== "counterfactual");
  const ranked = [
    "best",
    "threat",
    "played",
    "defense",
    "plan",
    "loose",
    "reply",
    "capture",
    "practice",
    "opening",
    "deviation",
  ];
  const order = (q: CoachQuestion) => ranked.indexOf(q.id);
  questions.sort((a, b) => order(a) - order(b));
  const first = questions.slice(0, 5);
  const line = shown?.line ?? [];
  function play(moves: string[], at = 0) {
    if (!moves.length) return;
    const tracks = replayTracks(
      result?.move ?? input.move,
      result?.root ?? input.root,
      [...(input.recorded ?? [])],
      input.prefix,
    );
    const match = tracks.findIndex((t) => t.moves.join(" ") === moves.join(" "));
    if (match < 0) tracks.push({ kind: "other", moves });
    walk({ tracks, choice: match < 0 ? tracks.length - 1 : match, at: Math.min(at, moves.length) });
  }
  const choice = (q: CoachQuestion) => (
    <button
      type="button"
      key={q.id}
      data-question={q.id}
      aria-pressed={topic === q.id}
      onClick={() => open(q.id)}
    >
      {q.id === "best" && input.move.san !== input.move.best
        ? t("Why is this move better?", "¿Por qué esta jugada es mejor?")
        : q.question}
    </button>
  );
  const note = shown?.fen !== root && shown;
  const compareMoves = result ? candidates(root, result.root) : [];
  return (
    <div className="coach-body">
      <label className="lesson-level">
        {t("Explanation", "Explicación")}
        <select value={level ?? ""} onChange={(e) => setLevel((e.target.value as CoachLevel) || undefined)}>
          <option value="">
            {t("Automatic", "Automática")} · {names[lesson.level][input.lang === "es" ? 1 : 0]}
          </option>
          {(Object.keys(learningLevels) as CoachLevel[]).map((key) => (
            <option key={key} value={key}>
              {names[key][input.lang === "es" ? 1 : 0]}
            </option>
          ))}
        </select>
      </label>
      {topic && (
        <div ref={response} className="coach-answer" aria-live="polite">
          {active ? (
            <p>
              {t(
                "Play an alternative on the board. Your recorded game will stay intact.",
                "Juega otra opción en el tablero. Tu partida original queda intacta.",
              )}
            </p>
          ) : (
            <>
              {trial && (
                <strong>
                  {t("My alternative", "Mi alternativa")} · {san(trial)}
                </strong>
              )}
              {status === "search" && (
                <p>{t("Comparing from the same position…", "Comparando desde la misma posición…")}</p>
              )}
              {status === "failed" && (
                <p>
                  {t(
                    "Not enough evidence. Choose a different move or reconnect.",
                    "Faltan datos para comparar. Prueba otra jugada o revisa tu conexión.",
                  )}
                </p>
              )}
              {shown && (
                <>
                  <p>{shown.answer}</p>
                  {note && (
                    <small>
                      {t("Diagram after", "Diagrama tras")}{" "}
                      {shown.line
                        .slice(0, shown.id === "capture" ? 2 : 1)
                        .map(san)
                        .join(" ")}
                    </small>
                  )}
                  {shown.arrows.slice(0, 3).map((a) => (
                    <span className="coach-edge" data-role={a.kind} key={a.from + a.to + a.kind}>
                      <b>
                        {a.from} → {a.to}
                      </b>{" "}
                      {a.label}
                    </span>
                  ))}
                  {line.length > 0 && (
                    <button onClick={() => play(line, 1)}>
                      <Play />
                      {t("Show continuation", "Ver continuación")} · {line.slice(0, 3).map(san).join(" ")}
                    </button>
                  )}
                  {lesson.takeaway && <small>{lesson.takeaway}</small>}
                  <details>
                    <summary>{t("Deep analysis", "Análisis profundo")}</summary>
                    <p>{lesson.deep}</p>
                  </details>
                </>
              )}
              {trial && (
                <>
                  <button
                    disabled={busy}
                    onClick={() => {
                      demonstrate?.(root);
                      if (!result && status !== "search") {
                        pick(trial);
                      }
                      expand(true);
                    }}
                  >
                    {t("Compare with Stockfish", "Comparar con Stockfish")}
                  </button>
                  {result && (
                    <>
                      <small>
                        {t("White’s perspective", "Desde blancas")} · Stockfish D{result.root.depth}
                      </small>
                      <div className="v2-compare">
                        {[
                          {
                            name: t("My move", "Mi jugada"),
                            moves: lesson.played,
                            score: result.move.played,
                          },
                          { name: t("Best move", "Mejor jugada"), moves: lesson.best, score: result.root },
                          {
                            name: t("My alternative", "Mi alternativa"),
                            moves: lesson.alternative,
                            score: result.alternative,
                          },
                        ].map(
                          ({ name, moves, score }) =>
                            moves[0] && (
                              <button key={name} onClick={() => play(moves, 1)}>
                                {name}
                                <b>
                                  {san(moves[0])} {score && scoreText(score)}
                                </b>
                              </button>
                            ),
                        )}
                      </div>
                      {lesson.alternative.length > 1 && (
                        <button onClick={() => play(lesson.alternative, 2)}>
                          {t("Opponent’s reply", "Respuesta del rival")} · {san(lesson.alternative[1])}{" "}
                          <ArrowUpRight />
                        </button>
                      )}
                      {more &&
                        compareMoves.map(({ line }) => (
                          <button className="coach-pv" key={line.uci} onClick={() => play(line.pv, 1)}>
                            <b>
                              {san(line.san)} · {scoreText(line)}
                            </b>
                            <small>{line.pv.slice(0, 6).map(san).join(" ")}</small>
                          </button>
                        ))}
                    </>
                  )}
                  <button onClick={() => open("try")}>
                    <Undo2 />
                    {t("Undo", "Deshacer")}
                  </button>
                </>
              )}
            </>
          )}
          <button className="plain" onClick={() => open()}>
            {t("Back to my game", "Volver a mi partida")}
          </button>
        </div>
      )}
      {!questions.length && <p>{lesson.brief}</p>}
      <div className="coach-questions">
        {first.map(choice)}
        <button
          type="button"
          data-question="try"
          aria-pressed={topic === "try"}
          disabled={busy}
          onClick={() => open("try")}
        >
          {t("What if I play another move?", "¿Qué pasa si juego esta otra?")}
        </button>
      </div>
      {questions.length > 5 && (
        <details>
          <summary>{t("More questions", "Más preguntas")}</summary>
          <div className="v2-questions">{questions.slice(5).map(choice)}</div>
        </details>
      )}
      {lesson.evidence && (
        <details
          onToggle={(e) => {
            if (e.currentTarget.open) demonstrate?.(root);
          }}
        >
          <summary>{t("Simple explanation", "Explicación sencilla")}</summary>
          <p>{lesson.brief}</p>
          <p>{lesson.why}</p>
        </details>
      )}
    </div>
  );
}
