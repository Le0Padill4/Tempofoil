import { useState, useEffect } from "react";
import { Undo2, Timer } from "lucide-react";
import { Board } from "../Board";
import { tr } from "../Practice";
import { frame } from "../learning/player-position";
import { notation } from "../../domain/notation";
import type { SocialProps } from "./model";
import type { ContestGame } from "./ContestsData";

export function ContestsBoard({
  p,
  game,
  busy,
  exit,
  submit,
}: Pick<SocialProps, "p"> & {
  game: ContestGame;
  busy: boolean;
  exit: () => void;
  submit: (answer: string | string[]) => void;
}) {
  const t = tr(p.lang);
  const [moves, setMoves] = useState<string[]>([]);
  const [choice, choose] = useState("");
  const [deadline] = useState(() => Date.now() + game.until - game.now);
  const [now, tick] = useState(Date.now);
  const { exercise: q } = game;
  const start = frame(q.fen, []);
  const current = frame(q.fen, moves);
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000));
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  if (!current || !start) return <button onClick={exit}>{t("Back", "Volver")}</button>;
  const canMove = !busy && seconds > 0 && !q.choices && moves.length < (q.kind === "single" ? 1 : 128);
  return (
    <section className="tf-contest-game">
      <div className="row spread">
        <button onClick={exit} disabled={busy}>
          {t("Challenges", "Retos")}
        </button>
        <span className="row" role="timer">
          <Timer size={18} />
          {seconds > 3600
            ? new Date(deadline).toLocaleString(p.lang)
            : Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0")}
        </span>
      </div>
      <h2>{q.objective}</h2>
      <Board
        fen={current.fen}
        color={q.color ?? start.color}
        lang={p.lang}
        last={current.last}
        onMove={canMove ? (san) => setMoves([...moves, san]) : undefined}
      />
      {seconds === 0 ? (
        <p role="status">
          {t("Time is up. Return to challenges.", "Se acabó el tiempo. Vuelve a los retos.")}
        </p>
      ) : (
        <>
          {q.choices ? (
            <div className="stack">
              {q.choices.map((x) => (
                <button disabled={busy} key={x} onClick={() => choose(x)} aria-pressed={choice === x}>
                  {x}
                </button>
              ))}
            </div>
          ) : (
            <div className="row spread">
              <span aria-live="polite">
                {moves.length
                  ? moves.map((san) => notation(san, p.notationLang ?? "en")).join(" ")
                  : t("Play on the board", "Juega en el tablero")}
              </span>
              <button disabled={!moves.length || busy} onClick={() => setMoves(moves.slice(0, -1))}>
                <Undo2 size={18} />
                {t("Undo", "Deshacer")}
              </button>
            </div>
          )}
          <button
            className="primary"
            disabled={busy || (!choice && !moves.length)}
            onClick={() => submit(q.choices ? choice : moves)}
          >
            {t("Submit answer", "Enviar respuesta")}
          </button>
          <small>
            {t(
              "One submission. Leaving does not stop the timer.",
              "Un solo envío. Salir no detiene el reloj.",
            )}
          </small>
        </>
      )}
    </section>
  );
}
