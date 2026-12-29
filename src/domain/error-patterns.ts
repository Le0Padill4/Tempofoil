import { Chess, type Move } from "chess.js";
import type { Analysis, Assessment, Evaluation } from "./analysis";
import { expectedLoss, expectedScore, verifiedLine } from "./classification";
import { copy } from "./courses";
import { positionKey } from "./eco";
import { evidencePolicy, recurringErrorKey, supportedError, uniqueReports } from "./evidence";
import type { Game } from "./game";
import { sampleTime } from "./insights";
import { openingHistory, type Report } from "./learning";
import { patterns } from "./personalTactics";

export const concepts = {
  loose: copy("Leaving pieces undefended", "Dejas piezas sin defender"),
  mate: copy("Missing forced mate", "Omites un mate forzado"),
  threat: copy("Leaving a threat unanswered", "Dejas una amenaza sin responder"),
  fork: copy("Losing a piece to a fork", "Pierdes material en un ataque doble"),
  pin: copy("Missing a pin to the king", "Pasas por alto una clavada al rey"),
  skewer: copy("Missing a skewer", "Pasas por alto una enfilada"),
  queen: copy("The queen comes out and loses a tempo", "La dama sale y pierde un tiempo"),
  castle: copy("Delaying a safe castle", "Retrasas un enroque seguro"),
  repeat: copy("Moving one piece twice", "Mueves la misma pieza dos veces"),
  center: copy("Leaving the center to the opponent", "Cedes el centro al rival"),
  develop: copy("Missing a chance to develop", "Dejas una pieza sin desarrollar"),
  pawn: copy("A pawn push allows check", "Un avance de peón permite un jaque"),
  safety: copy("Allowing mate in one", "Permites mate en una"),
  tactic: copy("Missing a winning tactic", "Omites una táctica ganadora"),
  exchange: copy("Exchanging at a loss", "Cambias y pierdes material"),
  opening: copy("Missing a book alternative", "Pasas por alto una opción teórica"),
};
export type Concept = keyof typeof concepts;
const home = (m: Move) => (m.color === "w" ? "1" : "8");
const quiet = (m: Move) => !m.captured && !m.promotion && !/[+#]$/.test(m.san);
const central = (m: Move) => m.piece === "p" && ["d4", "e4", "d5", "e5"].includes(m.to);
const isCheck = (m?: Move) => !!m && /[+#]$/.test(m.san);
const minor = (m: Move) => m.piece === "n" || m.piece === "b";
const develops = (m: Move) => minor(m) && m.from[1] === home(m) && m.to[1] !== home(m);

function strategic(tags: Set<Concept>, m: Assessment, pv: Move[], played: Move[], last?: Assessment) {
  const [move, reply, follow] = played;
  const [better, counter] = pv;
  const before = new Chess(move.before);
  if (!reply || before.isCheck() || !quiet(move) || m.book) return;
  // A sparse custom starting position can still carry legal castling rights.
  // The concrete king-safety comparison applies even outside the opening.
  const opening = m.phase === "opening" && m.ply <= 20;
  if (!opening && !better.san.startsWith("O-O")) return;
  // A check immediately after castling or a losing evaluation is not evidence of safety.
  if (
    better.san.startsWith("O-O") &&
    counter &&
    !isCheck(counter) &&
    isCheck(reply) &&
    !new Chess(better.after).moves().some((san) => /[+#]$/.test(san))
  )
    tags.add("castle");
  if (move.piece === "p" && isCheck(reply) && counter && !isCheck(counter)) tags.add("pawn");
  if (!opening || m.ply > 16 || before.isAttacked(move.from, reply.color)) return;
  if (central(better) && central(reply) && !central(move) && !before.get(reply.to) && better.to === reply.to)
    tags.add("center");
  if (!develops(better) || !quiet(better)) return;
  // A quiet alternative is needed. Reject forced retreats, justified checks,
  // captures, book moves and immediate attacks by the moved piece.
  const after = new Chess(move.after);
  if (
    after
      .board()
      .flat()
      .some(
        (p) =>
          p &&
          p.color === reply.color &&
          p.type !== "p" &&
          after.attackers(p.square, m.color).includes(move.to),
      )
  )
    return;
  if (
    move.piece === "q" &&
    move.from === "d" + home(move) &&
    develops(reply) &&
    !reply.captured &&
    new Chess(reply.after).attackers(move.to, reply.color).includes(reply.to) &&
    follow?.from === move.to &&
    quiet(follow)
  )
    tags.add("queen");
  if (minor(move) && last?.color === m.color && last.uci.slice(2, 4) === move.from) tags.add("repeat");
  if (
    tags.has("queen") ||
    tags.has("repeat") ||
    (move.piece === "p" && "ah".includes(move.from[0]) && develops(reply))
  )
    tags.add("develop");
}

export function detectConcepts(m: Assessment, root: Evaluation, last?: Assessment, book?: Book) {
  const tags = new Set<Concept>();
  const top = root.lines[0];
  if (
    !top ||
    !m.checked ||
    !m.played ||
    !m.playedPV ||
    m.depth < 8 ||
    root.depth !== m.depth ||
    top.san !== m.best ||
    !m.solutions.includes(m.best) ||
    m.solutions.includes(m.san) ||
    !["major", "mistake", "slip"].includes(m.grade) ||
    expectedLoss(top, m.played, m.color) < 0.05
  )
    return tags;
  const pv = verifiedLine(m.fen, top.pv);
  const played = verifiedLine(m.fen, m.playedPV);
  const [move, reply, , punish] = played;
  const best = pv[0];
  if (
    !best ||
    best.lan !== top.uci ||
    best.san !== m.best ||
    !move ||
    move.color !== m.color ||
    move.lan !== m.uci ||
    move.san !== m.san
  )
    return tags;
  const motifs = patterns(pv, played);
  const winning = expectedScore(top, m.color);
  if (top.mate !== undefined && winning === 1 && pv.at(-1)?.san.endsWith("#") && pv.at(-1)?.color === m.color)
    tags.add("mate");
  // The verified continuation must leave a net deficit. Recapturing on
  // the same square belongs to exchange analysis, not hanging pieces.
  const deficit = (m.materialSwing ?? 0) <= -2;
  const loose =
    deficit &&
    (!move.captured || move.to !== reply?.to) &&
    reply?.captured &&
    reply.captured !== "p" &&
    !new Chess(reply.after).isAttacked(reply.to, m.color);
  if (loose) tags.add("loose");
  if (reply?.san.endsWith("#")) tags.add("safety");
  if (
    loose &&
    reply.to !== move.to &&
    new Chess(move.before).attackers(reply.to, reply.color).includes(reply.from)
  )
    tags.add("threat");
  if (
    deficit &&
    reply &&
    punish?.captured &&
    punish.captured !== "p" &&
    punish.from === reply.to &&
    patterns([reply], []).has("fork") &&
    new Chess(reply.after).attackers(punish.to, reply.color).includes(reply.to)
  )
    tags.add("fork");
  if (deficit && motifs.has("exchange")) tags.add("exchange");
  if (motifs.has("pin")) tags.add("pin");
  if (motifs.has("skewer")) tags.add("skewer");
  if (
    winning >= 0.9 &&
    expectedScore(m.played, m.color) < 0.75 &&
    (tags.has("mate") ||
      tags.has("pin") ||
      tags.has("skewer") ||
      motifs.has("fork") ||
      (best.captured && best.captured !== "p"))
  )
    tags.add("tactic");
  if (winning >= 0.45 && expectedLoss(top, m.played, m.color) >= 0.1) strategic(tags, m, pv, played, last);
  if (m.phase === "opening" && m.book === false && book?.(m.fen, m.best) && !book(m.fen, m.san))
    tags.add("opening");
  return tags;
}

type Example = { game: Game; m: Assessment };
type Hit = Example & { tags: Set<Concept> };
type Book = (fen: string, san: string) => boolean;
const cache = new WeakMap<Analysis, { book: Book; values: Map<number, Set<Concept>> }>();
function examples(row: Report, data: Analysis, book: Book): Hit[] {
  const existing = cache.get(data);
  const memo = existing?.book === book ? existing.values : new Map<number, Set<Concept>>();
  cache.set(data, { book, values: memo });
  const result: Hit[] = [];
  for (const m of data.moves) {
    if (!supportedError(row, m)) continue;
    const root = data.positions[m.ply - 1];
    let tags = memo.get(m.ply);
    if (!tags) {
      tags = root && m.checked ? detectConcepts(m, root, data.moves[m.ply - 3], book) : new Set<Concept>();
      memo.set(m.ply, tags);
    }
    result.push({ m, game: row.game, tags });
  }
  return result;
}

export function recurringPatterns(
  rows: Report[],
  analyses: Record<string, Analysis>,
  book: Book,
  familyAt?: (fen: string) => string | undefined,
) {
  const sample = uniqueReports(rows).filter(({ game }) => analyses[game.id]);
  const dated = sample
    .filter(({ game }) => sampleTime(game) > 0 && game.confidence !== "conflict")
    .sort((a, b) => sampleTime(b.game) - sampleTime(a.game));
  const cut = Math.floor(dated.length / 2);
  const compare = cut >= 5 && sampleTime(dated[cut - 1].game) !== sampleTime(dated[cut].game);
  type Group = { concept?: Concept; family?: string; hits: Map<string, Hit>; alternatives: Hit[] };
  const groups = new Map<string, Group>();
  function add(key: string, hit: Hit, concept?: Concept, family?: string) {
    const bucket: Group = groups.get(key) ?? {
      concept,
      family,
      hits: new Map<string, Hit>(),
      alternatives: [],
    };
    const old = bucket.hits.get(hit.game.id);
    if (old && concept) bucket.alternatives.push(hit.m.loss > old.m.loss ? old : hit);
    if (!old || hit.m.loss > old.m.loss) bucket.hits.set(hit.game.id, hit);
    groups.set(key, bucket);
  }
  for (const row of sample) {
    for (const hit of examples(row, analyses[row.game.id], book)) {
      add(recurringErrorKey(hit.m), hit);
      for (const tag of hit.tags) {
        if (tag === "opening") {
          // A later transposition must not name a family before it was reached.
          const family =
            familyAt?.(hit.m.fen) ??
            openingHistory(row.game)
              .slice(0, hit.m.ply - 1)
              .reverse()
              .map((m) => familyAt?.(m.before))
              .find(Boolean);
          if (family) add("opening|" + family, hit, tag, family);
        } else add(tag, hit, tag);
      }
    }
  }
  const patterns = [...groups]
    .flatMap(([key, { hits, concept, family, alternatives }]) => {
      if (hits.size < evidencePolicy.recurringGames) return [];
      // Keep one representative per game. If all costliest instances came
      // from a single position, retain one different example when available.
      if (
        concept &&
        alternatives.length &&
        new Set([...hits.values()].map((h) => positionKey(h.m.fen))).size === 1
      ) {
        const alternate = alternatives.find(
          (h) => positionKey(h.m.fen) !== positionKey(hits.get(h.game.id)?.m.fen ?? h.m.fen),
        );
        if (alternate) hits.set(alternate.game.id, alternate);
      }
      const items = [...hits.values()].sort((a, b) => sampleTime(b.game) - sampleTime(a.game));
      const positions = new Set(items.map(({ m }) => positionKey(m.fen))).size;
      if (concept && positions < 2) return [];
      const rate = (list: Report[]) => ({
        n: list.filter(({ game }) => hits.has(game.id)).length,
        total: list.length,
      });
      const change = compare ? { before: rate(dated.slice(cut)), now: rate(dated.slice(0, cut)) } : undefined;
      const mean =
        items.reduce((sum, { m }) => sum + (m.expectedLoss ?? m.loss / 100) * 100, 0) / items.length;
      const verified = items.every(({ m }) => m.checked && m.depth >= 8);
      return [{ key, concept, family, items, positions, mean, verified, change }];
    })
    .sort((a, b) => b.items.length - a.items.length || b.mean - a.mean);
  return {
    sample: sample.length,
    exact: patterns.filter((p) => !p.concept),
    thematic: patterns.filter((p) => p.concept),
  };
}
export type Recurrence = ReturnType<typeof recurringPatterns>["exact"][number];
