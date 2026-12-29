import { identifyColor, normalizePlayer, type Game } from "../domain/game";

export type SeatMode = Game["color"] | "auto" | "choose";
export type Seats = Partial<Record<string, Game["color"]>>;

// Work only with validated games from the parser. Even a partially resolved
// collection is held back until every ambiguous game has a user decision.
export function chooseSeats(
  games: Game[],
  mode: SeatMode,
  name: string,
  choices: Seats = {},
  linked?: string,
) {
  const explicitName = name.trim() && normalizePlayer(name) !== normalizePlayer(linked ?? "");
  const ready: Game[] = [];
  const missing: Game[] = [];
  for (const game of games) {
    const matched = mode === "auto" ? identifyColor(game.white, game.black, name) : undefined;
    const picked = mode === "w" || mode === "b" ? mode : choices[game.id];
    const color = picked ?? matched;
    if (!color) missing.push(game);
    else ready.push({ ...game, color, localSide: explicitName ? color : picked });
  }
  return { ready: missing.length ? [] : ready, missing };
}
