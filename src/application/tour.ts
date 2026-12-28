import { parseOne } from "../domain/pgn";
import { book } from "../domain/courses";
import { review } from "../domain/learning";
import { makeLine } from "../domain/repertoire";
import { initial, type Profile } from "./profile";
import { queueFor } from "./batch";
const games = [
  ["Sol", "e4 e5 Bc4 Nc6 Qh5 Nf6 Qd1", "1/2-1/2", false],
  ["Luna", "f3 e5 g4 Qh4#", "0-1", false],
  ["Cobre", "e4 c6 d4 d5 e5 Bf5 Nf3", "1-0", false],
  ["Jade", "d4 d5 e4 c6 e5 Bf5", "1/2-1/2", true],
  ["Luna", "e4 e5 Nf3 Nc6 Bc4 Nf6 d3", "1-0", false],
  ["Luna", "e4 e5 Nf3 Nc6 Bc4 Bc5 c3", "0-1", false],
  ["Cobre", "e4 c6 d4 d5 e5 c5", "1/2-1/2", false],
  ["Sol", "d4 d5 Bf4 Nf6 e3", "0-1", true],
] as const;
const days = [0.03, 0.25, 1, 2, 3, 6, 15, 34];
export function tourProfile(lang: Profile["lang"], now = Date.now()) {
  const p = initial(lang);
  const date = (at: number) => new Date(at).toISOString().slice(0, 10).replaceAll("-", ".");
  const clock = (at: number) => new Date(at).toISOString().slice(11, 19);
  p.games = games.map(([player, moves, result, black], i) => {
    const at = now - Math.round(days[i] * 86400000);
    const tags = {
      Event: "Tempofoil synthetic " + (i + 1),
      White: black ? player : "Tempo",
      Black: black ? "Tempo" : player,
      WhiteElo: 1200 + i * 7,
      BlackElo: 1220 - i * 2,
      UTCDate: date(at),
      UTCTime: clock(at),
      UTCEndDate: date(at + 600000),
      UTCEndTime: clock(at + 600000),
      TimeControl: i % 3 ? "600" : "180+2",
      Result: result,
    };
    const pgn =
      Object.entries(tags)
        .map(([k, v]) => "[" + k + ' "' + v + '"]')
        .join("\n") +
      "\n\n" +
      moves +
      " " +
      result;
    return parseOne(pgn, black ? "b" : "w");
  });
  p.lines = [
    makeLine(lang === "es" ? "Ejemplo · Italiana" : "Sample · Italian", "w", [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bc4",
      "Bc5",
      "c3",
    ]),
  ];
  const ex = book.find((q) => q.ply === 4 && q.solutions.includes("Bc4"));
  if (!ex) throw Error("Missing tour position");
  for (const delta of [57, 30, 14, 8, 4]) {
    p.study = review(p.study, ex, delta !== 57, false, now - delta * 86400000);
    const a = p.study.history.at(-1);
    if (a) {
      a.activeSeconds = 12;
      a.masteryTest = delta === 8;
    }
  }
  p.batch = queueFor(p.games);
  p.onboarded = false;
  return p;
}
