import { Chess, type Color } from "chess.js";
import { z } from "zod";
import { positionKey } from "./eco";

export const maxBranches = 2000;
export const maxPlies = 160;
export const maxPgnBytes = 262144;
export const maxArrows = 8;
export const maxNote = 1000;
const arrowSchema = z
  .string()
  .regex(/^[a-h][1-8][a-h][1-8]$/)
  .refine((a) => a.slice(0, 2) !== a.slice(2));
const markSchema = z.object({
  ply: z.int().min(0).max(maxPlies),
  note: z.string().max(maxNote),
  arrows: z.array(arrowSchema).max(maxArrows),
});
export type Mark = z.infer<typeof markSchema>;

function play(board: Chess, san: string) {
  if (san.length > 12 || san.startsWith("-")) throw new Error("SAN");
  const move = board.move(san, { strict: true });
  if (move.san !== san) throw new Error("SAN");
  return move;
}

export function replay(moves: readonly string[]) {
  const board = new Chess();
  const positions = [{ fen: board.fen(), last: "" }];
  for (const san of moves) {
    const move = play(board, san);
    positions.push({ fen: move.after, last: move.lan });
  }
  return positions;
}

export const lineSchema = z
  .object({
    id: z.string().regex(/^[\w:-]{1,128}$/),
    name: z.string().trim().min(1).max(120),
    color: z.enum(["w", "b"]),
    moves: z.array(z.string().min(2).max(12)).min(1).max(maxPlies),
    marks: z.array(markSchema).max(maxPlies + 1),
    version: z.int().positive(),
    collection: z.string().trim().min(1).max(60).optional(),
    stars: z
      .array(z.int().nonnegative())
      .max(maxPlies + 1)
      .optional(),
    preferred: z.array(z.int().nonnegative()).max(maxPlies).optional(),
  })
  .refine((line) => {
    if (line.stars?.some((n) => n > line.moves.length) || line.preferred?.some((n) => n >= line.moves.length))
      return false;
    if (line.moves.length > maxPlies || line.marks.length > maxPlies + 1) return false;
    if (
      line.marks.some((m) => m.ply > line.moves.length) ||
      new Set(line.marks.map((m) => m.ply)).size !== line.marks.length
    )
      return false;
    try {
      replay(line.moves);
      return true;
    } catch {
      return false;
    }
  });
export type PersonalLine = z.infer<typeof lineSchema>;

export function makeLine(name: string, color: Color, moves: string[]): PersonalLine {
  return lineSchema.parse({
    id: crypto.randomUUID(),
    name: name.slice(0, 120),
    color,
    moves,
    marks: [],
    version: 1,
  });
}

// The draft never replaces another branch just because its tail diverges.
export function extend(line: PersonalLine, ply: number, san: string): PersonalLine {
  if (ply < 0 || ply > line.moves.length || ply >= maxPlies) throw new Error("length");
  if (line.moves[ply] === san) return line;
  const fork = ply < line.moves.length;
  return lineSchema.parse({
    ...line,
    ...(fork ? { id: crypto.randomUUID(), version: 1 } : {}),
    moves: [...line.moves.slice(0, ply), san],
    marks: line.marks.filter((m) => m.ply <= ply),
    ...(fork ? trimPreferences(line, ply) : {}),
  });
}

function trimPreferences(line: PersonalLine, ply: number) {
  return {
    ...(line.stars && { stars: line.stars.filter((n) => n <= ply) }),
    ...(line.preferred && { preferred: line.preferred.filter((n) => n < ply) }),
  };
}
export function annotate(line: PersonalLine, mark: Mark) {
  const marks = line.marks.filter((m) => m.ply !== mark.ply);
  if (mark.note || mark.arrows.length) marks.push(markSchema.parse(mark));
  return { ...line, marks: marks.sort((a, b) => a.ply - b.ply) };
}

export function saveBranch(lines: PersonalLine[], draft: PersonalLine) {
  const saved = lines.find((l) => l.id === draft.id);
  if (saved && saved.version !== draft.version) throw new Error("conflict");
  if (!saved && lines.length >= maxBranches) throw new Error("capacity");
  const next = lineSchema.parse({ ...draft, version: saved ? saved.version + 1 : 1 });
  return [next, ...lines.filter((l) => l.id !== draft.id)];
}

type Route = { line: PersonalLine; ply: number };
export type BranchGraph = Map<string, Route[]>;
export function indexBranch(graph: BranchGraph, line: PersonalLine) {
  const positions = replay(line.moves);
  for (const [ply, { fen }] of positions.entries()) {
    const key = positionKey(fen);
    const arrivals = graph.get(key) ?? [];
    arrivals.push({ line, ply });
    graph.set(key, arrivals);
  }
}

// Import is separate from completed-game ingestion. Studies may end with "*".
// Markup is never interpreted. Braces and annotation directives are reserved
// in PGN comments. Preserve note content on disk, flatten these on export.
function tag(s: string) {
  // Some readers reject PGN-escaped quotes inside tag pairs.
  return s
    .replace(/[\r\n\t]/g, " ")
    .replaceAll('"', "’")
    .replaceAll("\\", "\\\\");
}
function comment(mark: Mark | undefined) {
  if (!mark) return "";
  const text = mark.note
    .replace(/[{}]/g, "")
    .replace(/\[%/g, "[ %")
    .replace(/[\r\n\t]/g, " ");
  const arrows = mark.arrows.length ? ` [%cal ${mark.arrows.map((a) => `G${a}`).join(",")}]` : "";
  return `{${text}${arrows}}`;
}
export function exportBranches(lines: PersonalLine[]) {
  return `${lines
    .map((line) => {
      const byPly = new Map(line.marks.map((m) => [m.ply, m]));
      const headers = [
        ["Event", line.name],
        ["Site", "?"],
        ["Date", "????.??.??"],
        ["Round", "?"],
        ["White", "?"],
        ["Black", "?"],
        ["Result", "*"],
        ["StudyColor", line.color],
        ["StudyVersion", String(line.version)],
        ...(line.collection ? [["StudyCollection", line.collection]] : []),
        ...(line.stars?.length ? [["StudyStars", line.stars.join(",")]] : []),
        ...(line.preferred?.length ? [["StudyPreferred", line.preferred.join(",")]] : []),
      ];
      const body = [comment(byPly.get(0))];
      for (const [ply, san] of line.moves.entries()) {
        if (ply % 2 === 0) body.push(`${ply / 2 + 1}.`);
        body.push(san, comment(byPly.get(ply + 1)));
      }
      return (
        headers.map(([k, v]) => `[${k} "${tag(v)}"]`).join("\n") +
        "\n\n" +
        body.filter(Boolean).join(" ") +
        " *"
      );
    })
    .join("\n\n")}\n`;
}

class StudyError extends Error {
  constructor(reason: "invalid" | "limit" | "setup") {
    super(reason);
  }
}
const token =
  /\s+|\[\w+\s+"(?:[^"\\\r\n]|\\["\\])*"\s*\]|\{[^{}]*\}|;[^\n\r]*|\d+\.(?:\.\.)?|\$\d+|[()]|[^\s()[\]{};$]+/y;
const cal = /\[%cal\s+([^\]]+)\]/g;
function readComment(line: PersonalLine, text: string) {
  const ply = line.moves.length;
  const prev = line.marks.find((m) => m.ply === ply);
  const arrows = new Set(prev?.arrows);
  const cleaned = text
    .replace(cal, (_, data: string) => {
      for (const arrow of data.split(",")) {
        const uci = arrow.trim().replace(/^[GRYB]/, "");
        if (!arrowSchema.safeParse(uci).success) throw new StudyError("invalid");
        arrows.add(uci);
      }
      return "";
    })
    .trim();
  const note = [prev?.note, cleaned].filter(Boolean).join(" ");
  if (note.length > maxNote || arrows.size > maxArrows) throw new StudyError("limit");
  return annotate(line, { ply, note, arrows: [...arrows] });
}

/** Expand PGN recursive annotation variations by rewinding the preceding move. */
export function importBranches(input: string, color: Color, fallbackName: string) {
  if (input.length > maxPgnBytes || new TextEncoder().encode(input).length > maxPgnBytes)
    throw new StudyError("limit");
  const output: PersonalLine[] = [];
  const stack: { parent: PersonalLine; start: number; board: Chess }[] = [];
  const tags = new Map<string, string>();
  let board = new Chess();
  let current: PersonalLine | undefined;
  let cost = 0;
  function finish() {
    if (!current?.moves.length) throw new StudyError("invalid");
    cost += current.moves.length;
    if (output.length >= 200 || cost > 4000) throw new StudyError("limit");
    const parsed = lineSchema.safeParse(current);
    if (!parsed.success) throw new StudyError("invalid");
    output.push(parsed.data);
  }
  let pos = 0;
  while (pos < input.length) {
    token.lastIndex = pos;
    const t = token.exec(input)?.[0];
    if (!t) throw new StudyError("invalid");
    pos += t.length;
    if (/^\s/.test(t) || /^\d+\./.test(t) || t.startsWith("$")) continue;
    if (t.startsWith("[")) {
      if (current || stack.length) throw new StudyError("invalid");
      const name = t.slice(1).split(/\s/, 1)[0].toLowerCase();
      const value = t.slice(t.indexOf('"') + 1, t.lastIndexOf('"')).replace(/\\(["\\])/g, "$1");
      if (
        name === "fen" ||
        (name === "setup" && value !== "0") ||
        (name === "variant" && !/^(standard|chess|normal)$/i.test(value))
      )
        throw new StudyError("setup");
      tags.set(name, value);
      continue;
    }
    if (!current) {
      const side = tags.get("studycolor");
      const event = tags.get("event")?.trim();
      current = {
        id: crypto.randomUUID(),
        color: side === "b" || side === "w" ? side : color,
        name: (event && event !== "?" ? event : fallbackName).slice(0, 120),
        version: 1,
        ...(tags.get("studycollection") && { collection: tags.get("studycollection") }),
        ...(tags.has("studystars") && { stars: tags.get("studystars")?.split(",").map(Number) }),
        ...(tags.has("studypreferred") && { preferred: tags.get("studypreferred")?.split(",").map(Number) }),
        moves: [],
        marks: [],
      };
    }
    if (t.startsWith("{") || t.startsWith(";")) {
      current = readComment(current, t.startsWith("{") ? t.slice(1, -1) : t.slice(1));
    } else if (t === "(") {
      const ply = current.moves.length - 1;
      if (ply < 0 || ply < (stack.at(-1)?.start ?? 0)) throw new StudyError("invalid");
      if (stack.length >= 16) throw new StudyError("limit");
      stack.push({ parent: current, start: ply, board });
      const next = new Chess(
        current.moves.length === 1 ? undefined : board.history({ verbose: true }).at(-1)?.before,
      );
      board = next;
      current = {
        ...current,
        id: crypto.randomUUID(),
        moves: current.moves.slice(0, ply),
        marks: current.marks.filter((m) => m.ply <= ply),
        ...trimPreferences(current, ply),
      };
    } else if (t === ")") {
      const frame = stack.pop();
      if (!frame || current.moves.length <= frame.start) throw new StudyError("invalid");
      finish();
      current = frame.parent;
      board = frame.board;
    } else if (["*", "1-0", "0-1", "1/2-1/2"].includes(t)) {
      if (stack.length) throw new StudyError("invalid");
      finish();
      current = undefined;
      board = new Chess();
      tags.clear();
    } else {
      if (current.moves.length >= maxPlies) throw new StudyError("limit");
      const san = t.replace(/[?!]+$/, "").replace(/^0-0(-0)?/, (m) => m.replaceAll("0", "O"));
      try {
        play(board, san);
      } catch {
        throw new StudyError("invalid");
      }
      current.moves.push(san);
    }
  }
  if (stack.length || (!current && tags.size)) throw new StudyError("invalid");
  if (current) finish();
  if (!output.length) throw new StudyError("invalid");
  return output;
}

export function mergeBranches(existing: PersonalLine[], incoming: PersonalLine[]) {
  const identity = (l: PersonalLine) =>
    JSON.stringify([l.color, l.moves, l.marks, l.collection, l.stars ?? [], l.preferred ?? []]);
  const keys = new Set(existing.map(identity));
  const unique = incoming.filter((l) => {
    const key = identity(l);
    if (keys.has(key)) return false;
    keys.add(key);
    return true;
  });
  if (unique.length + existing.length > maxBranches) throw new StudyError("limit");
  return [...unique, ...existing];
}
