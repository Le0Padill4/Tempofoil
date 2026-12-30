import type { Color, PieceSymbol, Square } from "chess.js";
import type { Lang, Text } from "../courses.ts";

export type { Lang, Text };

/** Drawing instruction for the existing board. It carries no text of its own. */
export type ArrowRole = "idea" | "threat" | "defense" | "reply" | "line";
export type EducationalArrow = { from: Square; to: Square; role: ArrowRole };

/**
 * Where a claim comes from. `board` facts are derived from chess.js on the
 * actual position. `engine` needs a stored search. `tablebase` is exact.
 * `editorial` is text written by an agent and never means human review.
 */
export type EvidenceSource = "board" | "engine" | "tablebase" | "catalog" | "editorial" | "history";
export type ChessEvidence = {
  source: EvidenceSource;
  /** Stable machine label, for example "mate-in-one" or "expected-loss". */
  fact: string;
  /** Legally replayable SAN line from `fen`, when the claim depends on one. */
  fen?: string;
  line?: string[];
  depth?: number;
  value?: number;
};

export type HintLevel = 1 | 2 | 3 | 4;
export type EducationalHint = {
  level: HintLevel;
  kind: "concept" | "piece" | "target" | "solution";
  text: Text;
  squares: Square[];
  arrows: EducationalArrow[];
  /** Only present at level 4. */
  san?: string;
};

/** White-perspective score, the same convention as src/domain/analysis.ts. */
export type EngineScore = { cp: number; mate?: number; wdl?: [number, number, number] };
export type EngineLine = EngineScore & { san: string; pv: string[] };
export type EngineEvidence = {
  fen: string;
  depth: number;
  /** Best first. A move that is not listed has an unknown score, not a bad one. */
  lines: EngineLine[];
};

export const moveClasses = [
  "illegal",
  "intended",
  "equivalent",
  "playable",
  "different-opening",
  "repertoire-deviation",
  "inaccuracy",
  "tactical-mistake",
  "blunder",
  "missed-opportunity",
  "forced",
  "insufficient-evidence",
] as const;
export type MoveClass = (typeof moveClasses)[number];
/** The objective question, kept apart from the learning objective. */
export type Soundness = "sound" | "inaccurate" | "bad" | "unknown";

export type EducationalMoveFeedback = {
  move: string;
  legal: boolean;
  soundness: Soundness;
  satisfiesObjective: boolean;
  classification: MoveClass;
  conceptIds: string[];
  shortExplanation: Text;
  detailedExplanation?: Text;
  relevantSquares: Square[];
  arrows: EducationalArrow[];
  /** Name of the opening the student actually entered. */
  opening?: Text;
  confidence: number;
  evidence: ChessEvidence[];
  retryAllowed: boolean;
  /** Whether this answer may count as a first-attempt success. */
  creditsMastery: boolean;
};

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;
export type Side = Color;
export type Role = PieceSymbol;
export type { Square };

/** Evidence quality shown to the learner instead of a false decimal precision. */
export type Confidence = "exact" | "supported" | "tentative" | "none";
export const text = (en: string, es: string): Text => ({ en, es });
export const joinText = (parts: (Text | undefined)[], separator = " "): Text => {
  const present = parts.filter((p): p is Text => !!p);
  return {
    en: present.map((p) => p.en).join(separator),
    es: present.map((p) => p.es).join(separator),
  };
};
export const unique = <T>(items: Iterable<T>): T[] => [...new Set(items)];

/** Searches below this depth never support a judgement. */
export const minEngineDepth = 8;
/** The search if it belongs to this exact position and is deep enough. Evidence is never borrowed. */
export const usableEngine = (engine: EngineEvidence | undefined, fen: string) =>
  engine?.fen === fen && engine.depth >= minEngineDepth && engine.lines?.length ? engine : undefined;
