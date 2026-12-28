import { Chess } from "chess.js";
import { assess, PRESETS, ENGINE_VERSION, type Analysis } from "../src/domain/analysis";
import { afterEach, expect, test, vi } from "vitest";
import { importGames, type Sync } from "../src/infrastructure/providers";
import { mergeGames, parseOne } from "../src/infrastructure/import";
import { initial, migrate } from "../src/application/profile";
import { activeMemory, applyReview, mergeLibrary, studyPool } from "../src/application/learner";
import { queueFor } from "../src/application/batch";
import { aggregate } from "../src/domain/insights";
import { reports, review } from "../src/domain/learning";
import { transfer } from "../src/domain/transfer";
import { mergeProfiles } from "../src/application/sync";
import { book } from "../src/domain/courses";

const at = Date.UTC(2026, 2, 8, 9);
const end = at + 3600000;
const pgn = (start: string) =>
  '[White "Ana"]\n[Black "Bea"]\n[Date "2026.03.08"]\n' +
  (start ? '[StartTime "' + start + '"]\n' : "") +
  '[EndDate "2026.03.08"]\n[EndTime "10:00:00"]\n[Timezone "UTC"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 0-1';
const profile = initial("es");
const history = review(
  profile.study,
  { ...book[0], fen: parseOne(pgn(""), "w").fen, solutions: ["e4"] },
  true,
  false,
  at,
).history;
const connection = (username: string): Sync => ({
  provider: "chess.com",
  username,
  at: end,
  limit: 100,
  incomplete: false,
});
const rows = (games: ReturnType<typeof parseOne>[]) => reports(games, {}, [], () => undefined);
const read = (start: string) => transfer(history, rows([parseOne(pgn(start), "w")]), {}, end + 1000);
async function archive(name: string, record: { pgn?: string; start_time?: number } = {}) {
  const http = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ archives: [`https://api.chess.com/pub/player/${name}/games/2026/03`] }),
    )
    .mockResolvedValueOnce(
      Response.json({
        games: [{ rules: "chess", pgn: pgn("08:00:00"), end_time: end / 1000, rated: true, ...record }],
      }),
    );
  vi.stubGlobal("fetch", http);
  return (await importGames("chess.com", name)).games;
}
afterEach(() => {
  vi.unstubAllGlobals();
});
test("RC2-6 one canonical game follows the imported public profile in reports and batch", async () => {
  const white = await archive("ana");
  const black = await archive("bea");
  expect(white[0].id).toBe(black[0].id);
  const games = mergeGames(white, black);
  expect(games).toHaveLength(1);
  const b = studyPool(rows(games), connection("bea")).real;
  expect(b).toHaveLength(1);
  expect(b[0].game.color).toBe("b");
  expect(aggregate(b).wins).toBe(1);
  expect(queueFor(games, connection("bea"))?.ids).toEqual([white[0].id]);
  const old = migrate({ ...profile, games, sync: connection("bea") });
  const again = mergeLibrary(old, games, connection("ana"));
  expect(again.games?.[0].color).toBe("w");
  expect(aggregate(studyPool(rows(again.games ?? []), connection("ana")).real).losses).toBe(1);
  expect(studyPool(rows(games), undefined).real).toHaveLength(1);
  expect(mergeGames(games, black)).toHaveLength(1);
});
test("RC2-6 two devices can combine both perspectives of an identical mainline", async () => {
  const a = { ...profile, sync: connection("ana"), games: await archive("ana") };
  const b = { ...profile, sync: connection("bea"), games: await archive("bea") };
  const merged = mergeProfiles(a, JSON.parse(JSON.stringify(b)), "server");
  expect(merged.games).toHaveLength(1);
  expect(merged.games[0].color).toBe("b");
  expect(queueFor(merged.games, a.sync)?.ids).toEqual([a.games[0].id]);
});
test("RC2-7 exclude overlapping, equal and unknown starts, retain later games", () => {
  expect(read("08:00:00").applied).toBe(0);
  expect(read("09:00:00").applied).toBe(0);
  expect(read("").applied).toBe(0);
  expect(read("09:00:01").applied).toBe(1);
});

test("RC2-6 persisted links are provider-specific and never guessed from the opponent's name", async () => {
  const white = await archive("ana");
  expect(queueFor(white, connection("bea"))).toBeUndefined();
  const local = parseOne(pgn("08:00:00"), "b");
  const lichess = { ...local, provider: "lichess" as const, url: "https://lichess.org/abcdefgh" };
  const lib = mergeGames([local], [...white, lichess]);
  expect(lib).toHaveLength(1);
  expect(lib[0].provider).toBe("lichess");
  expect(lib[0].perspectives).toHaveLength(2);
  const restored = migrate(JSON.parse(JSON.stringify({ ...profile, games: lib })));
  const selected = mergeLibrary(restored, lib, connection("ana")).games?.[0];
  expect(selected).toMatchObject({ provider: "chess.com", color: "w" });
  expect(selected?.url).toBeUndefined();
  expect(queueFor(lib)?.ids).toEqual([local.id]);
  expect(queueFor(lib, connection("bea"))).toBeUndefined();
  expect(queueFor(lib, { ...connection("bea"), provider: "lichess" })?.ids).toEqual([local.id]);
  const repeated = mergeGames(lib, [lichess]);
  expect(repeated).toEqual(lib);
  expect(() =>
    migrate({ ...profile, games: [{ ...lib[0], perspectives: [...(lib[0].perspectives ?? []), lichess] }] }),
  ).toThrow();
});
test("RC2-7 reliable time provenance and conservative treatment of old, missing and inconsistent records", () => {
  const g = parseOne(pgn("09:30:00"), "w");
  expect(g).toMatchObject({
    startedAt: at + 1800000,
    completedAt: end,
    startSource: "pgn-utc",
    finishSource: "pgn-utc",
    confidence: "declared",
  });
  expect(read("").uncertain.start).toBe(1);
  expect(read("10:00:01").uncertain.conflict).toBe(1);
  expect(read("09:00:00").uncertain.overlap).toBe(1);
  const legacy = {
    ...g,
    startedAt: undefined,
    startSource: undefined,
    confidence: undefined,
    importedAt: end + 10000,
  };
  expect(transfer(history, rows([legacy]), {}, end + 20000).uncertain.start).toBe(1);
  expect(transfer(history, rows([legacy]), {}, end + 20000).applied).toBe(0);
  expect(read("10:00:01").encounters).toEqual([]);
  expect(read("09:30:00").encounters).toHaveLength(1);
});
test("RC2-7 absolute UTC offsets distinguish DST folds, malformed clocks are never inferred", () => {
  const dated = (zone: string) =>
    parseOne(
      pgn("01:30:00")
        .replaceAll("2026.03.08", "2026.11.01")
        .replace('"UTC"', '"' + zone + '"'),
      "w",
    );
  expect(dated("-04:00").startedAt).toBe(Date.UTC(2026, 10, 1, 5, 30));
  expect(dated("-0500").startedAt).toBe(Date.UTC(2026, 10, 1, 6, 30));
  expect(dated("America/New_York").startedAt).toBeUndefined();
  expect(dated("+14:01").startedAt).toBeUndefined();
  expect(read("24:00:00").applied).toBe(0);
  const invalid = parseOne(pgn("09:10:00").replaceAll("03.08", "02.29"), "w");
  expect(invalid.startedAt).toBeUndefined();
  expect(invalid.completedAt).toBeUndefined();
  const multi = parseOne(
    pgn("09:10:00").replace(
      '[Date "2026.03.08"]',
      '[UTCDate "2026.02.01"]\n[UTCTime "08:15:00"]\n[TimeControl "1/86400"]',
    ),
    "w",
  );
  expect(transfer(history, rows([multi]), {}, end + 1000).uncertain.overlap).toBe(1);
});
test("RC2-7 a later exercise cannot count an overlapping game, an earlier exercise still can", () => {
  const game = parseOne(pgn("08:00:00"), "w");
  if (!history[0].decision) throw Error("missing decision");
  const earlier = {
    ...history[0],
    at: at - 7200000,
    decision: { ...history[0].decision, completed: at - 7200000 },
  };
  const sample = transfer([...history, earlier], rows([game]), {}, end + 1000);
  expect(sample.encounters[0].decision.completed).toBe(at - 7200000);
  expect(sample.applied).toBe(1);
});
test("RC2-7 separate public API timestamps from import and move clocks", async () => {
  const game = (await archive("bea"))[0];
  expect(game.importedAt).toBeGreaterThan(0);
  expect(game).toMatchObject({ finishSource: "chess-end", completedAt: end, startedAt: at - 3600000 });
  const record = {
    pgn: '[White "Ana"]\n[Black "Bea"]\n\n1.e4 e5 1-0',
    id: "abc12345",
    rated: false,
    status: "resign",
    variant: "standard",
    createdAt: at - 3600,
    lastMoveAt: end,
  };
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(new Response(JSON.stringify(record))));
  const [lichess] = (await importGames("lichess", "ana")).games;
  expect(lichess).toMatchObject({
    startSource: "lichess-created",
    startedAt: at - 3600,
    lastMoveAt: end,
    confidence: "provider",
  });
  expect(lichess.completedAt).toBeUndefined();
  expect(transfer(history, rows([lichess]), {}, end + 1000).unknown).toBe(1);
});

test("RC2-7 explicit contradictory timestamps cannot prove successful transfer", async () => {
  const conflict = pgn("08:00:00").replace(
    "[StartTime",
    '[UTCDate "2026.03.08"]\n[UTCTime "09:59:00"]\n[StartTime',
  );
  const shared = parseOne(conflict, "w");
  const [remote] = await archive("ana", { pgn: conflict });
  const [apiConflict] = await archive("ana", { start_time: (at + 1000) / 1000 });
  for (const game of [shared, remote, apiConflict]) {
    const sample = transfer(history, rows([game]), {}, end + 1000);
    expect(sample.uncertain.conflict).toBe(1);
    expect(sample.applied).toBe(0);
  }
  const [trusted] = await archive("ana", { pgn: pgn(""), start_time: (at + 1000) / 1000 });
  expect(trusted.confidence).toBe("provider");
  expect(transfer(history, rows([trusted]), {}, end + 1000).applied).toBe(1);
});

test("RC2-6 both players retain independent cards from one cached synthetic analysis", async () => {
  const sample = { pgn: '[White "Ana"]\n[Black "Bea"]\n\n1.f3 f6 0-1' };
  const [white] = await archive("ana", sample);
  const [black] = await archive("bea", sample);
  const board = new Chess();
  const positions = [
    { depth: 7, cp: 0, lines: [{ cp: 0, uci: "e2e4", san: "e4", pv: ["e4"] }] },
    { depth: 7, cp: -240, lines: [{ cp: -240, uci: "e7e5", san: "e5", pv: ["e5"] }] },
    { depth: 7, cp: 10, lines: [] },
  ];
  const a: Analysis = {
    engine: ENGINE_VERSION,
    settings: PRESETS.quick,
    positions,
    moves: white.moves.map((san, i) => assess(board.move(san), i + 1, positions[i], positions[i + 1], false)),
    accuracy: { w: 10, b: 10 },
  };
  const before = { ...profile, games: [white], sync: connection("ana") };
  const first = migrate({ ...before, ...applyReview(before, white, a, at) });
  const turn = { ...first, ...mergeLibrary(first, mergeGames(first.games, [black]), connection("bea")) };
  const second = migrate(JSON.parse(JSON.stringify(turn)));
  const again = { ...second, ...mergeLibrary(second, second.games, connection("ana")) };
  expect(Object.keys(second.analyses)).toHaveLength(1);
  expect(Object.keys(second.study.memory)).toHaveLength(2);
  expect(Object.values(activeMemory(second)).map((m) => m.exercise.solutions)).toEqual([["e5"]]);
  expect(activeMemory(again)).toEqual(activeMemory(first));
  expect(second.study.history).toHaveLength(0);
});
