import { hintAction, hintFor, solutionLevel } from "../domain/teaching";
import { lazy, Suspense, useMemo, useState, useEffect, useEffectEvent } from "react";
import { Chess } from "chess.js";
import { Bookmark, ArrowRight, RotateCcw } from "lucide-react";
import type { Profile } from "../application/profile";
import type { Game } from "../domain/game";
import type { Engine } from "../infrastructure/engine";
import { type Report, review } from "../domain/learning";
import { exerciseKey } from "../domain/courses";
import type { Line } from "../domain/analysis";
import { personalTactics, themes, type Puzzle, trustedLines } from "../domain/personalTactics";
import { notation, notationText } from "../domain/notation";
import { useAutoReply } from "./useAutoReply";
import { tr } from "./Practice";
import { Board } from "./Board";
import "./personal-tactics.css";

const CoachPanel = lazy(() => import("./learning/CoachPanel"));
type Props = {
  p: Profile;
  rows: Report[];
  change: (patch: Partial<Profile>) => void;
  open: (game: Game, ply: number) => void;
  engine: Engine;
};
type Round = { fen: string; lines: Line[]; last?: string; step: number; reply?: string };
function Tactic({ p, change, open, engine, puzzle, done }: Props & { puzzle: Puzzle; done: () => void }) {
  const t = tr(p.lang);
  const { game, exercise: q, move: m, key } = puzzle;
  const start: Round = { fen: q.fen, last: q.last, lines: puzzle.lines, step: 1 };
  const [round, update] = useState(start);
  const [issue, say] = useState("");
  const [hint, give] = useState(0);
  const [mistake, failed] = useState<number>();
  const [finished, complete] = useState(false);
  const [savedScore, record] = useState(false);
  const [assisted, help] = useState(false);
  const [path, append] = useState<string[]>([]);
  const [began] = useState(Date.now);
  const [search, check] = useState(false);
  const saved = p.saved.some((item) => exerciseKey(item) === key);
  const san = (s: string) => notation(s, p.notationLang ?? "en");
  const grade = (correct: boolean, at: number) => {
    const study = review(p.study, q, correct, assisted, at);
    const entry = study.history.at(-1);
    if (entry) entry.hinted = assisted;
    change({ study });
  };
  const finish = (end: Round, note = "") => {
    update(end);
    complete(true);
    say(note);
    if (savedScore) return;
    const now = Date.now();
    if (mistake) {
      const event = p.study.history.at(-1);
      if (event?.key === key && event.at === mistake && event.decision && !event.decision.completed) {
        const history = [
          ...p.study.history.slice(0, -1),
          { ...event, decision: { ...event.decision, completed: now } },
        ];
        change({ study: { ...p.study, history } });
      }
    } else grade(true, now);
    record(true);
  };
  const play = (answer: string) => {
    if (search || finished || round.reply) return;
    const choice = round.lines.find((l) => l.san === answer);
    if (!choice) {
      const board = new Chess(round.fen);
      board.move(answer);
      const reply = board.moves().find((s) => s.endsWith("#"));
      say(
        reply
          ? t("Allows mate with ", "Permite mate con ") + san(reply)
          : t(
              "Outside the verified lines. Try another candidate.",
              "Fuera de las líneas verificadas. Prueba otra candidata.",
            ),
      );
      if (!mistake && !savedScore) {
        const now = Date.now();
        failed(now);
        grade(false, now);
      }
      return;
    }
    const board = new Chess(round.fen);
    const played = board.move(answer);
    append([...path, answer]);
    give(0);
    say("");
    const next = { ...round, fen: played.after, last: played.lan };
    if (round.step >= 3 || board.isGameOver() || !choice.pv[1]) finish(next);
    else update({ ...next, reply: choice.pv[1] });
  };
  useAutoReply(round.step, !!round.reply, 620, () => {
    if (!round.reply) return;
    const reply = new Chess(round.fen).move(round.reply);
    const next = { ...round, fen: reply.after, last: reply.lan, reply: undefined };
    append([...path, reply.san]);
    if (new Chess(next.fen).isGameOver()) finish(next);
    else {
      update(next);
      check(true);
    }
  });
  const resolve = useEffectEvent((unavailable: boolean) =>
    finish(
      round,
      unavailable
        ? t("The next decision could not be verified.", "No se pudo verificar la siguiente decisión.")
        : t("No clear follow-up at this depth.", "Sin continuación clara a esta profundidad."),
    ),
  );
  useEffect(() => {
    if (!search) return;
    const abort = new AbortController();
    const timer = setTimeout(() => {
      void engine
        .position(round.fen, { depth: 11, timeMs: 850, multiPV: 3 }, abort.signal)
        .then((result) => {
          if (abort.signal.aborted) return;
          check(false);
          const lines = trustedLines(round.fen, result);
          if (!lines.length) resolve(false);
          else update({ ...round, lines, step: round.step + 1 });
        })
        .catch(() => {
          if (!abort.signal.aborted) {
            check(false);
            resolve(true);
          }
        });
    }, 60);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [search, round, engine]);
  const ready = !search && !round.reply && !finished;
  const cue = ready && hint ? hintFor(round.fen, round.lines[0].san, hint, p.lang, p.elo) : undefined;
  const last = p.study.history.findLast((a) => a.at >= began && a.key === key);
  return (
    <div className="personal-tactic">
      <div>
        <Board
          fen={round.fen}
          color={game.color}
          lang={p.lang}
          last={round.last}
          onMove={ready ? play : undefined}
          marks={cue?.marks}
          arrows={cue?.arrow ? [cue.arrow] : []}
        />
      </div>
      <div className="stack">
        <strong>
          {game.color === "w" ? t("White", "Blancas") : t("Black", "Negras")} · {t("Decision", "Decisión")}{" "}
          {round.step}
        </strong>
        <small>
          {t("Estimated difficulty", "Dificultad estimada")} · {puzzle.difficulty}/3 · Stockfish{" "}
          {t("depth", "profundidad")} {m.depth}
        </small>
        {m.ply > 1 && (
          <small>
            {t("Previous move", "Jugada anterior")} · {san(game.moves[m.ply - 2])}
          </small>
        )}
        {path.length > 0 && <span>{path.map(san).join(" ")}</span>}
        <p role="status">
          {search
            ? t("Checking the continuation…", "Verificando la continuación…")
            : round.reply
              ? t("Opponent to play", "Turno del rival")
              : finished
                ? t("Solved", "Resuelto")
                : t("Find a strong move", "Busca una jugada fuerte")}{" "}
          {issue}
          {cue && (
            <span>
              {" "}
              {cue.arrow && <strong>{san(round.lines[0].san)} · </strong>}
              {cue.text}
            </span>
          )}
        </p>
        {finished ? (
          <>
            <p>
              {t("You played", "Jugaste")} {san(m.san)} · {t("Recommended", "Recomendada")} {san(m.best)} ·{" "}
              {t("Loss", "Pérdida")} {m.loss.toFixed(1)}/100
            </p>
            <p>{notationText(m.explanation[p.lang], p.notationLang ?? "en")}</p>
            <small>{puzzle.tags.map((k) => themes[k][p.lang]).join(" · ")}</small>
            {last && (
              <small>
                {last.xp} XP · {t("Next review", "Próximo repaso")}{" "}
                {new Date(p.study.memory[key].card.dueAt).toLocaleString(p.lang)}
              </small>
            )}
            <button className="primary" onClick={done}>
              {t("Next puzzle", "Siguiente problema")} <ArrowRight size={17} aria-hidden />
            </button>
            <button
              onClick={() => {
                update(start);
                say("");
                complete(false);
                append([]);
              }}
            >
              <RotateCcw size={16} aria-hidden />
              {t("Replay", "Repetir")}
            </button>
            <Suspense fallback={null}>
              <CoachPanel
                lang={p.lang}
                elo={p.elo}
                fen={q.fen}
                color={game.color}
                startFen={game.fen}
                history={game.moves.slice(0, m.ply - 1)}
                move={m.best}
                evaluation={p.analyses[game.id]?.positions[m.ply - 1]}
                notationLang={p.notationLang}
              />
            </Suspense>
            <button onClick={() => open(game, m.ply - 1)}>{t("Source game", "Partida de origen")}</button>
          </>
        ) : (
          <>
            {ready && (
              <button
                onClick={() => {
                  give(hint + 1);
                  help(true);
                }}
                disabled={hint >= solutionLevel}
              >
                {hintAction(hint, p.lang)}
              </button>
            )}
            <button onClick={done}>{t("Skip", "Saltar")}</button>
          </>
        )}
        <button
          aria-pressed={saved}
          onClick={() =>
            change({ saved: saved ? p.saved.filter((item) => exerciseKey(item) !== key) : [q, ...p.saved] })
          }
        >
          <Bookmark size={17} aria-hidden />
          {saved
            ? t("Remove from collection", "Quitar de mi colección")
            : t("Add to collection", "Añadir a mi colección")}
        </button>
      </div>
    </div>
  );
}
export default function PersonalTactics(props: Props) {
  const { p, rows } = props,
    t = tr(p.lang);
  const library = useMemo(() => personalTactics(rows, p.analyses, p.lines), [rows, p.analyses, p.lines]);
  const [theme, select] = useState("");
  const [saved, only] = useState(false);
  const [attempt, step] = useState(0);
  const [session, begin] = useState<Puzzle[]>([]);
  const collection = new Set(p.saved.map(exerciseKey));
  const matches = library.filter(
    (q) => (!saved || collection.has(q.key)) && (!theme || q.tags.some((tag) => tag === theme)),
  );
  const keys = new Set(matches.map((q) => q.key));
  const history = p.study.history.filter((a) => keys.has(a.key));
  const first = history.filter((a) => a.correct && !a.assisted).length;
  const active = session[attempt];
  const now = Date.now();
  const due = (q: Puzzle) => Number(p.study.memory[q.key]?.card.dueAt ?? 0) <= now;
  const run = () => {
    const queue = matches
      .slice()
      .sort((a, b) => Number(due(b)) - Number(due(a)) || b.move.loss - a.move.loss);
    begin(queue);
    step(0);
  };
  return (
    <section className="stack personal-tactics">
      <h1>{t("My tactical puzzles", "Mis problemas tácticos")}</h1>
      {active ? (
        <>
          <small>
            {attempt + 1} / {session.length}
          </small>
          <Tactic key={attempt} {...props} puzzle={active} done={() => step(attempt + 1)} />
          <button className="plain" onClick={() => begin([])}>
            {t("Back to collection", "Volver a mi colección")}
          </button>
        </>
      ) : (
        <>
          {session.length > 0 && <strong>{t("Session finished", "Sesión terminada")}</strong>}
          <p>
            {t(
              "Verified positions from your completed games. Play up to three decisions against Stockfish. The first submission determines your review.",
              "Posiciones verificadas de tus partidas terminadas. Juega hasta tres decisiones contra Stockfish. El primer intento determina tu repaso.",
            )}
          </p>
          <div className="row">
            <label>
              {t("Theme", "Tema")}{" "}
              <select value={theme} onChange={(e) => select(e.target.value)}>
                <option value="">{t("Mixed", "Mixto")}</option>
                {Object.entries(themes).map(([id, label]) => {
                  const count = library.filter(
                    (q) => (!saved || collection.has(q.key)) && q.tags.some((tag) => tag === id),
                  ).length;
                  return (
                    count > 0 && (
                      <option key={id} value={id}>
                        {label[p.lang]} · {count}
                      </option>
                    )
                  );
                })}
              </select>
            </label>
            <button
              aria-pressed={saved}
              onClick={() => {
                only(!saved);
                select("");
              }}
            >
              {t("My collection", "Mi colección")}
            </button>
          </div>
          <strong>
            {matches.length} {matches.length === 1 ? t("position", "posición") : t("positions", "posiciones")}{" "}
            · {matches.filter(due).length} {t("new or due", "nuevas o pendientes")}
          </strong>
          {matches.length ? (
            <button className="primary" onClick={run}>
              {t("Start puzzles", "Empezar problemas")} · {matches.length}
            </button>
          ) : (
            <p>
              {saved
                ? t("Save a puzzle to see it here.", "Guarda un problema para verlo aquí.")
                : t(
                    "No verified positions yet. Analyze a completed game first.",
                    "Aún no hay posiciones verificadas. Analiza primero una partida terminada.",
                  )}{" "}
              <a href="#games">{t("Games", "Partidas")}</a>
            </p>
          )}
          {history.length > 0 && (
            <details>
              <summary>
                {t("Unassisted first try", "Primer intento sin ayuda")} · {first}/{history.length}
              </summary>
              {history
                .slice(-20)
                .reverse()
                .map((a) => (
                  <p key={a.at + a.key}>
                    {new Date(a.at).toLocaleString(p.lang)} ·{" "}
                    {a.assisted
                      ? t("Help", "Ayuda")
                      : a.correct
                        ? t("Correct", "Correcto")
                        : t("Review", "Repasar")}{" "}
                    · {a.xp} XP
                  </p>
                ))}
            </details>
          )}
        </>
      )}
    </section>
  );
}
