import { ArrowRight } from "lucide-react";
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
}: {
  p: Profile;
  row: Report;
  source?: ProgressSource;
  open: () => void;
}) {
  const { game: g, opening } = row;
  const t = tr(p.lang);
  const a = p.analyses[g.id];
  const position = latestPosition(row, p);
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
            {result} · {clock ?? g.timeControl} · {own ? t("White", "Blancas") : t("Black", "Negras")}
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
          <button type="button" className="primary" onClick={open}>
            {t("Review my latest game", "Revisar mi última partida")} <ArrowRight size={19} />
          </button>
        </div>
      </div>
    </section>
  );
}
