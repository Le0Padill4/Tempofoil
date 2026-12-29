import { safeContext } from "../domain/teaching";
import { Chess } from "chess.js";
import { classNameFor, MoveClassificationBadge } from "./MoveClassificationBadge";
import { LinePreview } from "./LinePreview";
import { positionKey } from "../domain/eco";
import { useState, useEffect, useMemo } from "react";
import { Engine, hasOfflineEngine } from "../infrastructure/engine";
import { numbered } from "../application/whiteCourse";
import { openingFeedback } from "../domain/openingFeedback";
import { notation, notationText } from "../domain/notation";
import type { Lang } from "../domain/courses";
import "./opening-correction.css";

export function EngineReply({
  fen,
  played,
  expected,
  lang,
  notationLang = lang,
  ply,
}: {
  fen: string;
  played: string;
  expected: string;
  lang: Lang;
  notationLang?: Lang;
  ply: number;
}) {
  const [info, show] = useState<Awaited<ReturnType<Engine["trainingContrast"]>>>();
  const [unavailable, offline] = useState(false);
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
        if (!signal.aborted) offline(true);
      }
    }
    const timer = setTimeout(compare, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fen, played, expected]);
  const es = lang === "es";
  const t = (en: string, spanish: string) => (es ? spanish : en);
  if (!info)
    return (
      <small>
        {unavailable
          ? t(
              "Only the position has been checked. The search was inconclusive.",
              "Solo se comprobó la posición. No hay una evaluación concluyente.",
            )
          : t("Checking replies…", "Comprobando respuestas…")}
      </small>
    );
  const a = info.assessment;
  const type = a.classification;
  const stable = a.checked && type;
  const explanation =
    a.grade === "uncertain"
      ? t(
          "The searches disagree. Keep both moves for comparison.",
          "Las búsquedas discrepan. Compara ambas jugadas.",
        )
      : type === "best" || a.solutions.includes(played)
        ? t(
            "Your move also works at this depth. The lesson asks for a specific line.",
            "Tu jugada también funciona a esta profundidad. La lección pide una línea concreta.",
          )
        : (a.expectedLoss ?? 1) < 0.05
          ? t(
              "Playable at this depth, outside the lesson goal.",
              "Es jugable a esta profundidad y se sale del objetivo de la lección.",
            )
          : (a.tactical?.[lang] ??
            t(
              "Compare the reply with the engine’s first choice.",
              "Compara la respuesta con la primera opción del motor.",
            ));
  const lines: [string, string[]][] = [
    [t("Your move", "Tu jugada"), info.attempt],
    [t("Lesson", "Lección"), info.model],
  ];
  if (info.best[0] !== played && info.best[0] !== expected) lines.push(["Stockfish", info.best]);
  return (
    <>
      <small className="engine-reply">
        {stable && (
          <span>
            <MoveClassificationBadge kind={type} lang={lang} size={20} decorative />
            {classNameFor(type, lang)} ·{" "}
          </span>
        )}
        Stockfish · {t("depth", "profundidad")} {info.depth}. {notationText(explanation, notationLang)}{" "}
        {stable && !info.mate && (
          <>
            {t("Lesson minus attempt", "Línea menos intento")} {info.delta > 0 ? "+" : ""}
            {(info.delta / 100).toFixed(2)} {t("pawns", "peones")}.{" "}
          </>
        )}
        {info.reply.length > 0 && (
          <>
            {t("One possible reply is", "Una respuesta posible es")}{" "}
            {info.reply.map((san, i) => numbered(san, ply + 1 + i, notationLang)).join(" ")}.
          </>
        )}
      </small>
      <LinePreview notationLang={notationLang} fen={fen} lines={lines} lang={lang} ply={ply} />
    </>
  );
}
function Alternative({ fen, played, lang }: { fen: string; played: string; lang: Lang }) {
  const [link, set] = useState<{ id: string; title: string }>();
  useEffect(() => {
    let active = true;
    const board = new Chess(fen);
    board.move(played);
    const key = positionKey(fen);
    void import("../infrastructure/eco")
      .then(({ through }) => {
        const candidates = through(board.fen()).filter((l) =>
          l.keys.some((k, i) => k === key && l.moves[i] === played && !l.warnings[i]),
        );
        const line = candidates.sort((a, b) => a.moves.length - b.moves.length)[0];
        if (active && line) set({ id: line.id, title: lang === "es" ? line.nameEs : line.name });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [fen, played, lang]);
  return link ? (
    <a href={"#openings/eco/" + link.id}>
      {lang === "es" ? "Practicar otra línea" : "Practice another line"} · {link.title}
    </a>
  ) : null;
}
export function OpeningCorrection({
  fen,
  played,
  expected,
  lang,
  notationLang = lang,
  reveal,
  extra = false,
  context,
  save,
  saved,
  retry,
}: {
  fen: string;
  played: string;
  expected: string;
  lang: Lang;
  notationLang?: Lang;
  reveal: boolean;
  extra?: boolean;
  context?: string;
  save?: () => void;
  saved?: boolean;
  retry?: () => void;
}) {
  const feedback = useMemo(
    () => (reveal ? openingFeedback(fen, played, expected, lang, notationLang) : undefined),
    [fen, played, expected, lang, notationLang, reveal],
  );
  const es = lang === "es";
  const threat = useMemo(() => {
    const game = new Chess(fen);
    game.move(played);
    const mate = game.moves().find((s) => s.endsWith("#"));
    if (mate)
      return (
        (es ? "Permites mate inmediato con " : "This allows an immediate mate with ") +
        notation(mate, notationLang) +
        "."
      );
    const forcing = game
      .moves({ verbose: true })
      .filter((m) => m.san.endsWith("+") || m.captured)
      .sort((a, b) => Number(b.san.endsWith("+")) - Number(a.san.endsWith("+")));
    const moves = forcing
      .slice(0, 3)
      .map((m) => notation(m.san, notationLang))
      .join(", ");
    return moves
      ? (es
          ? "Comprueba estos jaques o capturas del rival antes de decidir. "
          : "Check these opponent checks or captures before deciding. ") + moves
      : es
        ? "El rival no tiene jaques ni capturas inmediatos. Compara qué casillas controlas."
        : "Your opponent has no immediate checks or captures. Compare the squares you control.";
  }, [fen, played, es, notationLang]);
  const fields = fen.split(" ");
  const ply = (Number(fields[5]) - 1) * 2 + Number(fields[1] === "b");
  return (
    <div className="opening-correction">
      <p>
        <b>{numbered(played, ply, notationLang)}</b> ·{" "}
        {(reveal ? context : safeContext(context, expected)) ??
          (extra
            ? es
              ? "Es legal, pero queda fuera de las respuestas analizadas."
              : "Legal, but outside the analysed replies."
            : es
              ? "La jugada es legal, pero sale de la línea."
              : "Legal, but outside this line.")}{" "}
        {feedback?.why}
      </p>
      {feedback && (
        <p>
          <b>
            {extra ? "Stockfish" : es ? "Respuesta de la línea" : "Line response"} ·{" "}
            {numbered(expected, ply, notationLang)}
          </b>{" "}
          {feedback.idea}
        </p>
      )}
      <details className="line-contrast">
        <summary>{es ? "¿Qué puede hacer el rival?" : "What can the opponent do?"}</summary>
        <p>
          {reveal
            ? threat
            : (safeContext(threat, expected) ??
              (es
                ? "Revisa los jaques y las capturas que permites."
                : "Check the checks and captures you allow."))}
        </p>
      </details>
      {reveal && (
        <EngineReply
          notationLang={notationLang}
          key={fen + played + expected}
          fen={fen}
          played={played}
          expected={expected}
          lang={lang}
          ply={ply}
        />
      )}
      <small>
        {es
          ? "Inténtalo de nuevo. Repasarás esta posición más adelante."
          : "Try again. This position will come back for review."}
      </small>
      {reveal && <Alternative key={fen + played + lang} fen={fen} played={played} lang={lang} />}
      {retry && (
        <div className="contrast-actions">
          <button onClick={retry}>{es ? "Reintentar" : "Try again"}</button>
          {save && (
            <button disabled={saved} onClick={save}>
              {saved ? (es ? "Guardada" : "Saved") : es ? "Guardar posición" : "Save position"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
