import type { PersonalLine } from "../domain/repertoire";

export function togglePosition(line: PersonalLine, field: "stars" | "preferred", ply: number) {
  const indices = new Set(line[field]);
  if (indices.has(ply)) indices.delete(ply);
  else indices.add(ply);
  return { ...line, [field]: indices.size ? [...indices].sort((a, b) => a - b) : undefined };
}
export function copyCollection(lines: PersonalLine[], collection: string) {
  return lines.map((l) => ({ ...structuredClone(l), collection, id: crypto.randomUUID(), version: 1 }));
}
