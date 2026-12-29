import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { branchEvidence } from "../src/domain/review/review-evidence";
import { decisionLines } from "../src/domain/review/review-lines";
import { assess } from "../src/domain/analysis";

// Legal, deliberately minimal diagrams isolate one relationship at a time.
// Synthetic scores are used only to exercise the evidence gate on a mating PV.
function observe(fen: string, path: string) {
  const b = new Chess(fen.includes(" ") ? fen : `${fen} w - - 0 1`);
  expect(b.isAttacked(b.findPiece({ type: "k", color: "b" })[0], "w")).toBe(false);
  const steps = path.split(" ").map((san) => b.move(san));
  const first = steps[0];
  const pv = steps.map((m) => m.san);
  const sign = b.turn() === "w" ? -1 : 1;
  const score = b.isCheckmate() ? { cp: 10000 * sign, mate: sign * Math.ceil(steps.length / 2) } : { cp: 0 };
  const root = { depth: 18, ...score, lines: [{ ...score, san: first.san, uci: first.lan, pv }] };
  const move = assess(first, 1, root, root, false, { playedPV: pv });
  const branch = decisionLines({ move, root })?.best;
  if (!branch) throw Error(`Rejected fixture ${path}`);
  return branchEvidence(branch, score);
}

const table = [
  ["fork", "1r3k2/8/8/2N5/8/8/8/4K3", "Nd7+", "Ne6"],
  ["absolute-pin", "4k3/8/4n3/8/8/8/8/R5K1", "Re1", "Rd1"],
  ["relative-pin", "4q2k/8/4n3/8/8/8/8/R5K1", "Re1", "Rd1"],
  ["skewer", "4q3/8/4k3/8/8/8/8/R5K1", "Re1+", "Rc1"],
  ["discovery", "4q1k1/8/8/8/8/8/4B3/4R2K", "Bd3", "Rg1+"],
  ["discovered-check", "4k3/8/8/8/8/4N3/8/4R1K1", "Ng4+", "Kh1"],
  ["double-check", "4k3/8/8/8/8/8/4B3/4R1K1", "Bb5+", "Bd3+"],
  ["hanging", "6k1/8/5n2/8/8/8/8/3Q2K1", "Qh5", "Qd3"],
  ["overload", "4k3/3n1n2/8/8/8/8/8/3R1R1K", "Rxd7 Kxd7 Rxf7+", "Rxd7 Kxd7 Rd1+"],
  ["deflection", "3rk3/3n1n2/8/8/8/8/8/3R1R1K", "Rxd7 Kxd7 Rxf7+", "Rxd7 Rxd7"],
  ["decoy", "3r2k1/8/8/Q2p4/8/8/8/3R2K1", "Qxd5+ Rxd5 Rxd5", "Qxd5+ Rxd5"],
  ["interference", "4r2k/8/5p2/3Bn3/8/8/8/4R1K1", "Be6+", "Bc4+"],
  ["remove-defender", "4b1k1/3n4/8/8/8/8/8/3RR1K1", "Rxe8+ Kh7 Rxd7+", "Rxe8+ Kh7 Re7+"],
  ["trapped-risk", "n5k1/2p5/1p6/8/8/8/8/3R2K1", "Ra1", "Rb1"],
  ["zwischenzug", "3r3k/8/8/3p4/4b3/8/6P1/3Q3K", "Qxd5 Bxg2+ Kxg2", "Qxd5 Rxd5"],
  ["back-rank", "6k1/5ppp/8/8/8/8/8/R6K", "Ra8#", "Ra7"],
  ["mating-net", "7k/5rpp/8/8/8/8/8/R3R1K1", "Ra8+ Rf8 Rxf8#", "Ra8+ Rf8"],
  ["mating-sacrifice", "5r1k/6pp/4Q2N/8/8/8/8/7K", "Qg8+ Rxg8 Nf7#", "Qg8+ Rxg8"],
  ["countercheck", "6k1/8/5n2/7Q/8/8/8/6K1", "Qg6+", "Qe2"],
  [
    "checking-repetition",
    "7k/8/8/8/8/8/8/R6K",
    "Ra8+ Kh7 Ra7+ Kh8 Ra8+ Kh7 Ra7+ Kh8 Ra8+",
    "Ra8+ Kh7 Ra7+ Kh8",
  ],
  ["opposition", "8/8/3k4/8/8/3K4/P7/8", "Kd4", "Ke4"],
  ["active-king", "8/8/3k4/8/2K5/8/P7/8", "Kb3", "Kd3"],
  ["stalemate", "8/k1P5/2K5/8/8/8/8/8", "c8=Q", "c8=R"],
  ["simplification", "3rk3/8/8/3p4/8/8/8/3Q2K1", "Qxd5 Rxd5", "Qxd5"],
  ["pawn-break", "4k3/8/8/3p4/8/8/4P3/4K3", "e4", "e3"],
  ["open-file", "4k3/8/8/8/8/8/P7/1R4K1", "Rd1", "Ra1"],
  ["semi-open", "4k3/3p4/8/8/8/8/8/1R4K1", "Rd1", "Rc1"],
  ["outpost", "4k3/8/8/8/2P5/2N5/8/4K3", "Nd5", "Ne4"],
  ["diagonal", "4k3/8/8/8/8/8/1P6/2B1K3", "Bf4", "b3"],
  ["promotion", "4k3/P7/8/8/8/8/8/4K3", "a8=R+", "Kd1"],
  ["castling", "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", "O-O", "Kf1"],
  ["development", "4k3/8/8/8/8/8/P7/4K1N1", "Nf3", "a3"],
  ["doubled", "4k3/8/8/3p4/4P3/8/3P4/4K3", "exd5", "e5"],
  ["bishop-pair", "2b1kb2/8/8/8/8/8/8/2R1K3", "Rxc8+", "Rc4"],
];
test.each(table)("%s needs the identified relationship", (id, fen, positive, negative) => {
  expect(observe(fen, positive).concepts).toContain(id);
  expect(observe(fen, negative).concepts).not.toContain(id);
});
test("a legal promotion threat disappears if the pawn falls", () => {
  const fen = "6k1/8/8/8/8/R7/p7/6K1";
  expect(observe(fen, "Kh2").concepts).toContain("promotion-threat");
  expect(observe(fen, "Rxa2").concepts).not.toContain("promotion-threat");
});
test("a queen on h5 can be defended or loose, and no gain follows from geometry alone", () => {
  const fen = "6k1/8/5n2/7Q/8/8/8/6K1";
  expect(observe(fen, "Qe2").loose?.to).toBe("h5");
  expect(observe("6k1/8/5n2/7Q/8/8/8/6KR", "Qe2").loose).toBeUndefined();
});
