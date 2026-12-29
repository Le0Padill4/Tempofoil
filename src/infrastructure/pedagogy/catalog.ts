import type { CatalogPort } from "../../application/pedagogy/learning-engine.ts";
import { type AtlasLine, type Continuation, positionKey } from "../../domain/eco.ts";
import { text } from "../../domain/pedagogy/contracts.ts";
import { atlas, byId, continuations, identify, lookup } from "../eco.ts";

const named = (l: AtlasLine | undefined) => l && { id: l.id, name: text(l.name, l.nameEs) };
function describe(key: string, c: Continuation) {
  const line = c.lines[0];
  const ply = line.keys.findIndex((k, i) => k === key && line.moves[i] === c.san);
  return { name: named(lookup(line.fens[ply + 1]))?.name, flagged: !!line.warnings[ply] };
}
/** Read-only adapter over the existing catalog. It adds no opening data. */
export const catalogPort: CatalogPort = {
  lines: () => atlas,
  line: (id) => byId.get(id),
  at: (fen) => named(lookup(fen)),
  identify: (fens) => named(identify(fens)),
  replies: (fen) => {
    const key = positionKey(fen);
    return continuations(fen).map((c) => ({ san: c.san, lines: c.lines.length, ...describe(key, c) }));
  },
  book: (fen, san) => {
    const c = continuations(fen).find((x) => x.san === san);
    return c ? { known: true, ...describe(positionKey(fen), c) } : { known: false, flagged: false };
  },
};
