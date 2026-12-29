import { lessonsFrom } from "../application/latest-review";
import { useMemo } from "react";
import { ArrowRight, RefreshCw, FileText, BookOpen, Repeat2 } from "lucide-react";
import type { Profile } from "../application/profile";
import { keyMoments, strongestLoss } from "../application/game-review";
import type { Report } from "../domain/learning";
import { supportedError } from "../domain/evidence";
import { GameStatus, type ProgressSource } from "./GameStatus";
import { Diagram } from "./Board";
import { tr } from "./Practice";
import { Performance } from "./Performance";
import "./latest-game.css";
export function latestPosition(row: Report, p: Profile) {
  const a = p.analyses[row.game.id];
  return (a && strongestLoss(a, row.game.color)?.fen) ?? a?.moves.at(-1)?.fen ?? row.game.fen;
}
export function LatestGame({
  p,
  row,
  source,
  open,
  go,
  retry,
}: {
  p: Profile;
  row: Report;
  source?: ProgressSource;
  open: () => void;
  go: (path: string) => void;
  retry: () => void;
}) {
  const { game: g, opening } = row;
  const t = tr(p.lang);
  const a = p.analyses[g.id];
  const position = latestPosition(row, p);
  const lesson = useMemo(() => (a ? lessonsFrom(a, g.color) : undefined), [a, g.color]);
  const focus = lesson?.focus;
  const pace = clockName(g.timeControl);
  const course = opening && "id" in opening && typeof opening.id === "string" ? opening.id : undefined;
  const resume = p.lastReview?.id === g.id ? p.lastReview : undefined;
  const own = g.color === "w";
  const rival = own ? g.black : g.white;
  const rating = own ? g.blackRating : g.whiteRating;
  const result =
    g.result === "1/2-1/2"
      ? t("Draw", "Tablas")
      : (g.result === "1-0") === own
        ? t("Win", "Victoria")
        : t("Loss", "Derrota");
  const clock = g.timeClass
    ? {
        rapid: t("Rapid", "Rápida"),
        daily: t("Daily", "Diaria"),
        blitz: "Blitz",
        bullet: t("Bullet", "Bala"),
      }[g.timeClass]
    : undefined;
  const caption = opening ? (p.lang === "es" ? (opening.nameEs ?? opening.name) : opening.name) : g.opening;
  const critical = a ? keyMoments(a, g.color).length : 0;
  const accuracy = a?.accuracy[g.color];
  const count = row.errors.filter((m) => m.loss >= 10 && supportedError(row, m)).length;
  return (
    <section className="latest-game">
      <h2>{t("Your latest game", "Tu última partida")}</h2>
      <div className="latest-body">
        <div className="latest-board">
          <Diagram fen={position} color={g.color} />
        </div>
        <div className="latest-copy">
          <span>
            {result} · {(clock ?? pace) ? (clock ?? pace) + " · " : ""}{" "}
            {own ? t("White", "Blancas") : t("Black", "Negras")}
          </span>
          <strong>
            vs. {rival} {rating && <small>{rating}</small>}
          </strong>
          <div>{caption || t("Outside the catalog", "Fuera del catálogo")}</div>
          <GameStatus source={source} id={g.id} report={a} batch={p.batch} lang={p.lang} />
          {a && (
            <div className="latest-stats">
              <span>
                <b>{accuracy == null ? "—" : accuracy + "%"}</b>
                {t("Accuracy", "Precisión")}
              </span>
              <span>
                <b>{count}</b>
                {t("Major losses", "Errores importantes")}
              </span>
              <span>
                <b>{critical}</b>
                {t("Key moves", "Decisiones clave")}
              </span>
            </div>
          )}
          <Performance game={g} analysis={a} history={p} lang={p.lang} compact />
          {focus && (
            <div className="latest-focus">
              {t("Focus", "Para practicar")} · <strong>{focus[p.lang === "es" ? 1 : 0]}</strong>
            </div>
          )}
          <button type="button" className="primary" onClick={open}>
            {t("Review my latest game", "Revisar mi última partida")} <ArrowRight size={19} />
          </button>
        </div>
      </div>
      <div className="latest-links">
        {p.sync?.provider === "chess.com" && (
          <button onClick={() => go("games/just-played")}>
            <RefreshCw />
            {t("I just played", "Acabo de jugar")}
          </button>
        )}
        <button onClick={() => go("games/pgn")}>
          <FileText />
          {t("Open PGN", "Abrir PGN")}
        </button>
        {resume && resume.ply < g.moves.length && (
          <button onClick={() => go("analysis/" + g.id + "/" + resume.ply)}>
            <ArrowRight />
            {t("Resume review", "Continuar revisión")}
          </button>
        )}
        {!!lesson?.missed.length && (
          <button onClick={retry}>
            <Repeat2 />
            {t("Retry my mistakes", "Reintentar mis errores")}
          </button>
        )}
        {course && (
          <button onClick={() => go("study/" + course + "/" + g.color)}>
            <BookOpen />
            {t("Learn this opening", "Aprender esta apertura")}
          </button>
        )}
      </div>
    </section>
  );
}
function clockName(value: string) {
  if (!value || value === "?" || value === "-") return;
  const parts = value.match(/^(\d+)(?:\+(\d+))?$/);
  if (!parts) return value;
  return Number(parts[1]) % 60 === 0
    ? Number(parts[1]) / 60 + " min" + (parts[2] ? " + " + parts[2] + " s" : "")
    : value;
}
