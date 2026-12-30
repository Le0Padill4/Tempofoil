import { Chess, type Color, type Square } from "chess.js";
import { expectedLoss } from "../classification.ts";
import {
  castlingRights,
  exchange,
  kingOf,
  legalMove,
  matingMoves,
  minorsAtHome,
  mobility,
  other,
  replayLine,
  units,
  vulnerable,
} from "./board.ts";
import { compareMoves } from "./compare.ts";
import type { Concept } from "./concept.ts";
import {
  type ChessEvidence,
  type Confidence,
  type EducationalArrow,
  type EngineEvidence,
  type EngineLine,
  joinText,
  type Text,
  text,
  unique,
  usableEngine,
} from "./contracts.ts";
import { explainLegalMove, movePoints } from "./explain.ts";
import type { LevelProfile } from "./level.ts";
import type { Finding } from "./mistakes.ts";
import { lineMotifs, threats } from "./motifs.ts";
import type { OpeningProfile } from "./opening.ts";
import { files, namedStructures, outposts, pawnBreaks, pawnStructure } from "./structure.ts";
import { at, localized, squareList, worth } from "./words.ts";

export const coachIntents = [
  "why-better",
  "what-if",
  "threat",
  "plan",
  "improve-piece",
  "lost-material",
  "important-squares",
  "alternatives",
  "sacrifice",
  "simpler",
  "next",
] as const;
export type CoachIntent = (typeof coachIntents)[number];

export type CoachContext = {
  /** Position being discussed, before `move` when a move is given. */
  fen: string;
  /** SAN moves already played from `startFen`. */
  history?: string[];
  startFen?: string;
  /** Move under discussion and, for comparisons, the user's hypothetical one. */
  move?: string;
  other?: string;
  opening?: string;
  profile?: OpeningProfile;
  level: LevelProfile;
  /** Side the student plays. Defaults to the side to move. */
  student?: Color;
  objective?: Text;
  engine?: EngineEvidence;
  /** Searches restricted to moves missing from the main one, at a comparable depth. */
  extraLines?: EngineLine[];
  findings?: readonly Finding[];
  concepts?: readonly Concept[];
  /** Concepts explained earlier in this conversation, so their definition is not repeated. */
  discussed?: readonly string[];
  /** Previous answer, used by "explain it more simply". */
  previous?: CoachAnswer;
};
export type CoachAnswer = {
  intent: CoachIntent | "unknown";
  short: Text;
  detailed: Text;
  conceptIds: string[];
  squares: Square[];
  arrows: EducationalArrow[];
  /** Replayable SAN line from `fen`. */
  continuation: string[];
  fen: string;
  evidence: ChessEvidence[];
  /** Strategic reading, kept apart from the tactical evidence. */
  interpretation?: Text;
  confidence: Confidence;
  followUp?: { intent: CoachIntent; text: Text };
  source: "local" | "provider";
};

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const rules: [CoachIntent, RegExp][] = [
  ["simpler", /mas (sencill|simple|facil)|no (lo )?entiend|simpler|easier|don'?t understand/],
  ["sacrifice", /sacrific/],
  ["what-if", /(que|q) (pasa|ocurre|sucede) si|y si|what (if|happens)/],
  ["threat", /amenaza|que quiere (mi|el) rival|threat/],
  ["lost-material", /perdi|perder material|lose|lost/],
  ["improve-piece", /(que|cual) pieza|mejorar|peor pieza|which piece|improve/],
  ["important-squares", /casilla|square/],
  ["alternatives", /otra(s)? (jugada|opcion|alternativa)|alternativa|another|alternative|other move/],
  ["why-better", /por que|porque|why/],
  ["plan", /plan|idea|estrategia|strategy/],
  ["next", /despues|ahora|siguiente|deberia|next|should/],
];
/** Rule-based reading of a question. Undefined means the UI should offer the listed intents. */
export function readIntent(question: string): CoachIntent | undefined {
  const q = plain(question);
  return rules.find(([, r]) => r.test(q))?.[0];
}
/** First move written in the question that is legal here, in English or Spanish notation. */
export function readMove(question: string, fen: string): string | undefined {
  const moves = new Chess(fen).moves({ verbose: true });
  const es: Record<string, string> = { R: "K", D: "Q", T: "R", A: "B", C: "N" };
  for (const raw of question.match(
    /(?:0-0-0|0-0|O-O-O|O-O|[KQRBNDTAC]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBNDTAC])?)[+#]?/g,
  ) ?? []) {
    const token = raw.replaceAll("0", "O").replace(/[+#]/g, "");
    const swap = token.replace(/^[RDTAC](?=[a-h1-8x])|(?<==)[DTAC]/g, (c) => es[c] ?? c);
    // "R" is a rook in English and a king in Spanish: prefer the reading that is legal.
    for (const s of [swap, token]) {
      const m = moves.find((x) => x.san.replace(/[+#]/g, "") === s || x.lan === s);
      if (m) return m.san;
    }
  }
}

type Draft = Omit<
  CoachAnswer,
  | "source"
  | "fen"
  | "intent"
  | "short"
  | "detailed"
  | "conceptIds"
  | "squares"
  | "arrows"
  | "continuation"
  | "evidence"
> &
  Partial<Pick<CoachAnswer, "conceptIds" | "squares" | "arrows" | "continuation" | "evidence" | "fen">> & {
    parts: (Text | undefined)[];
  };

const bestLine = (c: CoachContext) => (c.engine?.fen === c.fen ? c.engine.lines[0] : undefined);
const engineNote = (c: CoachContext, line?: string[]): ChessEvidence[] =>
  c.engine && line
    ? [{ source: "engine", fact: "principal-line", fen: c.fen, line, depth: c.engine.depth }]
    : [];
const noEngine = text(
  "This question needs an engine analysis of the position, and there is none yet. Analyze it and ask me again.",
  "Para responder a esto necesito el análisis del motor, y esta posición aún no lo tiene. Analízala y vuelve a preguntarme.",
);
const forSide = (fen: string, color: Color) => {
  const fields = fen.split(" ");
  if (fields[1] === color) return new Chess(fen);
  if (new Chess(fen).inCheck()) return;
  fields[1] = color;
  fields[3] = "-";
  try {
    return new Chess(fields.join(" "));
  } catch {
    return;
  }
};

/** Least mobile minor or major piece with a safe legal move that gives it more scope. */
export function worstPiece(fen: string, color: Color) {
  const b = forSide(fen, color);
  if (!b || b.inCheck()) return;
  const max: Record<string, number> = { n: 8, b: 13, r: 14, q: 27 };
  const home = minorsAtHome(b, color);
  return (
    units(b)
      .filter((u) => u.color === color && ["n", "b", "r"].includes(u.type))
      .filter((u) => u.type !== "r" || !castlingRights(b, color))
      .map((u) => ({ u, scope: mobility(b, u.square) / max[u.type] + (home.includes(u.square) ? -0.15 : 0) }))
      .sort((l, r) => l.scope - r.scope)
      .map(({ u }) => {
        const now = mobility(b, u.square);
        const better = b
          .moves({ square: u.square, verbose: true })
          .filter((m) => exchange(new Chess(m.after), m.to) <= 0)
          .map((m) => ({ m, n: mobility(new Chess(m.after), m.to) }))
          .filter((x) => x.n > now)
          .sort((l, r) => r.n - l.n)[0];
        return { unit: u, now, move: better?.m, gain: better?.n };
      })
      // A blocked piece is less useful advice than one that can improve today.
      .sort((l, r) => Number(!l.move) - Number(!r.move))[0]
  );
}

function threatAnswer(c: CoachContext): Draft {
  const us = c.student ?? new Chess(c.fen).turn();
  const list = threats(c.fen, other(us));
  if (new Chess(c.fen).inCheck() && new Chess(c.fen).turn() === us)
    return {
      parts: [
        text(
          `Your king on ${kingOf(new Chess(c.fen), us)} is in check, and that comes first.`,
          `Tu rey de ${kingOf(new Chess(c.fen), us)} está en jaque, y eso va primero.`,
        ),
      ],
      conceptIds: ["checks-captures-threats"],
      confidence: "exact",
      squares: [kingOf(new Chess(c.fen), us)],
    };
  const t = list[0];
  if (!t)
    return {
      parts: [
        text(
          "With a free move your opponent has no mate in one and no capture that wins material at once. Look for slower plans.",
          "Con una jugada libre, tu rival no tiene mate en una ni una captura que gane material al instante. Busca planes más lentos.",
        ),
      ],
      conceptIds: ["prophylaxis"],
      confidence: "supported",
      followUp: { intent: "plan", text: text("Do you want to see your plan?", "¿Quieres ver tu plan?") },
    };
  const victim = t.move.captured;
  return {
    parts: [
      t.kind === "mate"
        ? text(`Your opponent threatens mate with ${t.move.san}.`, `Tu rival amenaza mate con ${t.move.san}.`)
        : text(
            `Your opponent threatens ${t.move.san}, winning ${t.gain} ${t.gain === 1 ? "point" : "points"} of material by exchange count${victim ? ` on ${t.move.to}` : ""}.`,
            `Tu rival amenaza ${t.move.san} y ganaría ${t.gain} ${t.gain === 1 ? "punto" : "puntos"} de material al contar los cambios${victim ? ` en ${t.move.to}` : ""}.`,
          ),
      list[1] ? text(`Watch ${list[1].move.san} too.`, `Vigila también ${list[1].move.san}.`) : undefined,
    ],
    conceptIds: ["checks-captures-threats", "piece-safety"],
    squares: [t.move.from, t.move.to],
    arrows: [{ from: t.move.from, to: t.move.to, role: "threat" }],
    evidence: [
      {
        source: "board",
        fact: t.kind === "mate" ? "mate-threat" : "material-threat",
        fen: c.fen,
        line: [t.move.san],
      },
    ],
    confidence: t.kind === "mate" ? "exact" : "supported",
    followUp: { intent: "next", text: text("Shall we look for a defense?", "¿Buscamos una defensa?") },
  };
}
function planAnswer(c: CoachContext): Draft {
  const color = c.student ?? new Chess(c.fen).turn();
  const b = forSide(c.fen, color) ?? new Chess(c.fen);
  const editorial = c.profile?.plans.find((p) => p.side === color)?.text;
  const parts: (Text | undefined)[] = [];
  const squares: Square[] = [];
  const arrows: EducationalArrow[] = [];
  const conceptIds: string[] = ["strategic-planning"];
  const home = minorsAtHome(b, color);
  const loose = vulnerable(b, color).filter((u) => u.type !== "p")[0];
  if (loose) {
    parts.push(
      text(
        `First take care of ${at(loose.type, loose.square).en}, which is under attack.`,
        `Primero ocúpate de ${at(loose.type, loose.square).es}: está bajo ataque.`,
      ),
    );
    squares.push(loose.square);
    conceptIds.push("piece-safety");
  }
  if (home.length)
    parts.push(
      text(
        `You still have ${home.length} minor ${home.length === 1 ? "piece" : "pieces"} at home, on ${squareList(home).en}. Bring ${home.length === 1 ? "it" : "them"} out.`,
        `Aún tienes ${home.length === 1 ? "una pieza menor" : `${home.length} piezas menores`} sin desarrollar, en ${squareList(home).es}. ${home.length === 1 ? "Sácala" : "Sácalas"}.`,
      ),
    );
  const castle = b.turn() === color && b.moves().find((s) => s.startsWith("O-O"));
  if (castle) {
    parts.push(text(`Castling with ${castle} is available.`, `Ya puedes enrocar con ${castle}.`));
    conceptIds.push("castling");
  }
  if (editorial) parts.push(editorial);
  const brk =
    b.turn() === color
      ? pawnBreaks(b).filter((m) => "cdef".includes(m.to[0]) && exchange(new Chess(m.after), m.to) <= 0)[0]
      : undefined;
  if (brk) {
    parts.push(
      text(`A pawn break to consider is ${brk.san}.`, `Una ruptura que debes considerar es ${brk.san}.`),
    );
    arrows.push({ from: brk.from, to: brk.to, role: "idea" });
    conceptIds.push("pawn-breaks");
  }
  const open = files(b).open;
  if (!home.length && open.length && b.findPiece({ type: "r", color }).length) {
    parts.push(
      text(
        `The ${open[0]}-file is open. A rook belongs there.`,
        `La columna ${open[0]} está abierta. Ahí tiene trabajo una torre.`,
      ),
    );
    conceptIds.push("open-files");
  }
  const passed = pawnStructure(b, color).passed[0];
  if (passed) {
    parts.push(
      text(
        `Your passed pawn on ${passed} is an asset. Support it before you push it.`,
        `Tu peón pasado de ${passed} es una ventaja. Apóyalo antes de avanzarlo.`,
      ),
    );
    squares.push(passed);
    conceptIds.push("passed-pawns");
  }
  const rival = pawnStructure(b, other(color)).passed[0];
  if (rival) {
    parts.push(text(`Stop the passed pawn on ${rival}.`, `Frena el peón pasado de ${rival}.`));
    squares.push(rival);
  }
  if (
    !b.findPiece({ type: "q", color: "w" }).length &&
    !b.findPiece({ type: "q", color: "b" }).length &&
    units(b).length <= 14
  ) {
    parts.push(
      text(
        "With no queens and few pieces, bring your king into play.",
        "Sin damas y con pocas piezas, activa tu rey.",
      ),
    );
    conceptIds.push("king-activity");
  }
  if (!parts.length) {
    const w = worstPiece(c.fen, color);
    parts.push(
      w
        ? text(
            `Start with your least active piece, ${at(w.unit.type, w.unit.square).en}.`,
            `Empieza por tu pieza menos activa, ${at(w.unit.type, w.unit.square).es}.`,
          )
        : text(
            "Compare the checks, captures and threats of both sides before choosing a plan.",
            "Compara los jaques, capturas y amenazas de ambos antes de elegir un plan.",
          ),
    );
  }
  const names = namedStructures(b).map((s) => s.name);
  return {
    parts: parts.slice(0, c.level.points),
    conceptIds,
    squares,
    arrows,
    evidence: [
      { source: "board", fact: "plan-facts", fen: c.fen },
      ...(editorial ? [{ source: "editorial" as const, fact: "opening-plan" }] : []),
      ...names.map((n): ChessEvidence => ({ source: "board", fact: "structure:" + n, fen: c.fen })),
    ],
    confidence: "tentative",
    followUp: {
      intent: "improve-piece",
      text: text("Which piece would you improve first?", "¿Qué pieza mejorarías primero?"),
    },
  };
}
function improveAnswer(c: CoachContext): Draft {
  const color = c.student ?? new Chess(c.fen).turn();
  const w = worstPiece(c.fen, color);
  if (!w && !new Chess(c.fen).inCheck())
    return {
      parts: [
        text(
          "Only the king and pawns are left to improve. Bring your king toward the pawns.",
          "Solo te quedan el rey y los peones por mejorar. Acerca el rey a los peones.",
        ),
      ],
      confidence: "tentative",
      conceptIds: ["king-activity"],
      squares: [kingOf(new Chess(c.fen), color)],
    };
  if (!w)
    return {
      parts: [
        text(
          "Right now the check decides the move, so piece improvement has to wait.",
          "Ahora mismo manda el jaque, así que mejorar piezas tiene que esperar.",
        ),
      ],
      confidence: "supported",
      conceptIds: ["checks-captures-threats"],
    };
  const name = at(w.unit.type, w.unit.square);
  return {
    parts: [
      text(
        `${name.en.replace(/^t/, "T")} is your least active piece: it has ${w.now} legal ${w.now === 1 ? "move" : "moves"}.`,
        `Tu pieza menos activa es ${name.es}: tiene ${w.now} ${w.now === 1 ? "jugada legal" : "jugadas legales"}.`,
      ),
      w.move
        ? text(
            `${w.move.san} would give it ${w.gain}. Check first that nothing is hanging.`,
            `Con ${w.move.san} tendría ${w.gain}. Antes comprueba que nada quede colgando.`,
          )
        : text(
            "It needs another piece or pawn to move first.",
            "Necesita que antes se aparte otra pieza o un peón.",
          ),
    ],
    conceptIds: ["piece-activity"],
    squares: [w.unit.square],
    arrows: w.move ? [{ from: w.move.from, to: w.move.to, role: "idea" }] : [],
    evidence: [
      {
        source: "board",
        fact: "mobility",
        fen: c.fen,
        value: w.now,
        line: w.move && w.move.color === new Chess(c.fen).turn() ? [w.move.san] : undefined,
      },
    ],
    confidence: "tentative",
    followUp: {
      intent: "plan",
      text: text("Do you want the plan for the whole position?", "¿Quieres el plan de toda la posición?"),
    },
  };
}
function lostAnswer(c: CoachContext): Draft {
  const start = c.startFen ?? new Chess().fen();
  const moves = c.history?.length ? replayLine(start, c.history) : undefined;
  const color = c.student ?? new Chess(c.fen).turn();
  const finding = c.findings
    ?.filter((f) => ["hanging-piece", "ignored-threat", "poor-exchange", "missed-tactic"].includes(f.pattern))
    .sort((l, r) => (r.loss ?? 0) - (l.loss ?? 0))[0];
  if (finding)
    return {
      parts: [finding.explanation],
      conceptIds: [finding.conceptId],
      squares: finding.squares,
      evidence: finding.evidence,
      continuation: [],
      fen: finding.fen,
      confidence: finding.confidence >= 0.85 ? "supported" : "tentative",
    };
  // Largest net loss between one own move and the end of the exchange that followed it.
  let worst: { i: number; lost: number } | undefined;
  if (moves)
    for (const [i, m] of moves.entries()) {
      if (m.color === color || !m.captured) continue;
      const back = moves[i + 1]?.captured ? worth[moves[i + 1].captured as keyof typeof worth] : 0;
      const before = moves[i - 1]?.captured ? worth[moves[i - 1].captured as keyof typeof worth] : 0;
      const lost = worth[m.captured] - back - before;
      if (lost > 0 && (!worst || lost > worst.lost)) worst = { i, lost };
    }
  if (!moves || !worst || worst.i === 0)
    return {
      parts: [
        text(
          "I do not see a net loss of material for you in these moves.",
          "No veo una pérdida neta de material para ti en estas jugadas.",
        ),
      ],
      confidence: moves ? "supported" : "none",
    };
  const taken = moves[worst.i];
  const cause = moves[worst.i - 1];
  const wasLoose = vulnerable(new Chess(cause.before), color).some((u) => u.square === taken.to);
  return {
    parts: [
      text(
        `The loss came with ${taken.san}, right after ${cause.san}.`,
        `La pérdida llegó con ${taken.san}, justo después de ${cause.san}.`,
      ),
      wasLoose
        ? text(
            `The piece on ${taken.to} was already attacked, and ${cause.san} did not solve it.`,
            `La pieza de ${taken.to} ya estaba atacada y ${cause.san} no lo resolvió.`,
          )
        : text(
            `${cause.san} left ${taken.to} without enough defenders.`,
            `${cause.san} dejó ${taken.to} sin defensores suficientes.`,
          ),
    ],
    conceptIds: ["piece-safety"],
    squares: [taken.from, taken.to],
    arrows: [{ from: taken.from, to: taken.to, role: "threat" }],
    evidence: [
      {
        source: "board",
        fact: "material-loss",
        fen: cause.before,
        line: [cause.san, taken.san],
        value: worst.lost,
      },
    ],
    fen: cause.before,
    continuation: [cause.san, taken.san],
    confidence: "supported",
    followUp: {
      intent: "alternatives",
      text: text(
        "Do you want to see what else you could play there?",
        "¿Quieres ver qué otra cosa podías jugar ahí?",
      ),
    },
  };
}
function squaresAnswer(c: CoachContext): Draft {
  const color = c.student ?? new Chess(c.fen).turn();
  const b = new Chess(c.fen);
  const parts: Text[] = [];
  const squares: Square[] = [];
  const mine = outposts(b, color).filter((s) => !b.get(s) || b.get(s)?.color === color);
  const minors = units(b).some((u) => u.color === color && (u.type === "n" || u.type === "b"));
  if (mine.length && minors) {
    parts.push(
      text(
        `${mine[0]} is a good home for one of your pieces: a pawn supports it and no enemy pawn can attack it.`,
        `${mine[0]} es una buena casa para una de tus piezas: la apoya un peón y ningún peón rival puede atacarla.`,
      ),
    );
    squares.push(mine[0]);
  }
  const weak = pawnStructure(b, other(color));
  const target = [...weak.isolated, ...weak.backward][0];
  if (target) {
    parts.push(
      text(
        `The pawn on ${target} cannot be defended by another pawn, so it is a target.`,
        `El peón de ${target} no puede ser defendido por otro peón, así que es un objetivo.`,
      ),
    );
    squares.push(target);
  }
  if (c.profile)
    for (const s of c.profile.squares.slice(0, 2)) {
      parts.push(joinText([text(`${s.square}:`, `${s.square}:`), s.why]));
      squares.push(s.square);
    }
  if (!parts.length) {
    const contested = (["e4", "d4", "e5", "d5"] as Square[]).filter(
      (s) => b.isAttacked(s, color) && b.isAttacked(s, other(color)),
    );
    parts.push(
      contested.length
        ? text(
            `Both sides fight for ${squareList(contested).en}.`,
            `Ambos bandos luchan por ${squareList(contested).es}.`,
          )
        : text(
            "No square stands out. Compare the mobility of your pieces.",
            "Ninguna casilla destaca. Compara la movilidad de tus piezas.",
          ),
    );
    squares.push(...contested);
  }
  return {
    parts: parts.slice(0, Math.max(2, c.level.points)),
    squares,
    conceptIds: unique([
      ...(mine.length && minors ? ["outposts"] : []),
      ...(target ? ["weak-squares"] : []),
      "center-control",
    ]),
    evidence: [
      { source: "board", fact: "key-squares", fen: c.fen },
      ...(c.profile ? [{ source: "editorial" as const, fact: "opening-squares" }] : []),
    ],
    confidence: "tentative",
  };
}
function alternativesAnswer(c: CoachContext): Draft {
  const best = bestLine(c);
  if (!best || !c.engine) return { parts: [noEngine], confidence: "none", conceptIds: ["candidate-moves"] };
  const turn = new Chess(c.fen).turn();
  const good = c.engine.lines
    .filter((l) => l.san !== c.move && expectedLoss(best, l, turn) < 0.05)
    .slice(0, c.level.alternatives + 1);
  if (!good.length)
    return {
      parts: [
        text(
          `Among the ${c.engine.lines.length} lines examined, no other move keeps the same value.`,
          `Entre las ${c.engine.lines.length} líneas examinadas, ninguna otra jugada mantiene el mismo valor.`,
        ),
      ],
      confidence: "supported",
      evidence: engineNote(c, best.pv),
    };
  const described = good.map((l) => {
    const m = legalMove(c.fen, l.san);
    return joinText([text(`${l.san}.`, `${l.san}.`), m && movePoints(m)[0].text]);
  });
  return {
    parts: [
      text(
        good.length === 1 ? "Yes, one more holds up:" : `Yes, ${good.length} moves hold up:`,
        good.length === 1 ? "Sí, hay otra que se sostiene:" : `Sí, hay ${good.length} que se sostienen:`,
      ),
      ...described,
    ],
    conceptIds: ["candidate-moves"],
    continuation: good[0].pv,
    evidence: good.flatMap((l) => engineNote(c, l.pv)),
    arrows: good.flatMap((l) => {
      const m = legalMove(c.fen, l.san);
      return m ? [{ from: m.from, to: m.to, role: "idea" as const }] : [];
    }),
    confidence: "supported",
  };
}
function sacrificeAnswer(c: CoachContext): Draft {
  const best = bestLine(c);
  const san = c.move ?? best?.san;
  const m = san ? legalMove(c.fen, san) : undefined;
  if (!m) return { parts: [noEngine], confidence: "none", conceptIds: ["tactical-sacrifice"] };
  const line = c.engine?.lines.find((l) => l.san === m.san) ?? c.extraLines?.find((l) => l.san === m.san);
  const pv = line && replayLine(c.fen, line.pv);
  const offered = exchange(new Chess(m.after), m.to) - (m.captured ? worth[m.captured] : 0);
  if (offered <= 0)
    return {
      parts: [
        text(
          `${m.san} does not give up material by exchange count.`,
          `${m.san} no entrega material si cuentas los cambios.`,
        ),
        movePoints(m)[0].text,
      ],
      confidence: "supported",
      conceptIds: ["exchange-decisions"],
      evidence: [{ source: "board", fact: "no-sacrifice", fen: c.fen, line: [m.san] }],
    };
  if (!pv || !line || !best)
    return {
      parts: [
        text(
          `${m.san} gives up about ${offered} points of material.`,
          `${m.san} entrega unos ${offered} puntos de material.`,
        ),
        text(
          "Without a calculated line I cannot tell you whether it works.",
          "Sin una línea calculada no puedo decirte si funciona.",
        ),
      ],
      confidence: "none",
      conceptIds: ["tactical-sacrifice"],
    };
  const loss = expectedLoss(best, line, m.color);
  const mate = pv.find((x) => x.san.endsWith("#"));
  const gain = pv.reduce(
    (n, x) =>
      n +
      (x.color === m.color ? 1 : -1) *
        ((x.captured ? worth[x.captured] : 0) + (x.promotion ? worth[x.promotion] - 1 : 0)),
    0,
  );
  const motif = lineMotifs(
    c.fen,
    pv.map((x) => x.san),
  )[0];
  return {
    parts: [
      text(
        `${m.san} offers about ${offered} points of material.`,
        `${m.san} ofrece unos ${offered} puntos de material.`,
      ),
      loss >= 0.1
        ? text(
            "The engine does not approve: the compensation is not enough.",
            "El motor no la aprueba: la compensación no alcanza.",
          )
        : mate && mate.color === m.color
          ? text(`The line ends in mate with ${mate.san}.`, `La línea termina en mate con ${mate.san}.`)
          : gain >= 0
            ? text(
                `Following the line, the material comes back${gain > 0 ? ` with ${gain} extra` : ""}.`,
                `Si sigues la línea, el material se recupera${gain > 0 ? ` con ${gain} de más` : ""}.`,
              )
            : text(
                "The material does not come back within the line shown. The engine values the activity and the exposed king more.",
                "El material no se recupera en la línea mostrada. El motor valora más la actividad de las piezas y la exposición del rey.",
              ),
    ],
    conceptIds: [
      gain < 0 && !mate ? "positional-compensation" : "tactical-sacrifice",
      ...(motif ? [motif.id] : []),
    ],
    continuation: line.pv,
    squares: [m.to],
    arrows: [{ from: m.from, to: m.to, role: "idea" }],
    evidence: engineNote(c, line.pv),
    interpretation:
      gain < 0 && !mate
        ? text(
            "Reading it as compensation is an interpretation, not a proof.",
            "Hablar de compensación es una interpretación, no una demostración.",
          )
        : undefined,
    confidence: "supported",
    followUp: {
      intent: "what-if",
      text: text("What if the opponent declines it?", "¿Y si el rival no la acepta?"),
    },
  };
}
function whyAnswer(c: CoachContext, intent: "why-better" | "what-if"): Draft {
  const best = bestLine(c);
  const san = c.move ?? best?.san;
  const m = san ? legalMove(c.fen, san) : undefined;
  if (!m)
    return {
      parts: [
        san
          ? text("That move is not legal in this position.", "Esa jugada no es legal en esta posición.")
          : noEngine,
      ],
      confidence: san ? "exact" : "none",
    };
  const rival = c.other ?? (best && best.san !== m.san ? best.san : undefined);
  if (rival && legalMove(c.fen, rival) && rival !== m.san) {
    const r = compareMoves(c.fen, [m.san, rival], c.engine, c.extraLines);
    const focus = r.moves[r.preferred ?? 0];
    const wrong = intent === "why-better" && r.preferred === 1;
    return {
      parts: [
        wrong
          ? text(`Actually, the engine prefers ${rival}.`, `En realidad, el motor prefiere ${rival}.`)
          : undefined,
        r.summary,
        movePoints(m)[0].text,
      ],
      continuation: (intent === "what-if" ? r.moves[0] : focus).continuation,
      arrows: r.arrows,
      squares: [m.to],
      conceptIds: movePoints(m)[0].conceptIds,
      evidence: r.evidence,
      confidence: r.preferred === undefined ? "tentative" : "supported",
      followUp: {
        intent: "alternatives",
        text: text("Do you want to see other options?", "¿Quieres ver otras opciones?"),
      },
    };
  }
  const e = explainLegalMove(m, c.level, undefined);
  const pv = c.engine?.lines.find((l) => l.san === m.san)?.pv ??
    c.extraLines?.find((l) => l.san === m.san)?.pv ?? [m.san];
  return {
    parts: [e.detailed, best ? undefined : noEngine],
    conceptIds: e.conceptIds,
    squares: e.squares,
    arrows: e.arrows,
    evidence: [...e.evidence, ...(pv.length > 1 ? engineNote(c, pv) : [])],
    continuation: pv,
    confidence: best ? "supported" : "tentative",
    followUp: { intent: "next", text: text("And what would you play next?", "¿Y qué jugarías después?") },
  };
}
function nextAnswer(c: CoachContext): Draft {
  const now = new Chess(c.fen);
  if ((c.student ?? now.turn()) === now.turn() && matingMoves(now).length)
    return {
      parts: [
        text("Look at every check: one of them is mate.", "Mira todos los jaques: uno de ellos es mate."),
      ],
      conceptIds: ["mating-patterns"],
      squares: [kingOf(now, other(now.turn()))],
      evidence: [{ source: "board", fact: "mate-in-one", fen: c.fen }],
      confidence: "exact",
    };
  const danger = threatAnswer(c);
  if (danger.arrows?.length || new Chess(c.fen).inCheck())
    return {
      ...danger,
      parts: [...danger.parts, text("Solve that before anything else.", "Resuélvelo antes que nada.")],
      followUp: { intent: "alternatives", text: text("Which moves hold up?", "¿Qué jugadas se sostienen?") },
    };
  return planAnswer(c);
}
function simplerAnswer(c: CoachContext): Draft {
  const p = c.previous;
  if (!p) return planAnswer({ ...c, level: { ...c.level, points: 1 } });
  const id = p.conceptIds.find((x) => c.concepts?.some((k) => k.id === x));
  const concept = c.concepts?.find((k) => k.id === id);
  const first = (t: Text): Text => ({ en: t.en.split(/(?<=[.?!])\s/)[0], es: t.es.split(/(?<=[.?!])\s/)[0] });
  return {
    parts: [
      first(p.short),
      concept && joinText([text(`${concept.name.en}:`, `${concept.name.es}:`), first(concept.explanation)]),
    ],
    conceptIds: p.conceptIds.slice(0, 1),
    squares: p.squares.slice(0, 2),
    arrows: p.arrows.slice(0, 1),
    evidence: p.evidence,
    continuation: p.continuation.slice(0, 2),
    fen: p.fen,
    confidence: p.confidence,
  };
}

/** Deterministic answer. It never needs a network, a subscription or an engine. */
export function coachAnswer(intent: CoachIntent, context: CoachContext): CoachAnswer {
  const c = { ...context, engine: usableEngine(context.engine, context.fen) };
  const b = new Chess(c.fen);
  if (b.isGameOver() && !["lost-material", "simpler"].includes(intent)) {
    const over = b.isCheckmate()
      ? text("The game is over: it is checkmate.", "La partida terminó: es jaque mate.")
      : text("The game is over: it is a draw.", "La partida terminó: son tablas.");
    return {
      intent,
      short: over,
      detailed: over,
      conceptIds: [],
      squares: [],
      arrows: [],
      continuation: [],
      fen: c.fen,
      evidence: [{ source: "board", fact: "game-over", fen: c.fen }],
      confidence: "exact",
      source: "local",
    };
  }
  const d: Draft =
    intent === "threat"
      ? threatAnswer(c)
      : intent === "plan"
        ? planAnswer(c)
        : intent === "improve-piece"
          ? improveAnswer(c)
          : intent === "lost-material"
            ? lostAnswer(c)
            : intent === "important-squares"
              ? squaresAnswer(c)
              : intent === "alternatives"
                ? alternativesAnswer(c)
                : intent === "sacrifice"
                  ? sacrificeAnswer(c)
                  : intent === "next"
                    ? nextAnswer(c)
                    : intent === "simpler"
                      ? simplerAnswer(c)
                      : whyAnswer(c, intent);
  const parts = d.parts.filter((p): p is Text => !!p);
  const conceptIds = unique(d.conceptIds ?? []);
  const define =
    c.level.gloss && intent !== "simpler"
      ? c.concepts?.find(
          (k) =>
            conceptIds.includes(k.id) && !c.discussed?.includes(k.id) && k.difficulty <= c.level.difficulty,
        )
      : undefined;
  return {
    intent,
    short: localized(parts[0]),
    detailed: localized(
      joinText([
        ...parts,
        d.interpretation,
        define &&
          text(`${define.name.en}: ${define.objective.en}`, `${define.name.es}: ${define.objective.es}`),
      ]),
    ),
    conceptIds,
    squares: unique(d.squares ?? []),
    arrows: d.arrows ?? [],
    continuation: d.continuation ?? [],
    fen: d.fen ?? c.fen,
    evidence: d.evidence ?? [],
    interpretation: d.interpretation && localized(d.interpretation),
    confidence: d.confidence,
    followUp: d.followUp,
    source: "local",
  };
}

/** Optional language model. The application sends only what `CoachRequest` lists. */
export type CoachRequest = {
  question: string;
  lang: "en" | "es";
  level: LevelProfile["band"];
  fen: string;
  /** Verified answer the model may rephrase. It must not add chess claims. */
  facts: Pick<CoachAnswer, "short" | "detailed" | "conceptIds" | "continuation" | "evidence" | "confidence">;
};
export interface CoachProvider {
  readonly name: string;
  complete(request: CoachRequest, signal?: AbortSignal): Promise<string>;
}
const moveToken =
  /(?<![\p{L}\p{N}])(?:O-O-O|O-O|[KQRBNDTAC][a-h]?[1-8]?x?[a-h][1-8](?:=[QRBNDTAC])?|[a-h]x[a-h][1-8](?:=[QRBNDTAC])?)[+#]?/gu;
/** A rewritten text may only mention moves that the verified facts already contain. */
export function grounded(answer: string, facts: CoachRequest["facts"]) {
  const known = new Set(
    [
      facts.short.en,
      facts.short.es,
      facts.detailed.en,
      facts.detailed.es,
      ...facts.continuation,
      ...facts.evidence.flatMap((e) => e.line ?? []),
    ]
      .join(" ")
      .match(moveToken)
      ?.flatMap((m) => [m.replace(/[+#]/g, ""), localized(text(m, m)).es.replace(/[+#]/g, "")]) ?? [],
  );
  const used = (answer.match(moveToken) ?? []).map((m) => m.replace(/[+#]/g, ""));
  return used.every((m) => known.has(m)) && answer.trim().length > 0 && answer.length <= 1500;
}
