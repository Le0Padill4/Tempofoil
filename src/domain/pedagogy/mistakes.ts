import { Chess, type Color, type Move, type Square } from "chess.js";
import { positionKey } from "../eco.ts";
import {
  captureResult,
  castled,
  castlingRights,
  kingOf,
  legalMove,
  matingMoves,
  minorsAtHome,
  other,
  replayLine,
  ringPressure,
  vulnerable,
} from "./board.ts";
import { type ChessEvidence, type Text, text, unique } from "./contracts.ts";
import { lineMotifs, threats } from "./motifs.ts";
import { centerControl, files, pawnStructure } from "./structure.ts";
import { at, localized, worth } from "./words.ts";

export const mistakePatterns = [
  "hanging-piece",
  "missed-mate",
  "missed-tactic",
  "ignored-threat",
  "early-queen",
  "repeated-move",
  "delayed-king-safety",
  "weak-center",
  "neglected-development",
  "pawn-weakness",
  "poor-exchange",
  "defensive-error",
  "endgame-conversion",
] as const;
export type MistakePattern = (typeof mistakePatterns)[number];

/** Per-move evidence. It is the subset of an existing `Assessment` the detectors need. */
export type MoveEvidence = {
  ply: number;
  best?: string;
  bestPV?: string[];
  playedPV?: string[];
  expectedLoss?: number;
  depth: number;
  /** White-perspective centipawns before the move. */
  cp?: number;
  playedCp?: number;
};
export type GameRecord = {
  id: string;
  color: Color;
  fen: string;
  moves: string[];
  evidence?: MoveEvidence[];
};
export type Finding = {
  pattern: MistakePattern;
  gameId: string;
  ply: number;
  fen: string;
  san: string;
  confidence: number;
  conceptId: string;
  squares: Square[];
  explanation: Text;
  evidence: ChessEvidence[];
  loss?: number;
};
export const detectionPolicy = { report: 0.7, minDepth: 8, inaccuracy: 0.05, mistake: 0.1 } as const;

type Context = {
  game: GameRecord;
  moves: Move[];
  ply: number;
  move: Move;
  before: Chess;
  after: Chess;
  next?: Move;
  info?: MoveEvidence;
  /** Verified loss, or undefined when the search is missing or too shallow. */
  loss?: number;
};
type Hit = { confidence: number; squares?: Square[]; text: Text; evidence?: ChessEvidence[] };
type Detector = { pattern: MistakePattern; conceptId: string; run: (c: Context) => Hit | undefined };
const number = (ply: number) => Math.floor(ply / 2) + 1;
const own = (c: Context) => c.moves.slice(0, c.ply).filter((m) => m.color === c.move.color);
const forced = (c: Context) => c.before.moves().length === 1;
const engineAgrees = (c: Context) => c.info?.best === c.move.san;
const cpFor = (cp: number | undefined, color: Color) =>
  cp === undefined ? undefined : color === "w" ? cp : -cp;

/**
 * Principles are never rules here. Every positional detector needs a measured
 * loss, and every detector stays silent when the engine chose the same move.
 */
export const detectors: readonly Detector[] = [
  {
    pattern: "missed-mate",
    conceptId: "mating-patterns",
    run(c) {
      if (c.after.isCheckmate()) return;
      const mates = matingMoves(c.before);
      if (!mates.length) return;
      return {
        confidence: 1,
        squares: [mates[0].to],
        text: text(
          `On move ${number(c.ply)} you had mate in one with ${mates[0].san}.`,
          `En la jugada ${number(c.ply)} tenías mate en una con ${mates[0].san}.`,
        ),
        evidence: [
          { source: "board", fact: "mate-in-one-available", fen: c.move.before, line: [mates[0].san] },
        ],
      };
    },
  },
  {
    pattern: "ignored-threat",
    conceptId: "checks-captures-threats",
    run(c) {
      if (forced(c) || c.before.inCheck()) return;
      const them = other(c.move.color);
      const reply = matingMoves(c.after)[0];
      // Cheap checks first: most moves of a game stop here.
      if (!reply && (c.loss ?? 0) < detectionPolicy.mistake) return;
      const danger = threats(c.move.before, them);
      if (reply) {
        const avoidable = c.before
          .moves({ verbose: true })
          .some((m) => !matingMoves(new Chess(m.after)).length);
        if (!avoidable || !danger.some((t) => t.kind === "mate")) return;
        return {
          confidence: 1,
          squares: [reply.to],
          text: text(
            `Your opponent was already threatening mate and ${c.move.san} did not stop ${reply.san}.`,
            `Tu rival ya amenazaba mate y ${c.move.san} no evitó ${reply.san}.`,
          ),
          evidence: [
            {
              source: "board",
              fact: "allows-mate-in-one",
              fen: c.move.before,
              line: [c.move.san, reply.san],
            },
          ],
        };
      }
      const same = danger.find(
        (t) =>
          t.gain >= 3 &&
          t.move.captured &&
          c.after.get(t.move.to)?.color === c.move.color &&
          t.move.to !== c.move.to &&
          threats(c.move.after, them).some((n) => n.move.to === t.move.to && n.gain >= 3),
      );
      if (!same?.move.captured) return;
      return {
        confidence: c.next?.to === same.move.to ? 0.95 : 0.85,
        squares: [same.move.to],
        text: text(
          `${at(same.move.captured, same.move.to).en.replace(/^t/, "T")} was already attacked and ${c.move.san} left it there.`,
          `Tu rival ya atacaba ${at(same.move.captured, same.move.to).es} y ${c.move.san} no resolvió la amenaza.`,
        ),
      };
    },
  },
  {
    pattern: "hanging-piece",
    conceptId: "piece-safety",
    run(c) {
      if (c.loss === undefined ? !c.next?.captured : c.loss < detectionPolicy.mistake) return;
      if (forced(c) || engineAgrees(c)) return;
      const already = new Set(vulnerable(c.before, c.move.color).map((u) => u.square));
      const lost = vulnerable(c.after, c.move.color).find(
        (u) =>
          u.type !== "p" &&
          u.type !== "k" &&
          u.loss >= 2 &&
          (u.square === c.move.to || !already.has(u.square)),
      );
      if (!lost) return;
      const won = c.move.captured ? worth[c.move.captured] : 0;
      if (won >= lost.loss) return;
      const taken = c.next?.to === lost.square && !!c.next.captured;
      if (c.loss === undefined) {
        // Without a search only a capture that was really played and never recovered counts.
        const answer = c.moves[c.ply + 2];
        const back = answer?.captured ? worth[answer.captured] : 0;
        if (!taken || !answer || back + won >= lost.loss) return;
        return {
          confidence: 0.75,
          squares: [lost.square],
          text: text(
            `${c.move.san} left ${at(lost.type, lost.square).en} unprotected and your opponent took it.`,
            `${c.move.san} dejó sin defensa ${at(lost.type, lost.square).es} y tu rival la capturó.`.replace(
              /(el (?:alfil|caballo) de \w\d y tu rival) la/,
              "$1 lo",
            ),
          ),
        };
      }
      return {
        confidence: taken ? 0.95 : 0.88,
        squares: [lost.square, lost.by],
        text: text(
          `After ${c.move.san}, ${at(lost.type, lost.square).en} could be captured from ${lost.by}.`,
          `Tras ${c.move.san} se podía capturar ${at(lost.type, lost.square).es} desde ${lost.by}.`,
        ),
      };
    },
  },
  {
    pattern: "missed-tactic",
    conceptId: "checks-captures-threats",
    run(c) {
      const { best, bestPV } = c.info ?? {};
      if (!best || best === c.move.san || (c.loss ?? 0) < detectionPolicy.mistake) return;
      if (matingMoves(c.before).length) return;
      const pv = bestPV?.[0] === best && replayLine(c.move.before, bestPV) ? bestPV : [best];
      const motif = lineMotifs(c.move.before, pv.slice(0, 5)).find(
        (m) => m.ply === 0 && m.id !== "hanging-piece",
      );
      const m = legalMove(c.move.before, best);
      if (!m) return;
      const free = !!m.captured && captureResult(m) >= 2;
      if (!motif && !free) return;
      return {
        confidence: 0.85,
        squares: motif?.squares ?? [m.to],
        text: text(
          `On move ${number(c.ply)} you missed ${best}, which ${free ? "won material" : "created a double purpose"}.`,
          `En la jugada ${number(c.ply)} dejaste pasar ${best}, que ${free ? "ganaba material" : "creaba una amenaza táctica"}.`,
        ),
        evidence: [
          {
            source: "engine",
            fact: motif?.id ?? "free-capture",
            fen: c.move.before,
            line: pv,
            depth: c.info?.depth,
          },
        ],
      };
    },
  },
  {
    pattern: "poor-exchange",
    conceptId: "exchange-decisions",
    run(c) {
      if (!c.move.captured || forced(c) || engineAgrees(c) || c.after.inCheck()) return;
      const result = captureResult(c.move);
      if (result >= 0 || (c.loss ?? 0) < detectionPolicy.inaccuracy) return;
      return {
        confidence: 0.85,
        squares: [c.move.to],
        text: text(
          `The exchange on ${c.move.to} costs you ${-result} points of material once every capture is counted.`,
          `El cambio en ${c.move.to} te cuesta ${-result} puntos de material al contar todas las capturas.`,
        ),
      };
    },
  },
  {
    pattern: "early-queen",
    conceptId: "development-tempo",
    run(c) {
      if (c.move.piece !== "q" || number(c.ply) > 10 || forced(c) || engineAgrees(c)) return;
      if (c.move.captured || c.after.inCheck() || (c.loss ?? 0) < 0.03) return;
      if (minorsAtHome(c.after, c.move.color).length < 3) return;
      // The cost must be real: an enemy developing move attacks the queen and it has to move again.
      const reply = c.next;
      const again = c.moves[c.ply + 2];
      if (!reply || !["n", "b", "p"].includes(reply.piece) || again?.piece !== "q" || again.captured) return;
      const chased = new Chess(reply.after).attackers(c.move.to, reply.color).includes(reply.to);
      if (!chased) return;
      return {
        confidence: 0.8,
        squares: [c.move.to, reply.to],
        text: text(
          `The queen went out to ${c.move.to} with three or more pieces at home and ${reply.san} gained time by attacking it.`,
          `La dama salió a ${c.move.to} con tres o más piezas sin desarrollar y ${reply.san} ganó un tiempo al atacarla.`,
        ),
      };
    },
  },
  {
    pattern: "repeated-move",
    conceptId: "development-tempo",
    run(c) {
      if (number(c.ply) > 10 || forced(c) || engineAgrees(c) || ["p", "k"].includes(c.move.piece)) return;
      if (
        c.move.captured ||
        c.after.inCheck() ||
        c.before.inCheck() ||
        (c.loss ?? 0) < detectionPolicy.inaccuracy
      )
        return;
      const earlier = own(c).findLast((m) => m.to === c.move.from && m.piece === c.move.piece);
      if (!earlier || c.before.isAttacked(c.move.from, other(c.move.color))) return;
      const home = minorsAtHome(c.after, c.move.color);
      if (
        home.length < 2 ||
        threats(c.move.after, c.move.color).length > threats(c.move.before, c.move.color).length
      )
        return;
      return {
        confidence: 0.75,
        squares: [c.move.from, c.move.to],
        text: text(
          `You moved the piece on ${c.move.from} again without being attacked while ${home.length} minor pieces were waiting.`,
          `Volviste a mover la pieza de ${c.move.from} sin que la atacaran mientras ${home.length} piezas menores esperaban.`,
        ),
      };
    },
  },
  {
    pattern: "neglected-development",
    conceptId: "piece-development",
    run(c) {
      if (number(c.ply) !== 10) return;
      const mine = minorsAtHome(c.after, c.move.color).length;
      const theirs = minorsAtHome(c.after, other(c.move.color)).length;
      const cp = cpFor(c.info?.playedCp, c.move.color);
      if (mine < 3 || theirs > 1 || cp === undefined || cp > -80) return;
      return {
        confidence: 0.8,
        squares: minorsAtHome(c.after, c.move.color),
        text: text(
          `At move 10 you still had ${mine} minor pieces at home against ${theirs} for your opponent, in a worse position.`,
          `En la jugada 10 tenías ${mine} piezas menores sin desarrollar frente a ${theirs} de tu rival, en una posición peor.`,
        ),
      };
    },
  },
  {
    pattern: "delayed-king-safety",
    conceptId: "king-safety",
    run(c) {
      const us = c.move.color;
      if (number(c.ply) < 8 || number(c.ply) > 20 || castled(c.before, us) || engineAgrees(c)) return;
      if ((c.loss ?? 0) < detectionPolicy.mistake || !castlingRights(c.before, us)) return;
      const couldCastle = own(c).filter((m) =>
        new Chess(m.before).moves().some((s) => s.startsWith("O-O")),
      ).length;
      const king = kingOf(c.after, us);
      const exposed = files(c.after).open.includes(king[0]) || ringPressure(c.after, us) >= 3;
      const pv = c.info?.playedPV ? replayLine(c.move.before, c.info.playedPV) : undefined;
      const attacked = pv?.slice(1, 4).some((m) => m.color !== us && m.san.includes("+"));
      if (couldCastle < 3 || !exposed || !attacked || ["g", "c"].includes(king[0])) return;
      return {
        confidence: 0.8,
        squares: [king],
        text: text(
          `You could castle for ${couldCastle} turns. With the king still on ${king}, ${c.move.san} allowed checks.`,
          `Pudiste enrocar durante ${couldCastle} turnos. Con el rey aún en ${king}, ${c.move.san} permitió jaques.`,
        ),
      };
    },
  },
  {
    pattern: "weak-center",
    conceptId: "center-control",
    run(c) {
      if (number(c.ply) !== 9) return;
      const mine = centerControl(c.after, c.move.color);
      const theirs = centerControl(c.after, other(c.move.color));
      const pawns = c.after
        .findPiece({ type: "p", color: c.move.color })
        .some((s) => ["d4", "e4", "d5", "e5", "c4", "c5"].includes(s));
      const cp = cpFor(c.info?.playedCp, c.move.color);
      if (pawns || theirs - mine < 4 || cp === undefined || cp > -70) return;
      return {
        confidence: 0.75,
        squares: ["d4", "e4", "d5", "e5"],
        text: text(
          "After nine moves no pawn of yours fought for the center and your opponent controlled it.",
          "Tras nueve jugadas ningún peón tuyo disputaba el centro y tu rival lo controlaba.",
        ),
      };
    },
  },
  {
    pattern: "pawn-weakness",
    conceptId: "isolated-pawns",
    run(c) {
      if (c.move.piece !== "p" || forced(c) || engineAgrees(c) || (c.loss ?? 0) < detectionPolicy.inaccuracy)
        return;
      const was = pawnStructure(c.before, c.move.color);
      const now = pawnStructure(c.after, c.move.color);
      const weak = [...now.isolated, ...now.backward].filter(
        (s) => ![...was.isolated, ...was.backward].includes(s),
      );
      const target = weak.find((s) => c.after.isAttacked(s, other(c.move.color)));
      if (!target || c.move.captured || now.passed.includes(target)) return;
      return {
        confidence: 0.72,
        squares: [target],
        text: text(
          `${c.move.san} left the pawn on ${target} without pawn support while it was under attack.`,
          `${c.move.san} dejó el peón de ${target} sin apoyo de otros peones y bajo ataque.`,
        ),
      };
    },
  },
  {
    pattern: "defensive-error",
    conceptId: "defensive-resources",
    run(c) {
      if (forced(c) || engineAgrees(c) || (c.loss ?? 0) < detectionPolicy.mistake) return;
      const cp = cpFor(c.info?.cp, c.move.color);
      if (cp === undefined || cp < -150 || cp > 60) return;
      const pressed =
        c.before.inCheck() || threats(c.move.before, other(c.move.color)).some((t) => t.gain >= 3);
      if (!pressed || !c.info?.best) return;
      return {
        confidence: 0.8,
        squares: [c.move.to],
        text: text(
          `You were under pressure and the position could still be held. ${c.info.best} was the defense.`,
          `Estabas bajo presión y la posición aún se sostenía. La defensa era ${c.info.best}.`,
        ),
        evidence: [
          {
            source: "engine",
            fact: "best-defense",
            fen: c.move.before,
            line: c.info.bestPV ?? [c.info.best],
            depth: c.info.depth,
          },
        ],
      };
    },
  },
  {
    pattern: "endgame-conversion",
    conceptId: "conversion",
    run(c) {
      if (forced(c) || engineAgrees(c) || (c.loss ?? 0) < detectionPolicy.mistake) return;
      const heavy = [...c.move.before.split(" ")[0].toLowerCase()].reduce(
        (n, x) => n + (x === "q" ? 9 : x === "r" ? 5 : x === "b" || x === "n" ? 3 : 0),
        0,
      );
      const was = cpFor(c.info?.cp, c.move.color),
        now = cpFor(c.info?.playedCp, c.move.color);
      if (heavy > 20 || was === undefined || now === undefined || was < 250 || now > 120) return;
      return {
        confidence: 0.9,
        squares: [c.move.to],
        text: text(
          `The endgame was winning before ${c.move.san}, which let most of the advantage go.`,
          `El final estaba ganado antes de ${c.move.san}, que dejó escapar casi toda la ventaja.`,
        ),
      };
    },
  },
];

const cache = new WeakMap<GameRecord, { key: string; findings: Finding[] }>();
/** All supported findings of one game for the player's side, one per ply and pattern. */
export function detectInGame(game: GameRecord, minimum: number = detectionPolicy.report): Finding[] {
  // Scanning a game is slow, and the profile, the plan and the coach ask for the same one.
  const key = JSON.stringify([game.id, game.color, game.fen, game.moves, game.evidence]);
  let known = cache.get(game);
  if (known?.key !== key) {
    known = { key, findings: scanGame(game) };
    cache.set(game, known);
  }
  return known.findings.filter((f) => f.confidence >= minimum);
}
function scanGame(game: GameRecord): Finding[] {
  const moves = replayLine(game.fen, game.moves);
  if (!moves) return [];
  const info = new Map(game.evidence?.map((e) => [e.ply, e]));
  const out: Finding[] = [];
  for (const [ply, move] of moves.entries()) {
    if (move.color !== game.color) continue;
    const e = info.get(ply);
    const deep = !!e && e.depth >= detectionPolicy.minDepth;
    const c: Context = {
      game,
      moves,
      ply,
      move,
      before: new Chess(move.before),
      after: new Chess(move.after),
      next: moves[ply + 1],
      info: deep ? e : undefined,
      loss: deep ? e.expectedLoss : undefined,
    };
    for (const d of detectors) {
      const hit = d.run(c);
      if (!hit) continue;
      out.push({
        pattern: d.pattern,
        gameId: game.id,
        ply,
        fen: move.before,
        san: move.san,
        confidence: hit.confidence,
        conceptId: d.conceptId,
        squares: hit.squares ?? [move.to],
        explanation: localized(hit.text),
        loss: c.loss,
        evidence: [
          ...(hit.evidence ?? [
            { source: "board" as const, fact: d.pattern, fen: move.before, line: [move.san] },
          ]),
          ...(c.loss === undefined
            ? []
            : [
                {
                  source: "engine" as const,
                  fact: "expected-loss",
                  fen: move.before,
                  line: [move.san],
                  depth: e?.depth,
                  value: c.loss,
                },
              ]),
        ],
      });
    }
  }
  return out;
}

export type RecurringTheme = {
  pattern: MistakePattern;
  conceptId: string;
  games: number;
  findings: Finding[];
  /** Below three games the sample is a coincidence as easily as a habit. */
  sample: "small" | "recurring";
};
export type RecurringMove = { key: string; san: string; gameIds: string[]; findings: Finding[] };
/** Themes group different positions. Exact repeats need the same position and move. */
export function detectMistakePatterns(games: readonly GameRecord[], minimum?: number) {
  const seen = new Map(games.map((g) => [g.id, g]));
  const findings = [...seen.values()].flatMap((g) => detectInGame(g, minimum));
  const themes = mistakePatterns
    .map((pattern): RecurringTheme => {
      const hits = findings.filter((f) => f.pattern === pattern);
      const count = unique(hits.map((f) => f.gameId)).length;
      return {
        pattern,
        conceptId: detectors.find((d) => d.pattern === pattern)?.conceptId ?? "piece-safety",
        games: count,
        findings: hits,
        sample: count >= 3 ? "recurring" : "small",
      };
    })
    .filter((t) => t.findings.length)
    .sort((l, r) => r.games - l.games || r.findings.length - l.findings.length);
  const exact = new Map<string, RecurringMove>();
  for (const f of findings) {
    const key = positionKey(f.fen);
    const id = key + " " + f.san;
    const item = exact.get(id) ?? { key, san: f.san, gameIds: [], findings: [] };
    if (!item.gameIds.includes(f.gameId)) item.gameIds.push(f.gameId);
    item.findings.push(f);
    exact.set(id, item);
  }
  return {
    games: seen.size,
    findings,
    themes,
    repeatedMoves: [...exact.values()].filter((e) => e.gameIds.length >= 2),
  };
}
