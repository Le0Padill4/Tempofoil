import { Chess } from "chess.js";
import { equivalent, expectedLoss } from "../classification.ts";
import { positionKey } from "../eco.ts";
import { legalMove, replayLine } from "./board.ts";
import { type DifficultyLevel, type EngineEvidence, text, unique } from "./contracts.ts";
import { type EducationalExercise, type ExerciseKind, stableId } from "./exercise.ts";
import { movePoints } from "./explain.ts";
import { detectInGame, type Finding, type GameRecord, type MoveEvidence } from "./mistakes.ts";
import { lineMotifs, type MotifId } from "./motifs.ts";
import { localized } from "./words.ts";

/** Why no exercise was produced. The UI can show it instead of a doubtful puzzle. */
export type ExerciseRefusal =
  | "illegal-game"
  | "not-your-move"
  | "no-evidence"
  | "too-shallow"
  | "not-a-mistake"
  | "ambiguous"
  | "only-move";
export type PersonalResult =
  | { ok: true; exercise: EducationalExercise; findings: Finding[]; opponentReplies: string[] }
  | { ok: false; reason: ExerciseRefusal };
export const personalPolicy = { minDepth: 8, minLoss: 0.05, maxSolutions: 3, maxPlies: 7 } as const;

const motifConcept: Partial<Record<MotifId, string>> = {
  checkmate: "mating-patterns",
  "back-rank": "back-rank",
  "smothered-mate": "mating-patterns",
  "double-check": "discovered-attack",
  "hanging-piece": "piece-safety",
  promotion: "passed-pawns",
};
export const conceptOfMotif = (id: MotifId) => motifConcept[id] ?? id;

/** One step up for each extra thing to see: length, quiet first move, few tempting captures. */
export function estimateDifficulty(fen: string, line: readonly string[]): DifficultyLevel {
  const m = legalMove(fen, line[0]);
  if (!m) return 3;
  let n = m.san.endsWith("#") ? 1 : 2;
  n += Math.floor((line.length - 1) / 2);
  if (!m.captured && !/[+#]/.test(m.san)) n++;
  if (new Chess(fen).moves().filter((s) => /[x+]/.test(s)).length >= 6) n++;
  return Math.min(5, Math.max(1, n)) as DifficultyLevel;
}
/**
 * Keep the part of a line where every student move is supported: it stops
 * before a reply that the opponent can freely avoid, unless it captures or
 * answers a check, and always ends with a student move.
 */
export function trainableLine(fen: string, pv: readonly string[], max: number = personalPolicy.maxPlies) {
  const moves = replayLine(fen, pv);
  if (!moves?.length) return [];
  let end = 1;
  for (let i = 0; i + 2 < Math.min(moves.length, max); i += 2) {
    const [m, reply, follow] = moves.slice(i, i + 3);
    const answers = new Chess(m.after).moves().length;
    const forced =
      answers === 1 || (m.san.includes("+") && answers <= 3) || (!!m.captured && reply.to === m.to);
    const forcing = !!follow.captured || /[+#]/.test(follow.san);
    if (!forced || !forcing) break;
    end = i + 3;
  }
  return moves.slice(0, end).map((m) => m.san);
}

/** Build one exercise from a completed game. The game record is only read. */
export function personalExercise(game: GameRecord, ply: number, engine?: EngineEvidence): PersonalResult {
  const refuse = (reason: ExerciseRefusal): PersonalResult => ({ ok: false, reason });
  const moves = replayLine(game.fen, game.moves);
  const played = moves?.[ply];
  if (!moves || !played) return refuse("illegal-game");
  if (played.color !== game.color) return refuse("not-your-move");
  const board = new Chess(played.before);
  if (board.moves().length === 1) return refuse("only-move");
  const mates = board.moves().filter((s) => s.endsWith("#"));
  const info: MoveEvidence | undefined = game.evidence?.find((e) => e.ply === ply);
  let solutions: string[];
  let line: string[];
  let evidence: EducationalExercise["evidence"];
  if (mates.length) {
    if (played.san.endsWith("#")) return refuse("not-a-mistake");
    solutions = mates;
    line = [mates[0]];
    evidence = "exact";
  } else {
    if (engine?.fen !== played.before || !engine.lines.length) return refuse("no-evidence");
    if (engine.depth < personalPolicy.minDepth) return refuse("too-shallow");
    const best = engine.lines[0];
    const own = engine.lines.find((l) => l.san === played.san);
    const loss = own ? expectedLoss(best, own, played.color) : info?.expectedLoss;
    if (loss === undefined) return refuse("no-evidence");
    if (loss < personalPolicy.minLoss) return refuse("not-a-mistake");
    const good = engine.lines.filter((l) => l === best || equivalent(best, l, played.color));
    // When every examined line is equivalent the search has not shown where the solutions end.
    if (
      good.length > personalPolicy.maxSolutions ||
      (good.length === engine.lines.length && board.moves().length > good.length)
    )
      return refuse("ambiguous");
    solutions = good.map((l) => l.san);
    if (solutions.includes(played.san)) return refuse("not-a-mistake");
    line = solutions.length === 1 ? trainableLine(played.before, best.pv) : [best.san];
    if (!line.length) return refuse("no-evidence");
    evidence = "engine";
  }
  const findings = detectInGame(game).filter((f) => f.ply === ply);
  const motifs = lineMotifs(played.before, line);
  const first = legalMove(played.before, solutions[0]);
  if (!first) return refuse("no-evidence");
  const defensive =
    board.inCheck() ||
    findings.some((f) => f.pattern === "defensive-error" || f.pattern === "ignored-threat");
  const early = ply < 16 && !motifs.length;
  const kind: ExerciseKind = defensive
    ? "defense"
    : line.length > 1
      ? "sequence"
      : early
        ? "opening"
        : motifs.length || mates.length
          ? "correction"
          : "strategy";
  const objective = mates.length
    ? text("Your game: find the checkmate.", "Tu partida: encuentra el jaque mate.")
    : defensive
      ? text("Your game: find the defense that holds.", "Tu partida: encuentra la defensa que aguanta.")
      : motifs.length
        ? text("Your game: find the tactical resource.", "Tu partida: encuentra el recurso táctico.")
        : text(
            "Your game: find a stronger move than the one you played.",
            "Tu partida: encuentra una jugada mejor que la que hiciste.",
          );
  return {
    ok: true,
    findings,
    opponentReplies: line.filter((_, i) => i % 2 === 1),
    exercise: {
      id: stableId("game", positionKey(played.before), kind, ...solutions),
      version: 1,
      kind,
      fen: played.before,
      orientation: game.color,
      objective,
      conceptIds: unique([
        ...findings.map((f) => f.conceptId),
        ...motifs.map((m) => conceptOfMotif(m.id)),
        ...(early ? ["opening-move-order"] : []),
        ...(!motifs.length && !findings.length && !early ? ["candidate-moves"] : []),
      ]),
      answer: { type: "move", solutions, line: line.length > 1 ? line : undefined },
      alternatives: engine
        ? engine.lines
            .filter(
              (l) =>
                !solutions.includes(l.san) &&
                l.san !== played.san &&
                expectedLoss(engine.lines[0], l, played.color) < 0.05,
            )
            .map((l) => l.san)
        : [],
      explanation: localized(movePoints(first)[0].text),
      difficulty: estimateDifficulty(played.before, line),
      evidence,
      source: { type: "game", ref: game.id, ply },
      stage: "independent",
    },
  };
}
/** Same concept in another position, never the source position itself. */
export function transferCandidates(
  source: EducationalExercise,
  pool: readonly EducationalExercise[],
  count = 3,
) {
  const key = positionKey(source.fen);
  return pool
    .filter((e) => positionKey(e.fen) !== key && e.conceptIds.some((c) => source.conceptIds.includes(c)))
    .map((e) => ({
      e,
      shared: e.conceptIds.filter((c) => source.conceptIds.includes(c)).length,
      gap: Math.abs(e.difficulty - source.difficulty),
    }))
    .sort((l, r) => r.shared - l.shared || l.gap - r.gap || l.e.id.localeCompare(r.e.id))
    .slice(0, count)
    .map(({ e }) => ({ ...e, kind: "transfer" as const }));
}
