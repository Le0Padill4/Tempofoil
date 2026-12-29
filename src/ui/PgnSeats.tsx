import type { Game } from "../domain/game";
import type { Seats } from "../application/pgn-seats";
import type { Lang } from "../domain/courses";
import { tr } from "./Practice";

export function PgnSeats({
  games,
  choices,
  choose,
  lang,
}: {
  games: Game[];
  choices: Seats;
  choose: (choices: Seats) => void;
  lang: Lang;
}) {
  const t = tr(lang);
  if (!games.length) return null;
  return (
    <fieldset className="pgn-seats">
      <legend>{t("Which side did you play?", "¿Con qué color jugaste?")}</legend>
      <p>
        {t(
          "Choose a side for each game before saving. This only affects the local PGN.",
          "Elige tu color en cada partida antes de guardarla. Esto solo afecta al PGN local.",
        )}
      </p>
      {games.map((game, index) => (
        <label key={game.id}>
          <span>
            {index + 1}. {game.white} · {game.black}
          </span>
          <small>
            {game.moves.slice(0, 6).join(" ")} · {game.result}
          </small>
          <select
            required
            value={choices[game.id] ?? ""}
            onChange={(e) => choose({ ...choices, [game.id]: e.target.value as Game["color"] })}
          >
            <option value="">{t("Choose side", "Elige color")}</option>
            <option value="w">
              {t("White", "Blancas")} · {game.white}
            </option>
            <option value="b">
              {t("Black", "Negras")} · {game.black}
            </option>
          </select>
        </label>
      ))}
    </fieldset>
  );
}
