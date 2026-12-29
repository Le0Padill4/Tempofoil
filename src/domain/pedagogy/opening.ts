import type { Color, Square } from "chess.js";
import type { ConceptId } from "./concept.ts";
import type { DifficultyLevel, Text } from "./contracts.ts";

/** Curated knowledge about a family or a named variation. Lines start at move one. */
export type OpeningProfile = {
  /** Exact catalog family, for example "Sicilian Defense". */
  family: string;
  /** Prefix after the colon, for example "Najdorf Variation". Omitted for the whole family. */
  variation?: string;
  tier: "core" | "extended";
  idea: Text;
  white: Text;
  black: Text;
  /** Typical destination of a piece, "Nf3" style, checked for geometric reach. */
  placement: { side: Color; piece: "N" | "B" | "R" | "Q" | "K"; to: Square; why: Text }[];
  squares: { square: Square; why: Text }[];
  breaks: { side: Color; push: Square; why: Text }[];
  structures: ConceptId[];
  /** Playable main lines and replies, SAN separated by spaces. */
  continuations: { moves: string; note: Text }[];
  /** Typical tactic, complete line from move one. */
  tactics: { concept: ConceptId; moves: string; from: number; note: Text }[];
  /** `moves` ends with the mistake. `refutation` starts with the best reply. */
  mistakes: { moves: string; refutation: string[]; why: Text }[];
  /** What to do after theory ends. */
  plans: { side: Color; text: Text }[];
  difficulty: DifficultyLevel;
  prerequisites: ConceptId[];
};
export const profileName = (p: Pick<OpeningProfile, "family" | "variation">) =>
  p.variation ? p.family + ": " + p.variation : p.family;
/** Most specific profile first: variation, then family. */
export function matchProfile(profiles: readonly OpeningProfile[], name: string) {
  const [family] = name.split(":");
  return (
    profiles
      .filter(
        (p) => p.family === family && p.variation && name.slice(family.length + 2).startsWith(p.variation),
      )
      .sort((l, r) => (r.variation?.length ?? 0) - (l.variation?.length ?? 0))[0] ??
    profiles.find((p) => p.family === family && !p.variation)
  );
}
