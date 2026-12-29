import { coachingBand } from "../dossier.ts";
import type { DifficultyLevel } from "./contracts.ts";

export type LevelBand = "beginner" | "improver" | "club" | "advanced" | "expert";
export type LevelProfile = {
  band: LevelBand;
  /** Label of the existing eight-step band, so the current UI copy still applies. */
  label: string;
  /** Maximum number of separate ideas in one explanation. */
  points: number;
  /** Half-moves shown in a continuation. */
  depth: number;
  alternatives: number;
  /** Terms such as "outpost" need a gloss at this level. */
  gloss: boolean;
  difficulty: DifficultyLevel;
};
const table: [number, Omit<LevelProfile, "label">][] = [
  [0, { band: "beginner", points: 1, depth: 1, alternatives: 1, gloss: true, difficulty: 1 }],
  [800, { band: "improver", points: 2, depth: 3, alternatives: 1, gloss: true, difficulty: 2 }],
  [1200, { band: "club", points: 3, depth: 4, alternatives: 2, gloss: true, difficulty: 3 }],
  [1600, { band: "advanced", points: 4, depth: 6, alternatives: 3, gloss: false, difficulty: 4 }],
  [2000, { band: "expert", points: 5, depth: 8, alternatives: 4, gloss: false, difficulty: 5 }],
];
/**
 * Demonstrated knowledge moves the presentation by at most one band. It never
 * hides content: the profile only sets wording, length and a suggested start.
 */
export function levelProfile(elo: number, mastery?: { score: number; decisions: number }): LevelProfile {
  const rating = Number.isFinite(elo) ? Math.max(0, elo) : 1200;
  let i = table.findLastIndex(([min]) => rating >= min);
  if (mastery && mastery.decisions >= 8) {
    if (mastery.score >= 0.85) i = Math.min(table.length - 1, i + 1);
    else if (mastery.score <= 0.35) i = Math.max(0, i - 1);
  }
  return { ...table[i][1], label: coachingBand(rating).label };
}
