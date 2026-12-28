import { parseOne } from "../src/domain/pgn";
import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { guide, previousPlayer } from "../src/application/daily-guide";
import { freshAttempt } from "../src/application/practice";
import { initial, migrate } from "../src/application/profile";
import { book, exerciseKey, questionKey } from "../src/domain/courses";
import { noteFor } from "../src/domain/dossier-annotation";
import { extendedSeries } from "../src/domain/dossier-extended";
import { positionKey } from "../src/domain/eco";
import { review } from "../src/domain/learning";
import { exact } from "../src/infrastructure/eco";

const now = Date.UTC(2026, 11, 25, 12);

test("new bilingual notes map to independent legal move objectives and official source prefixes", () => {
  const keys = new Set<string>();
  for (const series of extendedSeries) {
    const chess = new Chess();
    const path = series.prefix.split(" ");
    for (const san of path) chess.move(san, { strict: true });
    for (const [san, es, en] of series.moves) {
      const move = chess.move(san, { strict: true });
      const key = `${positionKey(move.before)} ${move.san}`;
      expect(keys.has(key)).toBe(false);
      keys.add(key);
      path.push(san);
      const line = exact(path)[0];
      expect(line.fens[path.length]).toBe(move.after);
      expect(noteFor(move, "es")).toEqual({ source: "editorial-1.4", text: es });
      expect(noteFor(move, "en")).toEqual({ source: "editorial-1.4", text: en });
    }
  }
  expect(keys.size).toBe(62);
});

test("the Benoni note about en passant expires and a blocked pin differs from a real one", () => {
  const after = (moves: string) => {
    const game = new Chess();
    for (const san of moves.split(" ")) game.move(san, { strict: true });
    return game;
  };
  const benoni = after("d4 Nf6 c4 c5 d5");
  const leap = benoni.move("e5");
  expect(noteFor(leap, "es")?.text).toContain("al paso");
  expect(
    benoni
      .moves({ verbose: true })
      .filter((m) => m.isEnPassant())
      .map((m) => m.san),
  ).toEqual(["dxe6"]);
  benoni.move("Nc3");
  benoni.move("d6");
  expect(benoni.moves({ verbose: true }).some((m) => m.isEnPassant())).toBe(false);
  const dutch = after("d4 f5 e4 fxe4 Nc3 Nf6");
  expect(noteFor(dutch.move("Bg5"), "es")?.text).toContain("no hay clavada");
  dutch.move("Ng8");
  expect(dutch.attackers("d8", "w")).not.toContain("g5");
  const accepted = after("d4 d5 c4 dxc4 Nf3 Nf6 e3");
  expect(noteFor(accepted.move("Bg4"), "en")?.text).toContain("pins");
  accepted.move("Ng1");
  expect(accepted.attackers("d1", "b")).toContain("g4");
});

test("restoration uses the last active unfinished workout even if new evidence arrives", () => {
  const session = {
    items: [book[2], book[3]],
    index: 1,
    budget: 300,
    elapsed: 103,
    paused: true,
    attempt: { ...freshAttempt(), hint: 3 },
    day: 32,
  };
  const drill = { items: [book[5]], index: 0, mode: "guided", origin: "openings", day: 33, paused: true };
  const restore = (lastWorkout: string, index = 0) =>
    migrate(
      JSON.parse(
        JSON.stringify({
          ...initial("es"),
          lastWorkout,
          session,
          drill: { ...drill, index },
          sessionSeconds: 900,
        }),
      ),
    );
  const select = (lastWorkout: string, index = 0) =>
    guide(restore(lastWorkout, index), {}, [], now, [book[6]], []);
  expect(select("daily")).toMatchObject({ route: "today", index: 1, budget: 300, saved: session });
  expect(select("lesson")).toMatchObject({ route: "lesson", index: 0, saved: drill });
  expect(select("lesson", 1)).toMatchObject({ route: "today", index: 1, saved: session });
});

test("the daily guide honors saved active time, adapts to recent pace and respects future review dates", () => {
  const profile = initial("es");
  const study = review(profile.study, book[3], true, false, now);
  expect(+study.memory[exerciseKey(book[3])].card.dueAt).toBeGreaterThan(now);
  const plan = (seconds: number, pace: number) => {
    const history = study.history.map((entry) => ({ ...entry, activeSeconds: pace }));
    const p = migrate({ ...profile, sessionSeconds: seconds, study: { ...study, history } });
    return guide(p, p.study.memory, [], now, [book[3], book[5], book[5]], []);
  };
  for (const seconds of [300, 600, 900]) {
    const result = plan(seconds, 30);
    expect(result.budget).toBe(seconds);
    expect(result.items[0]).toEqual(book[5]);
    expect(new Set(result.items.map(questionKey)).size).toBe(result.items.length);
    expect(result.items.map(exerciseKey)).not.toContain(exerciseKey(book[3]));
  }
  expect(plan(600, 110).items.length).toBeLessThan(plan(600, 30).items.length);
});

test("a previous seat is labeled instead of attributing it to the active profile", () => {
  const game = parseOne('[White "One"]\n[Black "Two"]\n[Result "1-0"]\n\n1. e4 c5 1-0', "b");
  const q = { ...book[0], source: game.id, fen: game.fen };
  expect(previousPlayer({ games: [game] }, [q], 0)).toEqual({ white: true, name: "One" });
  expect(previousPlayer({ games: [{ ...game, color: "w" }] }, [q], 0)).toBeUndefined();
  expect(previousPlayer({ games: [game] }, [q, book[0]], 1)).toBeUndefined();
});
