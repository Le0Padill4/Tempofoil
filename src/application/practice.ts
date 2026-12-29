import { acceptedMove, immediateVerdict, type Finding, type Verdict } from "../domain/exercise-verdict";
import { Chess, type Move, type Square } from "chess.js";
import { courses, copy, type Exercise } from "../domain/courses";
import type { Settings, Evaluation } from "../domain/analysis";
import type { Attempt, Mode } from "./profile";

export function freshAttempt(wins = 0): Attempt {
  return { answer: "", hint: 0, tries: 0, wins, flip: false, remaining: 30 };
}

// The first legal move is graded once. Subsequent attempts only update the
// displayed position, even after a reload or a trip to another route.
export function submitMove(
  q: Exercise,
  mode: Mode,
  prior: Attempt,
  san: string,
  verdict: Finding = immediateVerdict(q, san),
) {
  const correct = acceptedMove(verdict);
  const assisted =
    !!prior.assisted || !!prior.hint || mode === "guided" || (mode === "timed" && prior.remaining === 0);
  const evaluated = verdict !== "unknown" && verdict !== "illegal";
  const record = evaluated && !prior.tries && !prior.answer;
  return {
    correct,
    assisted,
    record,
    attempt: !evaluated
      ? prior
      : {
          ...prior,
          verdict,
          assisted,
          answer: san,
          tries: prior.tries + (correct ? 0 : 1),
          wins: prior.wins + (correct && record && !assisted ? 1 : 0),
        },
  };
}

const pieceNames = {
  p: copy("pawn", "el peón"),
  n: copy("knight", "el caballo"),
  b: copy("bishop", "el alfil"),
  r: copy("rook", "la torre"),
  q: copy("queen", "la dama"),
  k: copy("king", "el rey"),
};

// A course synopsis describes a whole variation. For a single ply, explain
// only effects verified on the resulting board, including transposed games.
function openingIdea(move: Move) {
  const board = new Chess(move.after);
  const { color, to, from } = move;
  const own = (sq: Square, type: Move["piece"]) =>
    board.get(sq)?.color === color && board.get(sq)?.type === type;
  const controls = (sq: Square) => board.attackers(sq, color).includes(to);
  const home = color === "w" ? 1 : 8;
  if (move.isKingsideCastle() || move.isQueensideCastle()) {
    const rook = (move.isKingsideCastle() ? "f" : "d") + home;
    return copy(
      `Castling moves your king off the central files and your rook to ${rook}.`,
      `El rey sale del centro y la torre pasa a ${rook}.`,
    );
  }
  if (move.piece === "p" && from === "e2" && to === "e4" && own("f1", "b") && controls("d5")) {
    return copy(
      "The pawn controls d5 and frees the bishop on f1.",
      "El peón controla d5 y abre paso al alfil de f1.",
    );
  }
  if (
    move.piece === "p" &&
    from === "d2" &&
    to === "d3" &&
    own("c1", "b") &&
    own("e4", "p") &&
    controls("e4")
  ) {
    return copy(
      "The pawn protects e4 and frees the bishop on c1.",
      "El peón protege e4 y abre paso al alfil de c1.",
    );
  }
  const center = color === "w" ? "d4" : "d5";
  if (
    move.piece === "p" &&
    from[0] === "c" &&
    controls(center) &&
    !board.get(center) &&
    (own(color === "w" ? "d2" : "d7", "p") || own(color === "w" ? "d3" : "d6", "p"))
  ) {
    return copy(
      `The c-pawn supports a later push to ${center}.`,
      `El peón de c apoya un futuro avance a ${center}.`,
    );
  }
  const piece = pieceNames[move.promotion ?? move.piece];
  const subject = piece.es[0].toUpperCase() + piece.es.slice(1);
  const targets: Square[] = [color === "w" ? "f7" : "f2", "e4", "e5", "d4", "d5"];
  for (const sq of targets) {
    const target = board.get(sq);
    if (target?.type !== "p" || !controls(sq)) continue;
    return target.color === color
      ? copy(`Your ${piece.en} defends the pawn on ${sq}.`, `${subject} protege el peón de ${sq}.`)
      : copy(`Your ${piece.en} attacks the pawn on ${sq}.`, `${subject} ataca el peón de ${sq}.`);
  }
  if (move.captured && !move.promotion) {
    const captured = pieceNames[move.captured];
    return copy(
      `Your ${piece.en} captures the opposing ${captured.en}.`,
      `${subject} captura ${captured.es} rival.`,
    );
  }
  const square = targets.find(controls);
  return square
    ? copy(`Your ${piece.en} controls ${square}.`, `${subject} controla ${square}.`)
    : copy(`Which squares does your ${piece.en} cover now?`, `¿Qué casillas controla ahora ${piece.es}?`);
}

export function lessonFrame(
  q: Exercise,
  answer: string,
  reveal: boolean,
  explain = false,
  verdict?: Verdict,
) {
  const board = new Chess(q.fen);
  const side = board.turn();
  const success = !!answer && (acceptedMove(verdict) || acceptedMove(immediateVerdict(q, answer)));
  const solved = success ? board.move(answer) : undefined;
  const idea =
    success || explain || reveal
      ? q.kind === "opening" && !q.line?.startsWith("eco-")
        ? openingIdea(solved ?? new Chess(q.fen).move(q.solutions[0]))
        : q.hint
      : undefined;
  const moves =
    q.source || q.ply === undefined ? undefined : courses.find((l) => l.id === q.line)?.moves.slice(0, q.ply);
  if (success) moves?.push(answer);
  return {
    success,
    idea,
    side,
    fen: board.fen(),
    last: solved?.lan ?? q.last,
    moves,
    arrows: reveal && !success ? q.solutions.map((san) => new Chess(q.fen).move(san).lan) : [],
  };
}

export function sparFrame(fen: string, moves: string[]) {
  const board = new Chess(fen);
  const firstSide = board.turn();
  const firstMove = board.moveNumber();
  let last: string | undefined;
  for (const m of moves) last = board.move(m).lan;
  return {
    fen: board.fen(),
    firstSide,
    firstMove,
    turn: board.turn(),
    last,
    over: board.isGameOver(),
    mate: board.isCheckmate(),
  };
}

export const sparLevel = (elo: number) => (elo < 1000 ? 0 : elo < 1550 ? 1 : 2);
export interface SparEngine {
  position(fen: string, options: Settings, signal: AbortSignal): Promise<Pick<Evaluation, "lines">>;
}
export async function sparReply(engine: SparEngine, fen: string, level: number, signal: AbortSignal) {
  const response = await engine.position(
    fen,
    [
      { depth: 2, multiPV: 3, timeMs: 300 },
      { depth: 6, multiPV: 2, timeMs: 450 },
      { depth: 12, multiPV: 1, timeMs: 1000 },
    ][level],
    signal,
  );
  const move = response.lines[level === 0 ? Math.floor(Math.random() * response.lines.length) : 0];
  if (!move) throw Error("No engine reply");
  return move.san;
}
