import { useMemo, useState } from "react";
import { ArrowUpRight, BookOpen } from "lucide-react";
import type { Profile } from "../application/profile";
import { courseFromGame, studyTrace } from "../application/game-lesson";
import { lessonLine } from "../infrastructure/eco";
import { type Report, openingHistory } from "../domain/learning";
import { fundamentals } from "../domain/opening-coverage";
import { sampleTime } from "../domain/insights";
import { notation } from "../domain/notation";
import { accuracyDetail } from "../domain/accuracy";
import { tr } from "./Practice";
import "./learning-signals.css";
import "./opening-transfer.css";

// Available immediately after a PGN import. Only accuracy and phase boundaries
// depend on the engine. A different move alone never implies an error.
export default function OpeningTransfer({ p, rows }: { p: Profile; rows: Report[] }) {
  const t = tr(p.lang);
  const [selected, select] = useState("");
  const games = useMemo(() => rows.slice().sort((a, b) => sampleTime(b.game) - sampleTime(a.game)), [rows]);
  const row = games.find((r) => r.game.id === selected) ?? games[0];
  const game = row?.game;
  const trace = useMemo(() => game && studyTrace(game, openingHistory(game, 128), p, lessonLine), [game, p]);
  if (!row) return null;
  const display = (index: number) =>
    String(Math.floor(index / 2) + 1) +
    (index % 2 ? "… " : ". ") +
    notation(game.moves[index], p.notationLang ?? "en");
  const opening = row.opening;
  const player = game.color === "w" ? t("White", "Blancas") : t("Black", "Negras");
  const basics = fundamentals(game, openingHistory(game));
  const report = p.analyses[game.id];
  const moves = report?.moves ?? [];
  const quality = accuracyDetail(
    moves.filter((m) => m.phase === "opening"),
    game.color,
  );
  const transition = moves.find((m) => m.phase === "middlegame");
  const ending = moves.find((m) => m.phase === "endgame");
  const difference = trace?.difference;
  const witness = difference?.expected ?? trace?.matched;
  const path = courseFromGame(trace, game.color);
  const before = "#analysis/" + game.id + "/";
  const unavailable = t("Not enough evidence", "Sin evidencia suficiente");
  return (
    <section
      className="learning-signals opening-transfer"
      aria-label={t("Opening progress", "Progreso de aperturas")}
    >
      <h2>
        <BookOpen size={20} aria-hidden />
        {t("Your openings in play", "Tus aperturas en partida")}
      </h2>
      {games.length > 1 && (
        <label>
          {t("Game", "Partida")}
          <select
            value={game.id}
            onChange={(e) => select(e.currentTarget.value)}
            style={{ minWidth: 0, maxWidth: "100%" }}
          >
            {games.map(({ game: g }) => (
              <option key={g.id} value={g.id}>
                {g.white} – {g.black} ·{" "}
                {sampleTime(g)
                  ? new Date(sampleTime(g)).toLocaleDateString(p.lang, { timeZone: "UTC" })
                  : g.result}
              </option>
            ))}
          </select>
        </label>
      )}
      <a href={before + "0"}>
        <span>
          {game.white} – {game.black} · {player}
          {opening && (
            <small>
              {opening.eco} · {p.lang === "es" ? (opening.nameEs ?? opening.name) : opening.name}
            </small>
          )}
        </span>
        <ArrowUpRight size={18} aria-hidden />
      </a>
      {basics && (
        <p>
          <strong>
            {t("Fundamentals", "Fundamentos")} · {basics.turns} {t("moves", "jugadas")}
          </strong>
          <small>
            {t("Minor pieces developed", "Piezas menores desarrolladas")} · {basics.developed}/4 ·{" "}
            {basics.castled ? t("Castled", "Con enroque") : t("No castling", "Sin enroque")}
          </small>
        </p>
      )}
      <p>
        <strong>{t("Repertoire coverage", "Cobertura del repertorio")}</strong>
        {p.lines.some((line) => line.color === game.color) ? (
          <>
            {" · "}
            {row.prepared ?? 0}/{row.total}
            <small>
              {t(
                "First ten moves and later repertoire positions",
                "Primeras diez jugadas y posiciones posteriores preparadas",
              )}
              {!!row.prepared && " · " + t("Followed", "Seguidas") + " " + row.covered + "/" + row.prepared}
            </small>
          </>
        ) : (
          <small>{t("No saved lines for this color.", "Aún no guardaste líneas con este color.")}</small>
        )}
      </p>
      <p>
        <strong>{t("Studied line", "Línea estudiada")}</strong> ·{" "}
        {witness
          ? p.lang === "es"
            ? witness.line.nameEs
            : witness.line.name
          : t("No match yet", "Sin coincidencias todavía")}
        {trace?.lastStudied !== undefined && (
          <small>
            {t("Last studied move", "Última jugada estudiada")} · {display(trace.lastStudied)}
          </small>
        )}
        {trace?.transposed && <small>{t("Transposition", "Transposición")}</small>}
      </p>
      {difference && (
        <a href={before + difference.index}>
          <span>
            {t("First difference from my studies", "Primera diferencia con lo estudiado")} ·{" "}
            {display(difference.index)}
            <small>
              {difference.move.color === game.color
                ? t("Your move", "Tu jugada")
                : t("Opponent’s move", "Jugada rival")}{" "}
              · {t("A different move can be just as good.", "Otra jugada puede ser igual de buena.")}
            </small>
          </span>
          <ArrowUpRight size={18} aria-hidden />
        </a>
      )}
      {path && (
        <a className="opening-resume" href={path}>
          {t("Study from this position", "Estudiar desde esta posición")}
          <ArrowUpRight size={18} aria-hidden />
        </a>
      )}
      <p>
        <strong>{t("Opening accuracy", "Precisión de apertura")}</strong> ·{" "}
        {quality.value === null
          ? unavailable
          : quality.value + " % · " + quality.eligible + " " + t("decisions", "decisiones")}
        {quality.value !== null &&
          (quality.confidence === "low" || report?.pipeline?.stage === "preliminary") && (
            <small>{t("Preliminary", "Preliminar")}</small>
          )}
      </p>
      {transition && (
        <a href={before + (transition.ply - 1)}>
          {t("Middlegame transition", "Transición al medio juego")} · {display(transition.ply - 1)}
          <ArrowUpRight size={18} aria-hidden />
        </a>
      )}
      {ending && (
        <a href={before + (ending.ply - 1)}>
          {t("Endgame", "Final")} · {display(ending.ply - 1)}
          <ArrowUpRight size={18} aria-hidden />
        </a>
      )}
    </section>
  );
}
