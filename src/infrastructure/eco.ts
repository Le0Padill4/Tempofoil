import { notation } from "../domain/notation.ts";
import { zaragoza, zaragozaExamples } from "../domain/zaragoza.ts";
import { localName } from "../domain/catalog-names.ts";
import { type Opening, type AtlasLine, type Continuation, openingIndex, positionKey } from "../domain/eco.ts";
import data from "./eco-data.json" with { type: "json" };
import engine from "../../catalog/engine.json" with { type: "json" };
const general = engine.general as unknown as Record<string, [number, string]>;
const flagged = engine.flagged as unknown as Record<string, [string, number, number]>;
const principal = engine.principal as Record<string, string[]>;
const current = engine.commit === data.commit;
export const totals = data.totals;
export const revision = data.commit;
const nodes = data.nodes as [number, string, string, string][];
const keys = nodes.map((n) => positionKey(n[3]));
const siblings = new Map<number, string[]>();
for (const [parent, san] of nodes) {
  const choices = siblings.get(parent) ?? [];
  choices.push(san);
  siblings.set(parent, choices);
}
export const atlas: AtlasLine[] = (data.rows as [string, string, string, string, number, number][]).map(
  ([id, eco, name, pgn, n, last]) => {
    const path = [last];
    for (let i = last; i > 0; ) {
      i = nodes[i][0];
      path.push(i);
    }
    path.reverse();
    const plies = path.slice(1);
    const nameEs = localName(name);
    const moves = plies.map((k) => nodes[k][1]);
    const weight = plies.length + moves.filter((m) => /[x+#]/.test(m)).length * 2;
    return {
      screen: engine.screen,
      verify: engine.verify,
      principal: current ? principal[engine.positions[last]] : [],
      recommendations: current ? path.map((i) => general[engine.positions[i]]) : [],
      warnings: current ? plies.map((i) => flagged[i]) : [],
      alternatives: plies.map((i) => siblings.get(nodes[i][0])?.find((m) => m !== nodes[i][1])),
      id,
      eco,
      name,
      pgn,
      nameEs,
      family: name.split(":")[0],
      familyEs: nameEs.split(":")[0],
      nodes: path,
      fens: path.map((k) => nodes[k][3]),
      keys: path.map((k) => keys[k]),
      fen: nodes[last][3],
      moves,
      uci: plies.map((k) => nodes[k][2]),
      difficulty: weight <= 7 ? 1 : weight <= 17 ? 2 : 3,
      source:
        "https://github.com/lichess-org/chess-openings/blob/" +
        revision +
        "/" +
        eco[0].toLowerCase() +
        ".tsv#L" +
        n,
    };
  },
);
export const catalog: Opening[] = atlas;
export const byId = new Map(atlas.map((line) => [line.id, line]));
export const examples = zaragozaExamples(byId.get(zaragoza));
export const lessonLine = (id: string) => byId.get(id) ?? examples.find((l) => l.id === id);
export const { lookup, identify } = openingIndex(atlas);
const edges = new Map<string, Map<string, Continuation>>();
const paths = new Map<string, AtlasLine[]>();
const prefix = new Map<string, AtlasLine[]>();
function index() {
  if (paths.size) return;
  for (const line of atlas) {
    let san = "";
    for (const [i, key] of line.keys.entries()) {
      const through = paths.get(key) ?? [];
      if (through.at(-1) !== line) through.push(line);
      paths.set(key, through);
      const desc = prefix.get(san) ?? [];
      desc.push(line);
      prefix.set(san, desc);
      const move = line.moves[i];
      if (!move) continue;
      const next = edges.get(key) ?? new Map<string, Continuation>();
      const edge = next.get(move) ?? { san: move, uci: line.uci[i], lines: [] };
      if (edge.lines.at(-1) !== line) edge.lines.push(line);
      next.set(move, edge);
      edges.set(key, next);
      san += (i ? " " : "") + move;
    }
  }
}
export function continuations(fen: string) {
  index();
  return [...(edges.get(positionKey(fen))?.values() ?? [])].sort((a, b) => b.lines.length - a.lines.length);
}
export function isBookMove(fen: string, san: string) {
  index();
  return !!edges.get(positionKey(fen))?.has(san);
}
export function through(fen: string) {
  index();
  return paths.get(positionKey(fen)) ?? [];
}
export function exact(moves: string[]) {
  index();
  return prefix.get(moves.join(" ")) ?? [];
}
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\d+\.{1,3}/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
function searchTerms(l: AtlasLine) {
  return [
    l.eco,
    l.name,
    l.nameEs,
    l.moves.join(" "),
    l.moves.map((s) => notation(s, "es")).join(" "),
    l.uci.join(" "),
  ]
    .map(normalize)
    .join("|");
}
export function matchesLine(line: AtlasLine, query: string) {
  return searchTerms(line).includes(normalize(query));
}
let terms: string[] | undefined;
export function searchCatalog(query: string) {
  const q = normalize(query);
  if (!q) return atlas;
  terms ??= atlas.map(searchTerms);
  const values = terms;
  return atlas.filter((_, i) => values[i].includes(q));
}
