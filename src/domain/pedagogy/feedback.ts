import { Chess, type Move, type Square } from "chess.js";
import { equivalent, expectedLoss, expectedScore } from "../classification.ts";
import { kingOf, legalMove, materialBalance, matingMoves, replayLine } from "./board.ts";
import {
  type ChessEvidence,
  type EducationalArrow,
  type EducationalMoveFeedback,
  type EngineEvidence,
  joinText,
  type MoveClass,
  minEngineDepth,
  type Soundness,
  type Text,
  text,
  usableEngine,
} from "./contracts.ts";
import { explainLegalMove, movePoints } from "./explain.ts";
import type { LevelProfile } from "./level.ts";
import { lineMotifs } from "./motifs.ts";
import { localized, nouns } from "./words.ts";

/** Same thresholds as `ordinary` in classification.ts, kept in one place for this engine. */
export const lossPolicy = {
  equal: 0.02,
  sound: 0.05,
  inaccurate: 0.1,
  mistake: 0.2,
  minDepth: minEngineDepth,
} as const;

export type LearningObjective = {
  /** What the student should achieve, phrased without the move. */
  goal: Text;
  solutions: string[];
  /** Curated moves that are sound but train something else. */
  alternatives?: string[];
  conceptIds: string[];
  /** Accept any move the engine finds equivalent. False for "play this opening". */
  acceptEquivalent?: boolean;
  /** Editorial reason shown when the objective is met. */
  explanation?: Text;
  /** Name of the opening the exercise teaches, for contrast. */
  opening?: Text;
};
/** Catalog knowledge for the move, supplied by the infrastructure adapter. */
export type BookInfo = { name?: Text; known: boolean; flagged: boolean };
export type StudentMove = {
  fen: string;
  move: string;
  objective: LearningObjective;
  level: LevelProfile;
  engine?: EngineEvidence;
  /** Search restricted to the student's move when it is missing from `engine`. */
  playedLine?: EngineEvidence["lines"][number];
  book?: BookInfo;
  /** Replies saved in the student's repertoire for this exact position. */
  repertoire?: string[];
  /** Earlier wrong or hinted tries on this same exercise. */
  priorAttempts?: number;
  hintLevel?: number;
};

export function illegalReason(fen: string, move: string): Text {
  const b = new Chess(fen);
  const from = /^([a-h][1-8])([a-h][1-8])/.exec(move)?.[1] as Square | undefined;
  const piece = from && b.get(from);
  if (from && !piece) return text(`There is no piece on ${from}.`, `No hay ninguna pieza en ${from}.`);
  if (piece && piece.color !== b.turn())
    return text("That piece belongs to your opponent.", "Esa pieza es de tu rival.");
  if (b.inCheck())
    return text(
      `Your king on ${kingOf(b, b.turn())} is in check. The move has to deal with it.`,
      `Tu rey de ${kingOf(b, b.turn())} está en jaque. La jugada tiene que resolverlo.`,
    );
  if (from && piece) {
    const targets = b.moves({ square: from }).length;
    if (!targets)
      return text(
        `The ${nouns[piece.type].en} on ${from} has no legal move here. It may be blocked or pinned to the king.`,
        `Desde ${from} esa pieza no tiene jugadas legales. Puede estar tapada o clavada al rey.`,
      );
    return text(
      `The ${nouns[piece.type].en} cannot go there. Check how it moves, what blocks it and whether your king stays safe.`,
      "Esa pieza no puede ir ahí. Revisa cómo se mueve, qué la tapa y si tu rey queda a salvo.",
    );
  }
  return text("That move is not legal in this position.", "Esa jugada no es legal en esta posición.");
}

type Verdict = {
  soundness: Soundness;
  loss?: number;
  evidence: ChessEvidence[];
  confidence: number;
  refutation?: Move[];
  missedMate: boolean;
  allowsMate?: Move;
  /** The position was already lost before the move, by the engine's score. */
  hopeless?: boolean;
};
/** The objective question. Never consults the learning objective. */
export function judge(m: Move, input: Pick<StudentMove, "engine" | "playedLine" | "book">): Verdict {
  const before = new Chess(m.before);
  const after = new Chess(m.after);
  const evidence: ChessEvidence[] = [];
  const mates = matingMoves(before);
  const missedMate = mates.length > 0 && !after.isCheckmate();
  if (missedMate) evidence.push({ source: "board", fact: "mate-in-one-available", fen: m.before });
  if (after.isCheckmate())
    return {
      soundness: "sound",
      loss: 0,
      evidence: [{ source: "board", fact: "checkmate", fen: m.before, line: [m.san] }],
      confidence: 1,
      missedMate: false,
    };
  const reply = matingMoves(after)[0];
  if (reply) {
    // Exact, but only a mistake if something else avoided the mate.
    const avoidable = before.moves().some((san) => {
      before.move(san);
      const safe = !matingMoves(before).length;
      before.undo();
      return safe;
    });
    evidence.push({ source: "board", fact: "allows-mate-in-one", fen: m.before, line: [m.san, reply.san] });
    return {
      soundness: avoidable ? "bad" : "unknown",
      loss: avoidable ? 1 : undefined,
      evidence,
      confidence: avoidable ? 1 : 0,
      refutation: [reply],
      missedMate,
      allowsMate: reply,
    };
  }
  const engine = usableEngine(input.engine, m.before);
  const best = engine?.lines[0];
  const played =
    engine?.lines.find((l) => l.san === m.san) ??
    (input.playedLine?.san === m.san ? input.playedLine : undefined);
  if (best && played && engine) {
    const loss = expectedLoss(best, played, m.color);
    const soundness = loss < lossPolicy.sound ? "sound" : loss < lossPolicy.inaccurate ? "inaccurate" : "bad";
    evidence.push({
      source: "engine",
      fact: "expected-loss",
      fen: m.before,
      line: played.pv,
      depth: engine.depth,
      value: loss,
    });
    return {
      soundness,
      loss,
      evidence,
      confidence: Math.min(0.95, 0.6 + engine.depth / 50),
      refutation: replayLine(m.after, played.pv.slice(1, 6)),
      missedMate,
      hopeless: expectedScore(best, m.color) < 0.1,
    };
  }
  // The draw is a fact. A decisive material lead is enough to call it a mistake without a search.
  if (after.isStalemate() && materialBalance(before, m.color) >= 5)
    return {
      soundness: "bad",
      evidence: [...evidence, { source: "board", fact: "stalemate", fen: m.before, line: [m.san] }],
      confidence: 0.9,
      missedMate,
    };
  if (input.book?.known) {
    evidence.push({
      source: "catalog",
      fact: input.book.flagged ? "flagged-line" : "named-line",
      fen: m.before,
      line: [m.san],
    });
    return {
      soundness: input.book.flagged ? "unknown" : "sound",
      evidence,
      confidence: input.book.flagged ? 0.3 : 0.7,
      missedMate,
    };
  }
  return { soundness: "unknown", evidence, confidence: missedMate ? 1 : 0, missedMate };
}

export function evaluateStudentMove(input: StudentMove): EducationalMoveFeedback {
  const { objective, level } = input;
  const m = legalMove(input.fen, input.move);
  const base = { conceptIds: objective.conceptIds, retryAllowed: true, creditsMastery: false };
  if (!m)
    return {
      ...base,
      move: input.move,
      legal: false,
      soundness: "unknown",
      satisfiesObjective: false,
      classification: "illegal",
      shortExplanation: localized(illegalReason(input.fen, input.move)),
      relevantSquares: [],
      arrows: [],
      confidence: 1,
      evidence: [{ source: "board", fact: "illegal", fen: input.fen }],
    };
  const verdict = judge(m, input);
  const at = objective.solutions.indexOf(m.san);
  const mateGoal = objective.solutions.some((s) => s.endsWith("#"));
  const engine = usableEngine(input.engine, input.fen);
  const best = engine?.lines[0];
  const played = engine?.lines.find((l) => l.san === m.san);
  const engineEqual = !!objective.acceptEquivalent && !!best && !!played && equivalent(best, played, m.color);
  const satisfies = at >= 0 || (mateGoal && m.san.endsWith("#")) || engineEqual;
  const only = new Chess(input.fen).moves().length === 1;
  const clean = !input.priorAttempts && !input.hintLevel;
  const common = {
    ...base,
    move: m.san,
    legal: true,
    soundness: verdict.soundness,
    satisfiesObjective: satisfies,
    confidence: verdict.confidence,
    evidence: verdict.evidence,
    opening: input.book?.name,
  };
  if (satisfies) {
    const e = explainLegalMove(m, level, undefined, at >= 0 ? objective.explanation : undefined);
    const cost =
      verdict.soundness === "bad"
        ? text(
            "It meets the objective, but the analysis finds something clearly better here.",
            "Cumple el objetivo, pero el análisis encuentra aquí algo claramente mejor.",
          )
        : undefined;
    return {
      ...common,
      classification: only ? "forced" : at === 0 || m.san.endsWith("#") ? "intended" : "equivalent",
      conceptIds: [...new Set([...objective.conceptIds, ...e.conceptIds])],
      shortExplanation: joinText([e.short, cost]),
      detailedExplanation: joinText([e.detailed, cost]),
      relevantSquares: e.squares,
      arrows: e.arrows,
      evidence: [...verdict.evidence, ...e.evidence],
      confidence: Math.max(verdict.confidence, at >= 0 ? 0.9 : 0),
      retryAllowed: false,
      creditsMastery: clean && !only,
    };
  }
  // From here on the text must never name the expected move.
  const goal = objective.goal;
  let classification: MoveClass;
  let short: Text;
  let detail: Text | undefined;
  let arrows: EducationalArrow[] = [];
  const line = verdict.refutation ?? [];
  const punish = line[0];
  if (punish && verdict.soundness !== "sound") arrows = [{ from: punish.from, to: punish.to, role: "reply" }];
  if (verdict.allowsMate && verdict.soundness === "bad") {
    classification = "blunder";
    short = text(
      `After ${m.san} your opponent has mate with ${verdict.allowsMate.san}.`,
      `Tras ${m.san} tu rival da mate con ${verdict.allowsMate.san}.`,
    );
  } else if (new Chess(m.after).isStalemate()) {
    classification =
      verdict.soundness === "bad"
        ? "blunder"
        : verdict.soundness === "inaccurate"
          ? "inaccuracy"
          : verdict.soundness === "sound"
            ? "playable"
            : "insufficient-evidence";
    short = text(
      `After ${m.san} your opponent has no legal move and is not in check. It is stalemate, so the game is a draw.`,
      `Tras ${m.san} tu rival no tiene jugadas legales y no está en jaque. Es ahogado, así que la partida es tablas.`,
    );
  } else if (verdict.missedMate) {
    classification = "missed-opportunity";
    short = text(
      "It is a legal move, but there is a checkmate in one in this position. Look at every check again.",
      "Es una jugada legal, pero en esta posición hay un mate en una. Vuelve a mirar todos los jaques.",
    );
  } else if (verdict.soundness === "bad" || verdict.soundness === "inaccurate") {
    const motifs = lineMotifs(
      m.after,
      line.map((x) => x.san),
    );
    const tactical = !!punish && (!!punish.captured || punish.san.includes("+") || motifs.length > 0);
    classification =
      verdict.soundness === "inaccurate"
        ? "inaccuracy"
        : (verdict.loss ?? 0) >= lossPolicy.mistake
          ? "blunder"
          : tactical
            ? "tactical-mistake"
            : "inaccuracy";
    const point = punish && movePoints(punish)[0];
    short = punish
      ? joinText([
          text(`The problem is the reply ${punish.san}.`, `El problema es la respuesta ${punish.san}.`),
          point?.text,
        ])
      : text("The engine finds a clear improvement here.", "El motor encuentra aquí una mejora clara.");
    // The student's own later moves may repeat the solution. The line stops before it.
    const bare = (san: string) => san.replace(/[+#]/g, "");
    const solved = objective.solutions.map(bare);
    const reveal = line.findIndex((x) => x.color === m.color && solved.includes(bare(x.san)));
    const shown = (reveal < 0 ? line : line.slice(0, reveal)).map((x) => x.san);
    if (shown.length > 1)
      detail = text(
        `Follow the line ${shown.join(" ")} and compare the material at the end.`,
        `Sigue la línea ${shown.join(" ")} y compara el material al final.`,
      );
  } else if (input.repertoire?.length && !input.repertoire.includes(m.san)) {
    classification = "repertoire-deviation";
    short = text(
      "It is playable, but it is not the reply you saved in your repertoire.",
      "Es jugable, pero no es la respuesta que guardaste en tu repertorio.",
    );
  } else if (
    input.book?.known &&
    input.book.name &&
    objective.opening &&
    input.book.name.en.split(":")[0] !== objective.opening.en.split(":")[0]
  ) {
    classification = "different-opening";
    const name = input.book.name;
    short =
      verdict.soundness === "sound"
        ? text(
            `That enters another opening: ${name.en}. It is also a valid choice.`,
            `Con eso entras en otra apertura: ${name.es}. También es una alternativa válida.`,
          )
        : text(`That enters another opening: ${name.en}.`, `Con eso entras en otra apertura: ${name.es}.`);
  } else if (verdict.soundness === "sound" || objective.alternatives?.includes(m.san)) {
    classification = "playable";
    short = verdict.hopeless
      ? text(
          "It does not change the result. The position was already very difficult.",
          "No cambia el resultado. La posición ya era muy difícil.",
        )
      : text("It is a sound move.", "Es una jugada correcta.");
  } else {
    classification = "insufficient-evidence";
    short = text(
      "It is legal, but there is no analysis here to judge it.",
      "Es legal, pero aquí no hay análisis suficiente para juzgarla.",
    );
  }
  const reminder = text(`In this exercise: ${goal.en}`, `En este ejercicio: ${goal.es}`);
  const idea = ["playable", "different-opening", "repertoire-deviation", "insufficient-evidence"].includes(
    classification,
  )
    ? movePoints(m)[0]
    : undefined;
  return {
    ...common,
    classification,
    shortExplanation: localized(joinText([short, reminder])),
    detailedExplanation: localized(joinText([short, idea?.text, detail, reminder])),
    relevantSquares: [m.to, ...(punish ? [punish.to] : [])],
    arrows,
  };
}
