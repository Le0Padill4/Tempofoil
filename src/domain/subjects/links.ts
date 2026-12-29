import { Chess } from "chess.js";
import { phaseOf, type Assessment, type Analysis } from "../analysis";
import { verifiedLine } from "../classification";
import type { Exercise } from "../courses";
import { positionKey } from "../eco";
import { decisionTopics, type Pattern } from "../learner-patterns";
import { personalDrills } from "../learning";
import type { PersonalLine } from "../repertoire";
import { moveFacts } from "../review-facts";
import { boardFor, subjects, type Subject } from "./catalog";

export type Topic = Subject["category"];
export const topicFor: Record<Pattern, Topic> = {
  isolated: "pawns",
  doubled: "pawns",
  pawn: "pawns",
  shelter: "defense",
  threat: "defense",
  safety: "defense",
  castle: "defense",
  loose: "defense",
  trapped: "defense",
  calculation: "calculation",
  exchange: "calculation",
  queen: "fundamentals",
  develop: "fundamentals",
  repeat: "fundamentals",
  opening: "fundamentals",
  center: "position",
  mate: "visualization",
  fork: "tactics",
  pin: "tactics",
  skewer: "tactics",
  tactic: "tactics",
};
export const subjectFor = (topic: Topic) => subjects.find((s) => s.category === topic);
const positions = new Map<string, Set<Topic>>();
function atPosition(fen: string) {
  if (!positions.size)
    for (const subject of subjects)
      for (const example of subject.practice) {
        const board = boardFor(example);
        const side = board.turn();
        for (const san of example.line.split(" ")) {
          if (side === board.turn()) {
            const key = positionKey(board.fen());
            const matches = positions.get(key) ?? new Set<Topic>();
            matches.add(subject.category);
            positions.set(key, matches);
          }
          board.move(san, { strict: true });
        }
      }
  return positions.get(positionKey(fen));
}
function queenDecoy(fen: string, line: string[]) {
  if (!line[0]?.startsWith("Q") || !line[2]?.endsWith("#")) return false;
  const [queen, capture, finish] = verifiedLine(fen, line.slice(0, 3));
  return (
    queen?.piece === "q" &&
    capture?.captured === "q" &&
    capture.to === queen.to &&
    finish?.piece === "n" &&
    new Chess(finish.after).isCheckmate()
  );
}
export function errorTopics(move: Assessment, analysis: Analysis) {
  const matches = new Set(atPosition(move.fen));
  const tags = decisionTopics(move, analysis);
  if (!tags) return [];
  if (queenDecoy(move.fen, analysis.positions[move.ply - 1].lines[0].pv)) matches.add("sacrifice");
  for (const tag of tags) matches.add(topicFor[tag]);
  if (move.phase !== "opening") matches.add(move.phase);
  return [...matches];
}
const cache = new WeakMap<PersonalLine, Map<Topic, Exercise>>();
// Only link decisions by the learner's color. Prefer exact positions (including
// transpositions), then a related check, pawn structure or studied phase.
export function repertoireTopics(line: PersonalLine) {
  const hit = cache.get(line);
  if (hit) return hit;
  const exact = new Map<Topic, Exercise>(),
    related = new Map<Topic, Exercise>();
  for (const q of personalDrills(line)) {
    const ply = q.ply ?? 0;
    const san = line.moves[ply];
    for (const t of atPosition(q.fen) ?? []) if (!exact.has(t)) exact.set(t, q);
    const add = (t: Topic) => {
      if (!related.has(t)) related.set(t, q);
    };
    const phase = phaseOf(q.fen, ply + 1);
    if (phase !== "opening") add(phase);
    if (san.endsWith("#")) add("visualization");
    if (san.endsWith("+")) {
      const pv = line.moves.slice(ply, ply + 3);
      if (queenDecoy(q.fen, pv)) add("sacrifice");
      if (moveFacts(q.fen, pv).some((f) => f.motif === "fork" || f.motif === "skewer")) add("tactics");
      if (pv[2]?.endsWith("#")) add("calculation");
    }
    if (line.moves[ply - 1]?.endsWith("+")) add("defense");
    if (phase === "opening") {
      if (/^N[cf][36]$/.test(san)) add("fundamentals");
      if (/^Bf[45]$/.test(san)) add("position");
      if (/^c[35]$/.test(san)) {
        const b = new Chess(q.fen);
        if (
          b.get("d4")?.type === "p" &&
          b.get("e5")?.type === "p" &&
          b.get("e5")?.color === "w" &&
          b.get("d4")?.color === "w"
        )
          add("pawns");
      }
    }
  }
  for (const [t, q] of related) if (!exact.has(t)) exact.set(t, q);
  cache.set(line, exact);
  return exact;
}
