import "./report-detail.css";
import { useMemo } from "react";
import type { Game } from "../domain/game";
import type { Analysis } from "../domain/analysis";
import type { Lang } from "../domain/courses";
import { issueAt, issueLabels } from "../domain/review-learning";
import { strongestLoss } from "../application/game-review";
import { tr } from "./Practice";

export function gamePace(g: Pick<Game, "timeControl" | "timeClass">, lang: Lang) {
  const t = tr(lang);
  const name =
    g.timeClass &&
    { rapid: t("Rapid", "Rápida"), blitz: "Blitz", bullet: t("Bullet", "Bala"), daily: t("Daily", "Diaria") }[
      g.timeClass
    ];
  const match = /^(\d+)(?:\+(\d+))?$/.exec(g.timeControl);
  const seconds = Number(match?.[1]);
  const duration =
    match && seconds > 0
      ? (seconds % 60 === 0 ? seconds / 60 + " min" : seconds + " s") +
        (Number(match[2]) > 0 ? " + " + match[2] + " s" : "")
      : g.timeControl;
  return [name, duration].filter((v) => v && v !== "?").join(" · ") || t("Unknown pace", "Ritmo desconocido");
}
export function GameFacts({ game, analysis, lang }: { game: Game; analysis?: Analysis; lang: Lang }) {
  const t = tr(lang);
  const loss = useMemo(() => analysis && strongestLoss(analysis, game.color), [analysis, game.color]);
  const topic = useMemo(
    () => analysis && loss && issueAt(loss, analysis.positions[loss.ply - 1]),
    [analysis, loss],
  );
  const moment = loss && Math.ceil(loss.ply / 2);
  const change = (value: number) => (value > 0 ? "+" : "") + value;
  const ratingChanges =
    game.rated === false
      ? []
      : [
          game.whiteRatingDiff !== undefined &&
            game.whiteRating !== undefined &&
            game.white + " " + change(game.whiteRatingDiff),
          game.blackRatingDiff !== undefined &&
            game.blackRating !== undefined &&
            game.black + " " + change(game.blackRatingDiff),
        ].filter(Boolean);
  const when = game.completedAt || game.date;
  const seconds =
    game.completedAt && game.startedAt && game.completedAt > game.startedAt && game.confidence !== "conflict"
      ? Math.floor((game.completedAt - game.startedAt) / 1000)
      : null;
  const finish = game.termination ?? (game.moves.at(-1)?.endsWith("#") ? t("Checkmate", "Jaque mate") : null);
  return (
    <>
      <small className="game-facts">
        {[
          when ? new Date(when).toLocaleDateString(lang, { timeZone: "UTC" }) + " UTC" : null,
          game.moves.length + " " + t("half-moves", "medias jugadas"),
          seconds != null ? Math.floor(seconds / 60) + " min " + (seconds % 60) + " s" : null,
          finish,
        ]
          .filter(Boolean)
          .join(" · ")}
      </small>
      {!!ratingChanges.length && (
        <small className="game-facts">
          {t("Recorded rating change", "Cambio de rating registrado")} · {ratingChanges.join(" · ")}
        </small>
      )}
      {loss && (
        <p className="turning-note">
          {topic ? t(...issueLabels[topic]) + " · " : ""}
          {t("Start with move ", "Empieza por la jugada ")}
          {moment}.{" "}
          {loss.best.endsWith("#")
            ? t("You could finish the game in one move.", "Podías dar mate en una jugada.")
            : loss.phase === "opening"
              ? t(
                  "Check what your opponent can do before developing the next piece.",
                  "Comprueba la respuesta rival antes de desarrollar otra pieza.",
                )
              : t(
                  "Compare the opponent’s reply to each of your options.",
                  "Compara la respuesta rival a cada una de tus opciones.",
                )}
        </p>
      )}
    </>
  );
}
