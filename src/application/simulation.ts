import { Chess, type Color } from "chess.js";
import type { Game } from "../domain/game";
import { positionKey, type Continuation } from "../domain/eco";
import type { Lang } from "../domain/courses";

export type SimulationGame = Pick<
  Game,
  "white" | "black" | "whiteRating" | "blackRating" | "color" | "id" | "fen" | "moves" | "timeControl" | "pgn"
> & { provider: "simulation"; result: Game["result"] | "*" };
export type ReviewGame = Game | SimulationGame;

// Timed drills can stop before a chess result exists. Never turn that into a draw or a rated loss.
export function transcript(
  fen: string,
  moves: string[],
  side: Color,
  lang: Lang,
  seconds: number,
  switched: boolean,
): SimulationGame {
  const board = new Chess(fen);
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const name = (color: Color) =>
    switched
      ? t("Mixed control", "Control mixto")
      : side === color
        ? t("You", "Tú")
        : t("Simulator", "Simulador");
  const white = name("w"),
    black = name("b");
  board.setHeader("Event", "Tempofoil Training");
  board.setHeader("White", white);
  board.setHeader("Black", black);
  for (const san of moves) board.move(san, { strict: true });
  const result = board.isCheckmate()
    ? board.turn() === "w"
      ? "0-1"
      : "1-0"
    : board.isDraw()
      ? "1/2-1/2"
      : "*";
  board.setHeader("Result", result);
  const timeControl = seconds ? seconds + t(" s per decision", " s por decisión") : t("Untimed", "Sin reloj");
  if (seconds) board.setHeader("TempofoilDecisionSeconds", String(seconds));
  return {
    provider: "simulation",
    fen,
    id: "simulation",
    color: side,
    white,
    black,
    result,
    moves: [...moves],
    timeControl,
    pgn: board.pgn({ maxWidth: 80 }),
  };
}

export type Weighted = [string, number][];
export type Source = "observed" | "sample" | "book" | "engine";
export type SimulationMode = "human" | "book" | "engine";
export type Observation = { san: string; source: Source; count: number; total: number };
export type Band = Record<string, { m: Weighted }>;

// Pool observed counts, never use the number of catalog variations as human play frequency.
export function selectReply(
  fen: string,
  mode: SimulationMode,
  observed: string[],
  sample: Weighted,
  book: Continuation[],
  random = Math.random,
): Observation | undefined {
  if (mode === "engine") return;
  const position = positionKey(fen);
  const legal = new Set(new Chess(fen).moves());
  function pick(source: Source, weights: Weighted) {
    const counts = new Map<string, number>();
    for (const [san, n] of weights) {
      if (legal.has(san) && Number.isSafeInteger(n) && n > 0) counts.set(san, n + (counts.get(san) ?? 0));
    }
    const total = [...counts.values()].reduce((a, b) => a + b, 0);
    if (!total) return;
    let target = random() * total;
    for (const [san, count] of counts) {
      target -= count;
      if (target < 0) return { san, source, count, total };
    }
  }
  if (mode === "human") {
    const human =
      pick(
        "observed",
        observed.map((m) => [m, 1]),
      ) ?? pick("sample", sample);
    if (human) return human;
  }
  return pick(
    "book",
    book
      .filter((edge) =>
        edge.lines.some((line) =>
          line.keys.some((k, i) => k === position && line.moves[i] === edge.san && !line.warnings[i]),
        ),
      )
      .map((edge) => [edge.san, 1]),
  );
}

// The sample is indexed by exact SAN prefix. At an arbitrary entry FEN, pool only
// catalog move orders that really arrive at that position, once per prefix.
export function sampleFrequencies(fen: string, book: Continuation[], bands: Band[]): Weighted {
  const key = positionKey(fen);
  const prefixes = new Set<string>();
  if (key === positionKey(new Chess().fen())) prefixes.add("");
  else
    for (const edge of book)
      for (const line of edge.lines)
        for (const [i, k] of line.keys.entries()) {
          if (k === key) prefixes.add(line.moves.slice(0, i).join(" "));
        }
  return [...prefixes].flatMap((path) => bands.flatMap((b) => b[path]?.m ?? []));
}
