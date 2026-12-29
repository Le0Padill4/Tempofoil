import { Chess, type Color, type Square } from "chess.js";
import type { Score } from "../analysis";
import { type Analysis, analyze, file, kindAt, material, rank, step, location } from "../understanding/facts";
import { type DecisionInput, decisionLines, type VerifiedTrace } from "./review-lines";
import { strategic } from "../understanding/strategy";
import { tactical } from "../understanding/tactics";

/** Geometry is a prompt for calculation. Only the replayed continuation may
 * establish a legal capture or a net material change. */
export function pressureOnTurn(a: Analysis) {
  const { before, c, enemy } = a;
  const value = (type: keyof typeof material) => (type === "k" ? 100 : material[type]);
  return before[c].units
    .flatMap(({ square, type }) => {
      const defenders = before[c].rays[square];
      return before[enemy].rays[square].map((from) => ({
        from,
        to: square,
        type,
        attacker: kindAt(before.board, from),
        defenders,
      }));
    })
    .sort(
      (l, r) =>
        value(r.type) - value(l.type) ||
        l.defenders.length - r.defenders.length ||
        value(l.attacker) - value(r.attacker),
    );
}

/** Narrower than "a defender would win": it must actually be a legal recapture.
 * Pinning, check, promotion and en passant are resolved by the rules library. */
function exchanges(a: Analysis) {
  const { after, m } = a;
  const replies = after.legal.filter((s) => s.includes("x") || s.includes("="));
  const board = new Chess(m.after);
  return replies.map((san) => {
    const move = board.move(san, { strict: true });
    const target = move.isEnPassant() ? step(move.to, 0, move.color === "w" ? -1 : 1) : move.to;
    const defenders = target ? after[m.color].rays[target] : [];
    const recaptureSan =
      move.captured && !board.isGameOver()
        ? board.moves().find((r) => r.includes("x") && location(r) === move.to)
        : undefined;
    const recapture = recaptureSan ? board.move(recaptureSan, { strict: true }) : undefined;
    if (recapture) board.undo();
    board.undo();
    return { move, target, defenders, recapture };
  });
}

function kingDistance(u: Square, v: Square) {
  return Math.max(Math.abs(file(u) - file(v)), Math.abs(rank(u) - rank(v)));
}

function opposition(a: Analysis) {
  const { after, m, enemy, c } = a;
  const king = after[enemy].king;
  if (
    m.piece !== "k" ||
    after.inCheck ||
    !after.legal.length ||
    [...after.w.units, ...after.b.units].some((p) => !["p", "k"].includes(p.type))
  )
    return;
  if (kingDistance(m.to, king) !== 2 || (file(m.to) !== file(king) && rank(m.to) !== rank(king))) return;
  const middle = step(m.to, Math.sign(file(king) - file(m.to)), Math.sign(rank(king) - rank(m.to)));
  if (middle && !after.board.get(middle) && after[c].rays[middle].includes(m.to)) return { king, middle };
}

function checkingSequence(branch: VerifiedTrace, c: Color) {
  if (branch.end !== "repetition") return;
  for (const side of [c, c === "w" ? "b" : "w"] as const) {
    const checks = branch.steps.filter((m) => m.color === side);
    if (checks.length >= 2 && checks.every((m) => m.san.endsWith("+"))) return side;
  }
}

/** New evidence for the review. Keep this separate from packaged opening notes:
 * those explain a theoretical path, this one describes the supplied engine PV. */
export function branchEvidence(branch: VerifiedTrace, score?: Score) {
  const { steps, moves, end } = branch;
  const a = analyze({ fen: steps[0].before, san: steps[0].san, continuation: moves.slice(1), elo: 2000 });
  const { f, c, enemy, after, m } = a;
  const terminal = moves.length === 1 && !!end;
  const tactics = tactical(a);
  const strategy = terminal ? [] : strategic(a);
  const opposingKing = after[enemy].king;
  const checkers = f.checkers.map((from) => ({ from, to: opposingKing, guards: after[c].rays[from] }));
  const trapped =
    !terminal && !f.check && !f.pinnedBy.length
      ? f.attacked.find(
          (s) => !["k", "p"].includes(kindAt(after.board, s)) && !after.board.moves({ square: s }).length,
        )
      : undefined;
  const attackedBy = pressureOnTurn(a);
  const losingContact = attackedBy.find((x) => x.to === m.from);
  const loose = attackedBy.find((x) => x.type !== "k" && !x.defenders.length);
  const discoveries = f.opened.filter((ray) => ray.to !== opposingKing);
  const absolute = f.rays.find((ray) => ray.kind === "pin" && ray.far === opposingKing);
  const relative = f.rays.find((ray) => ray.kind === "pin" && ray.far !== opposingKing);
  const checks = !terminal && f.check && !after.legal.some((s) => s.startsWith("K"));
  const mateScore =
    score?.mate && Math.sign(score.cp) === (c === "w" ? 1 : -1) ? Math.abs(score.mate) : undefined;
  const follow = steps.slice(1);
  const tacticalExchange = m.captured && follow[0]?.captured && follow[0].to === m.to;
  const opposing = terminal ? undefined : opposition(a);
  const endgame =
    !terminal &&
    m.piece === "k" &&
    after.w.value + after.b.value <= 15 &&
    !m.isKingsideCastle() &&
    !m.isQueensideCastle();
  const nearest = endgame
    ? [...after[c].shape.pawns, ...after[enemy].shape.pawns]
        .filter((s) => kingDistance(s, m.to) < kingDistance(s, m.from))
        .sort((l, r) => kingDistance(l, m.to) - kingDistance(r, m.to))[0]
    : undefined;
  const defense = f.defended.find((s) => after[enemy].rays[s].length && !f.was.includes(s));
  const counter = losingContact && m.piece !== "k" && f.check && !f.mate;
  const matingNet = checks && mateScore && end === "mate";
  const perpetual = checkingSequence(branch, c);
  const replies = terminal ? [] : exchanges(a);
  const promotion = replies.find((v) => v.move.promotion);
  const hanging = replies.find(
    (v) => v.move.captured && v.move.captured !== "p" && !v.defenders.length && !v.recapture,
  );
  const capture = replies.find((v) => v.move.captured && v.move.san === moves[1]);
  const sacrifice = !!(
    m.piece !== "k" &&
    follow[0]?.captured &&
    follow[0].to === m.to &&
    material[follow[0].captured] >
      (m.captured ? material[m.captured] : 0) + (m.promotion ? material[m.promotion] - 1 : 0) &&
    mateScore &&
    end === "mate" &&
    steps.at(-1)?.color === c
  );
  const concepts = [
    ...tactics.map((t) => t.id),
    ...strategy.map((s) => s.id),
    ...(absolute ? ["absolute-pin"] : []),
    ...(relative ? ["relative-pin"] : []),
    ...(defense ? ["defense"] : []),
    ...(loose ? ["loose"] : []),
    ...(trapped ? ["trapped-risk"] : []),
    ...(opposing ? ["opposition"] : []),
    ...(nearest ? ["active-king"] : []),
    ...(counter ? ["countercheck"] : []),
    ...(perpetual ? ["checking-repetition"] : []),
    ...(promotion ? ["promotion-threat"] : []),
    ...(matingNet ? ["mating-net"] : []),
    ...(mateScore ? ["engine-mate"] : []),
    ...(tacticalExchange ? ["simplification"] : []),
    ...(sacrifice ? ["mating-sacrifice"] : []),
  ];
  return {
    branch,
    facts: f,
    tactics,
    strategy,
    concepts: [...new Set(concepts)],
    checkers,
    opposingKing,
    attackedBy,
    losingContact,
    loose,
    absolute,
    relative,
    discoveries,
    defense,
    opposing,
    nearest,
    trapped,
    counter,
    promotion,
    hanging,
    capture,
    perpetual,
    mateScore,
    sacrifice,
    tacticalExchange,
    matingNet,
  };
}
export type BranchEvidence = ReturnType<typeof branchEvidence>;

export function coachEvidence(input: DecisionInput) {
  const lines = decisionLines(input);
  if (!lines) return;
  const played = branchEvidence(lines.played, lines.playedScore);
  const best =
    lines.best &&
    (lines.best.moves.join(" ") === lines.played.moves.join(" ")
      ? played
      : branchEvidence(lines.best, lines.source));
  const trial = lines.trial && branchEvidence(lines.trial, lines.trialScore);
  return { lines, played, best, trial };
}
export type CoachEvidence = NonNullable<ReturnType<typeof coachEvidence>>;
