import { Chess, SQUARES, type Color, type Move, type PieceSymbol, type Square } from "chess.js";

export type Inquiry = {
  fen: string;
  san: string;
  history?: readonly string[];
  /** Canonical SAN following the move, never a PV from the parent position. */
  continuation?: readonly string[];
  /** Original ECO name. It identifies a study plan, not a board fact. */
  opening?: string;
  elo?: number;
};

export const material: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export const center: Square[] = ["d4", "e4", "d5", "e5"];
export const file = (s: Square) => s.charCodeAt(0) - 97;
export const rank = (s: Square) => Number(s[1]);
export const parity = (s: Square) => (file(s) + rank(s)) % 2;
export const other = (c: Color): Color => (c === "w" ? "b" : "w");
export const advance = (s: Square, c: Color) => (c === "w" ? rank(s) : 9 - rank(s));
export function kindAt(b: Chess, s: Square) {
  const pc = b.get(s);
  if (!pc) throw Error("Expected a piece on " + s);
  return pc.type;
}
export function step(s: Square, dx: number, dy: number): Square | undefined {
  const x = file(s) + dx,
    y = rank(s) + dy;
  if (x >= 0 && x <= 7 && y >= 1 && y <= 8) return (String.fromCharCode(97 + x) + y) as Square;
}
export function behind(b: Chess, origin: Square, first: Square) {
  const dx = Math.sign(file(first) - file(origin)),
    dy = Math.sign(rank(first) - rank(origin));
  if (dx === 0 && dy === 0) return;
  let at = step(first, dx, dy);
  while (at && !b.get(at)) at = step(at, dx, dy);
  return at;
}
export type Shape = ReturnType<typeof structure>;
function structure(b: Chess, c: Color) {
  const pawns = b.findPiece({ color: c, type: "p" }),
    against = b.findPiece({ color: other(c), type: "p" });
  const isolated: Square[] = [],
    doubled: Square[] = [],
    passed: Square[] = [],
    linked: Square[] = [],
    backwardRisk: Square[] = [];
  const adjacent = (s: Square, t: Square) => Math.abs(file(s) - file(t)) === 1;
  const ahead = (s: Square, t: Square) => advance(t, c) > advance(s, c);
  for (const s of pawns) {
    const neighbors = pawns.filter((t) => adjacent(s, t));
    if (!neighbors.length) isolated.push(s);
    if (pawns.some((t) => t !== s && file(s) === file(t))) doubled.push(s);
    if (!against.some((t) => Math.abs(file(s) - file(t)) <= 1 && ahead(s, t))) passed.push(s);
    if (neighbors.some((t) => advance(t, c) === advance(s, c) - 1)) linked.push(s);
    const next = step(s, 0, c === "w" ? 1 : -1);
    if (
      next &&
      neighbors.length &&
      neighbors.every((t) => ahead(s, t)) &&
      !b.get(next) &&
      b.attackers(next, other(c)).some((t) => b.get(t)?.type === "p")
    )
      backwardRisk.push(s);
  }
  const wing = (sq: Square[], queen: boolean) => sq.filter((s) => (queen ? file(s) < 3 : file(s) > 4)).length;
  const king = b.findPiece({ type: "k", color: c })[0];
  return {
    pawns,
    isolated,
    doubled,
    passed,
    linked,
    backwardRisk,
    king,
    connected: passed.filter((s) => passed.some((t) => adjacent(s, t) && Math.abs(rank(s) - rank(t)) <= 1)),
    shelter: pawns.filter(
      (s) => Math.abs(file(s) - file(king)) <= 1 && advance(s, c) === advance(king, c) + 1,
    ),
    majority: [wing(pawns, true) - wing(against, true), wing(pawns, false) - wing(against, false)],
  };
}

// attack maps include pinned pieces by rule. A capture, escape, recapture
// or reply is described as playable only if chess.js lists the move.
function view(board: Chess) {
  const legal = board.moves();
  const pieces = board
    .board()
    .flat()
    .filter((p) => p !== null);
  function side(c: Color) {
    const ours = pieces.filter((p) => p.color === c);
    const shape = structure(board, c);
    const rays = Object.fromEntries(SQUARES.map((s) => [s, board.attackers(s, c)])) as Record<
      Square,
      Square[]
    >;
    const controlled = SQUARES.filter((s) => rays[s].length);
    return {
      shape,
      rays,
      controlled,
      units: ours,
      king: shape.king,
      value: ours.reduce((n, p) => n + material[p.type], 0),
      center: center.filter((s) => rays[s].length),
      defended: ours.filter((p) => rays[p.square].length).map((p) => p.square),
      bishops: ours.filter((p) => p.type === "b").map((p) => p.square),
      developed: ours.filter((p) => "bn".includes(p.type) && advance(p.square, c) > 1).map((p) => p.square),
    };
  }
  const w = side("w"),
    b = side("b");
  return { board, w, b, legal, inCheck: board.inCheck(), captures: legal.filter((s) => s.includes("x")) };
}

type View = ReturnType<typeof view>;
const recent = new Map<string, View>();
function snapshot(fen: string) {
  const stored = recent.get(fen);
  if (stored) return stored;
  const next = view(new Chess(fen));
  if (recent.size >= 32) recent.delete(recent.keys().next().value as string);
  recent.set(fen, next);
  return next;
}
export const changed = (a: Square[], b: Square[]) => b.filter((s) => !a.includes(s));
export function location(san: string) {
  return san.match(/[a-h][1-8](?=(?:=[QRBN])?[+#]?$)/)?.[0] as Square | undefined;
}
function detail(p: View, c: Color) {
  const own = p[c],
    foe = p[other(c)];
  return {
    value: own.value,
    advantage: own.value - foe.value,
    center: own.center,
    developed: own.developed,
    covered: own.controlled,
    defended: own.defended,
    king: own.king,
    shelter: own.shape.shelter,
    shape: own.shape,
    enemyNearKing: foe.controlled.filter(
      (s) => Math.max(Math.abs(file(s) - file(own.king)), Math.abs(rank(s) - rank(own.king))) === 1,
    ),
    enemyKing: foe.king,
    enemyPawns: foe.shape.pawns,
    attacks: foe.units.filter((p) => own.rays[p.square].length).map((p) => p.square),
    bishopPair: own.bishops.some((s) => own.bishops.some((t) => parity(t) !== parity(s))),
    mobility: p.legal.length,
    turn: p.board.turn(),
    captures: p.captures,
  };
}

export function play(board: Chess, san: string): Move {
  if (!san || san === "--") throw Error("An explanation requires a legal board move");
  const m = board.move(san, { strict: true });
  if (m.san !== san) throw Error("Non-canonical SAN " + san + " expected " + m.san);
  return m;
}

export function analyze(input: Inquiry) {
  const start = new Chess(input.fen);
  const m = play(start, input.san),
    c = m.color,
    enemy = other(c);
  const before = snapshot(m.before),
    after = snapshot(m.after);
  const a = before[c],
    b = after[c],
    foe = after[enemy];
  const here = (v: View, sq: Square) => v[c].controlled.filter((t) => v[c].rays[t].includes(sq));
  const was = here(before, m.from),
    now = here(after, m.to);
  const attacked = now
    .filter((s) => after.board.get(s)?.color === enemy)
    .sort((s, t) => material[kindAt(after.board, t)] - material[kindAt(after.board, s)]);
  const defended = now.filter((s) => after.board.get(s)?.color === c);
  const recaptures = after.captures.filter(
    (san) => location(san) === m.to || (m.isBigPawn() && location(san) === step(m.to, 0, c === "w" ? -1 : 1)),
  );
  const opened = foe.units.flatMap(({ square }) =>
    b.rays[square]
      .filter(
        (s) =>
          s !== m.to &&
          before.board.get(s)?.color === c &&
          !a.rays[square].includes(s) &&
          "brq".includes(kindAt(after.board, s)),
      )
      .map((s) => ({ from: s, to: square })),
  );
  const rays = attacked.flatMap((target) => {
    if (!"rbq".includes(m.promotion ?? m.piece)) return [];
    const back = behind(after.board, m.to, target);
    if (!back || after.board.get(back)?.color !== enemy) return [];
    const score = (s: Square) => (kindAt(after.board, s) === "k" ? 100 : material[kindAt(after.board, s)]);
    if (score(target) === score(back) || Math.max(score(target), score(back)) < 5) return [];
    return [{ near: target, far: back, kind: score(target) < score(back) ? "pin" : "skewer" }];
  });
  const pinnedBy = foe.rays[m.to].filter(
    (s) => "brq".includes(kindAt(after.board, s)) && behind(after.board, s, m.to) === b.king,
  );
  const path: Move[] = [];
  const following = input.continuation ?? [];
  const horizon =
    input.elo !== undefined && input.elo < 1000 ? 2 : input.elo !== undefined && input.elo >= 1600 ? 6 : 4;
  for (const san of following.slice(0, Math.max(horizon, 2))) path.push(play(start, san));
  const actualEp = m.isEnPassant() ? step(m.to, 0, c === "w" ? -1 : 1) : undefined;
  const stepFacts = {
    fen: m.before,
    after: m.after,
    from: m.from,
    to: m.to,
    san: m.san,
    piece: m.piece,
    color: c,
    captured: m.captured,
    capturedAt: m.captured ? (actualEp ?? m.to) : undefined,
    promotion: m.promotion,
    before: detail(before, c),
    result: detail(after, c),
    attacked,
    defended,
    was,
    now,
    gained: changed(was, now),
    abandoned: changed(now, was),
    covered: changed(a.controlled, b.controlled),
    exposed: changed(b.controlled, a.controlled),
    recaptures,
    pinnedBy,
    opened,
    rays,
    checkers: b.rays[foe.king],
    inCheck: before.inCheck,
    check: after.inCheck,
    mate: after.inCheck && !after.legal.length,
    stalemate: !after.inCheck && !after.legal.length,
    drawnMaterial: after.board.isInsufficientMaterial(),
    drawnClock: after.board.isDrawByFiftyMoves() && after.legal.length > 0,
    forced: before.legal.length === 1,
    matingAlternatives: before.legal.filter((s) => s.endsWith("#") && s !== m.san),
    matingReplies: after.legal.filter((s) => s.endsWith("#")),
    line: path.map((p) => p.san),
  };
  return { m, before, after, c, enemy, path, f: stepFacts };
}
export type Analysis = ReturnType<typeof analyze>;
export type Evidence = Analysis["f"];
