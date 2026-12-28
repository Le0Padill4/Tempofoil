import { Chess } from "chess.js";
import type { Lang } from "./courses";
import type { Attempt } from "./learning";
import { coachingBand, teachingBands } from "./dossier";
import { coach } from "./coach";
import { positionKey } from "./eco";

// Keep hints scoped to the current decision. Nothing computed here is placed
// in a hidden panel or an accessible label before its corresponding level.
export const solutionLevel = 4;
export function hintAction(level: number, lang: Lang) {
  return lang === "es"
    ? ["Ver pista", "Ver pieza", "Ver destino", "Ver jugada"][Math.min(level, 3)]
    : ["Get a hint", "Show piece", "Show square", "Show move"][Math.min(level, 3)];
}

const italianKey = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -";
export function bishopChallenge(fen: string, expected: string) {
  return expected === "Bc4" && positionKey(fen) === italianKey;
}

export function teachingLevel(elo: number, history: Attempt[], key: string, manual?: number) {
  if (manual !== undefined) return coachingBand(manual);
  const base = coachingBand(elo);
  // Explanations adapt to recall of this decision, never to raw XP. Guided
  // exposures without hints are not failed tests of recall.
  const recent: Attempt[] = [];
  for (let i = history.length - 1; i >= 0 && recent.length < 3; i--) {
    const a = history[i];
    if (a.key === key && (!a.assisted || a.hinted || !a.correct)) recent.push(a);
  }
  const independent = recent.filter((a) => a.correct && !a.assisted).length;
  const adjust = recent.length - independent >= 2 ? -1 : independent === 3 ? 1 : 0;
  return teachingBands[teachingBands.indexOf(base) + adjust] ?? base;
}

export function italianWhy(lang: Lang, elo: number) {
  if (lang === "es") {
    const core = "El alfil apunta a f7 por la diagonal c4–d5–e6–f7. Solo el rey defiende ese peón.";
    return (
      core +
      (elo < 1200
        ? " Necesitas más apoyo antes de capturar."
        : elo < 1600
          ? " Antes de capturar, busca cómo sumar un atacante."
          : " Compara la presión sobre f7 con la que ejercerías sobre c6 desde b5.")
    );
  }
  const core = "The bishop targets f7 along c4–d5–e6–f7. Only the king defends that pawn.";
  return (
    core +
    (elo < 1200
      ? " You need more support before taking."
      : elo < 1600
        ? " Before capturing, look for a way to add an attacker."
        : " Compare the pressure on f7 with the pressure on c6 from b5.")
  );
}

export function hintFor(fen: string, expected: string, level: number, lang: Lang, elo = 0) {
  if (!level) return;
  const es = lang === "es";
  const italian = bishopChallenge(fen, expected);
  const cue = coach({ fen, solutions: [expected] }, lang);
  if (level === 1)
    return {
      text: italian
        ? es
          ? "Desarrolla una pieza que sigue en su casilla inicial."
          : "Develop a piece still on its starting square."
        : cue.goal,
    };
  const { from, to, lan } = new Chess(fen).move(expected, { strict: true });
  if (level === 2) return { text: cue.piece, marks: [from] };
  if (level === 3)
    return {
      text: es ? "Fíjate en la casilla " + to + "." : "Look at the square " + to + ".",
      marks: [to],
    };
  return { text: italian ? italianWhy(lang, elo) : cue.why, arrow: lan };
}

// A name, comment or saved title can include SAN even when the current prompt
// does not. Keep such text out of the DOM until the solution is requested.
export function safeContext(text: string | undefined, expected: string) {
  const target = expected.match(/[a-h][1-8](?=(?:=[QRBN])?[+#]?$)/)?.[0] ?? "O-O";
  return text?.includes(target) ? undefined : text;
}
