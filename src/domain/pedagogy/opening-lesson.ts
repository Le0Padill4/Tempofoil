import { Chess, type Color, DEFAULT_POSITION, type Move, type PieceSymbol, type Square } from "chess.js";
import { positionKey } from "../eco.ts";
import { legalMove, replayLine } from "./board.ts";
import { type ChessEvidence, type DifficultyLevel, joinText, type Text, text, unique } from "./contracts.ts";
import { type EducationalExercise, stableId } from "./exercise.ts";
import { explainLegalMove, type MoveExplanation, movePoints, type Point } from "./explain.ts";
import type { LevelProfile } from "./level.ts";
import { matchProfile, type OpeningProfile } from "./opening.ts";
import { namedStructures, pawnBreaks } from "./structure.ts";
import { localized } from "./words.ts";

/** Structural subset of a catalog row. `warnings` are per ply. */
export type CatalogLine = {
  id: string;
  name: string;
  nameEs: string;
  moves: readonly string[];
  /** Positions of the line, index zero is the start. Saves a replay when the catalog has them. */
  fens?: readonly string[];
  /** Better move found by the stored catalog screening at that ply. */
  warnings?: readonly (readonly [string, number, number] | undefined)[];
};
/**
 * `agent-authored` text was written by a language model and checked against the
 * board. No text in this engine has been reviewed by a human coach.
 */
export const provenances = ["human-reviewed", "agent-authored", "rule-based", "missing"] as const;
export type Provenance = (typeof provenances)[number];

export type MoveNote = {
  ply: number;
  san: string;
  short: Text;
  detailed: Text;
  conceptIds: string[];
  provenance: Provenance;
  /** The stored engine screening prefers another move here. */
  uncertain: boolean;
  engineSupported: boolean;
  evidence: ChessEvidence[];
};
const pieceNames: Record<string, PieceSymbol> = {
  peón: "p",
  caballo: "n",
  alfil: "b",
  torre: "r",
  dama: "q",
  rey: "k",
};
/** Family notes are general. One that names a piece on a square only fits when that piece is there. */
export function fitsBoard(note: Text, fen: string) {
  const b = new Chess(fen);
  return [
    ...note.es.matchAll(/(peón|caballo|alfil|torre|dama|rey) (?:\p{L}+ )?(?:de|en) ([a-h][1-8])/gu),
  ].every(([, name, square]) => b.get(square as Square)?.type === pieceNames[name]);
}
/** Editorial note of the family that applies to this concrete move. */
export function curatedNote(profile: OpeningProfile | undefined, move: Move): Text | undefined {
  // A capture is a concrete decision. The general reason for a square does not explain it.
  if (!profile || move.captured) return;
  const notes =
    move.piece === "p"
      ? profile.breaks.filter((b) => b.side === move.color && b.push === move.to)
      : profile.placement.filter(
          (p) => p.side === move.color && p.piece === move.piece.toUpperCase() && p.to === move.to,
        );
  return notes.find((n) => fitsBoard(n.why, move.after))?.why;
}
/** The family reason leads. The main board fact, any serious cost and the engine reply stay. */
export function withNote(e: MoveExplanation, note?: Text): { short: Text; detailed: Text } {
  if (!note) return { short: e.short, detailed: e.detailed };
  const kept = e.points.filter(
    (p, i) => i === 0 || (p.topic === "cost" && p.weight >= 260) || p.fact === "engine-reply",
  );
  return { short: localized(note), detailed: localized(joinText([note, ...kept.map((p) => p.text)])) };
}
/**
 * One explanation per move. When the family has a reason for it, that reason leads.
 * The main board fact follows, together with any serious cost.
 */
export function annotateLine(
  line: CatalogLine,
  profile: OpeningProfile | undefined,
  level: LevelProfile,
  /** Explanations by prefix, to share work between lines with the same start. */
  cache?: Map<string, MoveExplanation>,
): MoveNote[] {
  const moves = replayLine(DEFAULT_POSITION, [...line.moves]);
  if (!moves) return [];
  return moves.map((m, ply) => {
    const key = line.moves.slice(0, ply + 1).join(" ");
    const e = cache?.get(key) ?? explainLegalMove(m, level);
    cache?.set(key, e);
    const note = curatedNote(profile, m);
    const combined = withNote(e, note);
    const warning = line.warnings?.[ply];
    const caution = warning
      ? text(
          `The engine prefers ${warning[0]} here. The line is kept for its historical name.`,
          `Aquí el motor prefiere ${warning[0]}. La línea se conserva por su nombre histórico.`,
        )
      : undefined;
    return {
      ply,
      san: m.san,
      ...combined,
      detailed: localized(joinText([combined.detailed, caution])),
      conceptIds: e.conceptIds,
      provenance: note ? "agent-authored" : e.points.length ? "rule-based" : "missing",
      uncertain: !!warning,
      engineSupported: !!line.warnings && !warning,
      evidence: [
        ...e.evidence,
        ...(note ? [{ source: "editorial" as const, fact: "family-note" }] : []),
        { source: "catalog", fact: "named-line", line: line.moves.slice(0, ply + 1) },
      ],
    };
  });
}

export type OpeningLesson = {
  id: string;
  lineId: string;
  title: Text;
  side: Color;
  difficulty: DifficultyLevel;
  objectives: Text[];
  idea?: Text;
  notes: MoveNote[];
  exercises: EducationalExercise[];
  /** What to do when the named line ends. */
  after: { fen: string; plans: { side: Color; text: Text }[]; breaks: string[]; structures: string[] };
  mistakes: OpeningProfile["mistakes"];
  provenance: { editorial: number; rule: number; uncertain: number };
};
const topics: Partial<Record<Point["topic"], Text>> = {
  center: text("Think about the central squares.", "Piensa en las casillas centrales."),
  development: text(
    "Think about a piece that has not moved yet.",
    "Piensa en una pieza que aún no se ha movido.",
  ),
  king: text("Think about the safety of your king.", "Piensa en la seguridad de tu rey."),
};
const sharesStart = (sequence: string, moves: readonly string[]) => {
  const own = sequence.split(" ");
  const n = Math.min(4, own.length, moves.length);
  return own.slice(0, n).join(" ") === moves.slice(0, n).join(" ");
};
/** A whole line as a lesson for one side. Its provenance is stated and it is never called reviewed. */
export function openingLesson(
  line: CatalogLine,
  side: Color,
  profiles: readonly OpeningProfile[],
  level: LevelProfile,
  siblings: (fen: string) => string[] = () => [],
): OpeningLesson | undefined {
  const moves = replayLine(DEFAULT_POSITION, [...line.moves]);
  const last = moves?.at(-1);
  if (!moves || !last) return;
  const profile = matchProfile(profiles, line.name);
  const notes = annotateLine(line, profile, level);
  const board = new Chess(last.after);
  const exercises = moves.flatMap((m, ply): EducationalExercise[] => {
    // Do not train a move that the screening considers a mistake.
    if (m.color !== side || notes[ply].uncertain) return [];
    return [
      {
        id: stableId("opening", line.id, side, String(ply)),
        version: 1,
        kind: "opening",
        fen: m.before,
        orientation: side,
        objective: text(`Continue this line: ${line.name}.`, `Continúa esta línea: ${line.nameEs}.`),
        conceptIds: unique(["opening-move-order", ...notes[ply].conceptIds]),
        answer: { type: "move", solutions: [m.san] },
        alternatives: siblings(m.before).filter((s) => s !== m.san),
        idea: topics[movePoints(m)[0].topic],
        explanation: notes[ply].detailed,
        difficulty: ply < 6 ? 1 : ply < 12 ? 2 : 3,
        evidence: "editorial",
        source: { type: "catalog", ref: line.id, ply },
        stage: ply < 4 ? "guided" : "independent",
      },
    ];
  });
  const count = (p: Provenance) => notes.filter((n) => n.provenance === p).length;
  return {
    id: `opening:${line.id}:${side}`,
    lineId: line.id,
    title: text(line.name, line.nameEs),
    side,
    difficulty: profile?.difficulty ?? (moves.length <= 6 ? 1 : moves.length <= 14 ? 2 : 3),
    objectives: [
      text("Recognize the position and say its name.", "Reconocer la posición y decir su nombre."),
      text("Play your moves and give one reason for each.", "Hacer tus jugadas y dar un motivo de cada una."),
      text("Know what to do when the line ends.", "Saber qué hacer cuando termina la línea."),
    ],
    idea: profile?.idea,
    notes,
    exercises,
    after: {
      fen: last.after,
      plans: profile?.plans ?? [],
      breaks: board.isGameOver() ? [] : pawnBreaks(board).map((m) => m.san),
      structures: namedStructures(board).map((s) => s.name),
    },
    mistakes: profile?.mistakes.filter((m) => sharesStart(m.moves, line.moves)) ?? [],
    provenance: {
      editorial: count("agent-authored"),
      rule: count("rule-based"),
      uncertain: notes.filter((n) => n.uncertain).length,
    },
  };
}

export type OpeningQuestion = {
  fen: string;
  name: Text;
  family: string;
  familyEs: string;
  lineId: string;
};
/** Recognition questions. The three wrong names come from other families of the same pool. */
export function recognitionExercises(
  rows: readonly OpeningQuestion[],
  question = text("Which opening is this?", "¿Qué apertura es esta?"),
): EducationalExercise[] {
  const families = unique(rows.map((r) => r.family)).sort();
  const es = new Map(rows.map((r) => [r.family, r.familyEs]));
  if (families.length < 4) return [];
  return rows.map((r) => {
    const i = families.indexOf(r.family);
    const seed = Number.parseInt(stableId("", r.fen).slice(1, 7), 16);
    const step = 1 + (seed % Math.floor((families.length - 1) / 3));
    const names = [r.family, ...[1, 2, 3].map((k) => families[(i + k * step) % families.length])];
    return {
      id: stableId("recognize", positionKey(r.fen), r.family),
      version: 1,
      kind: "choice",
      fen: r.fen,
      orientation: "w",
      objective: question,
      conceptIds: ["opening-move-order"],
      answer: {
        type: "choice",
        // The correct one is first here. Challenges shuffle, and so must any other caller.
        options: names.map((f, n) => ({ id: "abcd"[n], text: text(f, es.get(f) ?? f) })),
        correct: "a",
      },
      alternatives: [],
      explanation: text(`It is this line: ${r.name.en}.`, `Es esta línea: ${r.name.es}.`),
      difficulty: Math.min(5, 1 + Math.floor(Number(r.fen.split(" ")[5]) / 3)) as DifficultyLevel,
      evidence: "board",
      source: { type: "catalog", ref: r.lineId },
      stage: "assessment",
    };
  });
}
/** "Play the move that enters X". Every move that reaches a position with that name is accepted. */
export function entryExercises(
  lines: readonly CatalogLine[],
  nameOf: (fen: string) => string | undefined,
): EducationalExercise[] {
  return lines.flatMap((line): EducationalExercise[] => {
    const before = line.fens?.at(-2);
    const last = before
      ? legalMove(before, line.moves[line.moves.length - 1])
      : replayLine(DEFAULT_POSITION, [...line.moves])?.at(-1);
    if (!last || line.moves.length < 2 || line.warnings?.[line.moves.length - 1]) return [];
    if (nameOf(last.after) !== line.name) return [];
    const all = new Chess(last.before).moves({ verbose: true });
    const same = all.filter((m) => nameOf(m.after) === line.name && m.san !== last.san).map((m) => m.san);
    return [
      {
        id: stableId("enter", positionKey(last.before), line.name),
        version: 1,
        kind: "opening",
        fen: last.before,
        orientation: last.color,
        objective: text(
          `Play the move that enters this line: ${line.name}.`,
          `Haz la jugada que entra en esta línea: ${line.nameEs}.`,
        ),
        conceptIds: ["opening-move-order"],
        answer: { type: "move", solutions: [last.san, ...same] },
        alternatives: all
          .filter((m) => m.san !== last.san && !same.includes(m.san) && nameOf(m.after))
          .map((m) => m.san),
        explanation: localized(movePoints(last)[0].text),
        difficulty: Math.min(5, 1 + Math.floor(line.moves.length / 4)) as DifficultyLevel,
        evidence: "board",
        source: { type: "catalog", ref: line.id, ply: line.moves.length - 1 },
        stage: "assessment",
      },
    ];
  });
}

export type OpeningCoverage = {
  lines: number;
  prefixes: number;
  families: number;
  profiledFamilies: number;
  /** Prefixes whose last move has a family note written by an agent. */
  "agent-authored": number;
  "rule-based": number;
  missing: number;
  "human-reviewed": 0;
  uncertain: number;
  engineSupported: number;
};
/** Counts unique prefixes, so shared first moves are not counted once per line. */
export type PrefixCoverage = {
  key: string;
  provenance: Provenance;
  uncertain: boolean;
  engineSupported: boolean;
};
const rank: Record<Provenance, number> = {
  "human-reviewed": 3,
  "agent-authored": 2,
  "rule-based": 1,
  missing: 0,
};
/** One entry per move sequence, with its best provenance. Lists from separate runs can be merged. */
export function mergeCoverage(notes: Iterable<PrefixCoverage>): PrefixCoverage[] {
  const seen = new Map<string, PrefixCoverage>();
  for (const n of notes) {
    const old = seen.get(n.key);
    seen.set(
      n.key,
      old
        ? {
            ...(rank[n.provenance] > rank[old.provenance] ? n : old),
            uncertain: n.uncertain || old.uncertain,
            engineSupported: n.engineSupported || old.engineSupported,
          }
        : n,
    );
  }
  return [...seen.values()];
}
export function prefixCoverage(
  lines: readonly CatalogLine[],
  profiles: readonly OpeningProfile[],
  level: LevelProfile,
): PrefixCoverage[] {
  const cache = new Map<string, MoveExplanation>();
  return mergeCoverage(
    lines.flatMap((line) =>
      annotateLine(line, matchProfile(profiles, line.name), level, cache).map((n) => ({
        key: line.moves.slice(0, n.ply + 1).join(" "),
        provenance: n.provenance,
        uncertain: !!n.uncertain,
        engineSupported: !!n.engineSupported,
      })),
    ),
  );
}
export function openingCoverage(
  lines: readonly CatalogLine[],
  profiles: readonly OpeningProfile[],
  notes: readonly PrefixCoverage[],
): OpeningCoverage {
  const families = unique(lines.map((l) => l.name.split(":")[0]));
  const count = (p: Provenance) => notes.filter((n) => n.provenance === p).length;
  return {
    lines: lines.length,
    prefixes: notes.length,
    families: families.length,
    profiledFamilies: families.filter((f) => profiles.some((p) => p.family === f)).length,
    "agent-authored": count("agent-authored"),
    "rule-based": count("rule-based"),
    missing: count("missing"),
    "human-reviewed": 0,
    uncertain: notes.filter((n) => n.uncertain).length,
    engineSupported: notes.filter((n) => n.engineSupported).length,
  };
}
