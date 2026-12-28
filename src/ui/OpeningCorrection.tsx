import { useState, useEffect, useMemo } from "react";
import { Engine, hasOfflineEngine } from "../infrastructure/engine";
import { numbered } from "../application/whiteCourse";
import { openingFeedback } from "../domain/openingFeedback";
import type { Lang } from "../domain/courses";
import "./opening-correction.css";

function EngineReply({
  fen,
  played,
  expected,
  lang,
  ply,
}: {
  fen: string;
  played: string;
  expected: string;
  lang: Lang;
  ply: number;
}) {
  const [info, show] = useState<Awaited<ReturnType<Engine["trainingContrast"]>>>();
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const engine = new Engine();
    async function compare() {
      try {
        if (!navigator.onLine && !(await hasOfflineEngine())) return;
        const data = await engine.trainingContrast(fen, played, expected, signal);
        if (!signal.aborted) show(data);
      } catch {
        // The legal positional explanation is also available without WASM.
      } finally {
        engine.dispose();
      }
    }
    const timer = setTimeout(compare, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fen, played, expected]);
  if (!info) return null;
  const es = lang === "es";
  const assessment =
    info.delta > 60
      ? es
        ? "El motor prefiere la respuesta de la línea."
        : "The engine prefers the line response."
      : info.delta < -60
        ? es
          ? "El motor prefiere tu jugada. Aquí se practica otro plan."
          : "The engine prefers your move. This exercise practises another plan."
        : info.mate
          ? ""
          : es
            ? "Las dos opciones tienen una valoración similar."
            : "The two moves have similar evaluations.";
  return (
    <small className="engine-reply">
      Stockfish · {es ? "profundidad" : "depth"} {info.depth}. {assessment}{" "}
      {info.reply.length > 0 && (
        <>
          {es ? "Tras" : "After"} {numbered(played, ply, lang)}
          {es ? " puede seguir " : " one line is "}
          {info.reply.map((san, i) => numbered(san, ply + 1 + i, lang)).join(" ")}.
        </>
      )}
    </small>
  );
}
export function OpeningCorrection({
  fen,
  played,
  expected,
  lang,
  extra = false,
  context,
}: {
  fen: string;
  played: string;
  expected: string;
  lang: Lang;
  extra?: boolean;
  context?: string;
}) {
  const { why, idea } = useMemo(
    () => openingFeedback(fen, played, expected, lang),
    [fen, played, expected, lang],
  );
  const es = lang === "es";
  const fields = fen.split(" ");
  const ply = (Number(fields[5]) - 1) * 2 + Number(fields[1] === "b");
  return (
    <div className="opening-correction">
      <p>
        <b>{numbered(played, ply, lang)}</b> ·{" "}
        {context ??
          (extra
            ? es
              ? "Es legal, pero queda fuera de las respuestas analizadas."
              : "Legal, but outside the analysed replies."
            : es
              ? "La jugada es legal, pero sale de la línea."
              : "Legal, but outside this line.")}{" "}
        {why}
      </p>
      <p>
        <b>
          {extra ? "Stockfish" : es ? "Respuesta de la línea" : "Line response"} ·{" "}
          {numbered(expected, ply, lang)}
        </b>{" "}
        {idea}
      </p>
      <EngineReply
        key={fen + played + expected}
        fen={fen}
        played={played}
        expected={expected}
        lang={lang}
        ply={ply}
      />
      <small>
        {es
          ? "Inténtalo de nuevo. Repasarás esta posición más adelante."
          : "Try again. This position will come back for review."}
      </small>
    </div>
  );
}
