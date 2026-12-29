import type { Analysis, Evaluation } from "../../domain/analysis.ts";
import type { Game } from "../../domain/game.ts";
import type { EngineEvidence } from "../../domain/pedagogy/contracts.ts";
import type { GameRecord } from "../../domain/pedagogy/mistakes.ts";

/** Stored Stockfish search of one position. Both models use White's perspective. */
export function toEngineEvidence(fen: string, e: Evaluation | undefined): EngineEvidence | undefined {
  if (!e?.lines.length) return;
  return {
    fen,
    depth: e.depth,
    lines: e.lines.map(({ san, pv, cp, mate, wdl }) => ({ san, pv, cp, mate, wdl })),
  };
}
/** Imported game and its analysis, if any. `Assessment.ply` starts at one and this engine's at zero. */
export function toGameRecord(game: Game, analysis?: Analysis): GameRecord {
  return {
    id: game.id,
    color: game.color,
    fen: game.fen,
    moves: game.moves,
    evidence: analysis?.moves.map((m, i) => ({
      ply: m.ply - 1,
      best: m.best,
      bestPV: analysis.positions[i]?.lines[0]?.pv,
      playedPV: m.playedPV,
      expectedLoss: m.expectedLoss,
      depth: m.depth,
      cp: analysis.positions[i]?.cp,
      playedCp: m.played?.cp,
    })),
  };
}
