import { Chess, type Square } from "chess.js";
import { positionKey } from "./eco";
import { book, type Exercise, type Text } from "./courses";
import type { Recommendation } from "./learning";
type Goal = { text: Text; targets: Square[] };
const goal = (en: string, es: string, ...targets: Square[]): Goal => ({ text: { en, es }, targets });

// Each option describes one legal move. Validate any claimed lines of control
// from the arriving piece, including intervening blockers, on the actual board.
const goals: Record<string, Goal> = {
  we4: goal(
    "Take central space with a pawn controlling d5 and f5.",
    "Ocupa el centro con un peón que controle d5 y f5.",
    "d5",
    "f5",
  ),
  wNf3: goal("Use a knight to cover d4 and e5.", "Controla d4 y e5 con un caballo.", "d4", "e5"),
  wBc4: goal("Aim the light-squared bishop at f7.", "Apunta el alfil de casillas blancas hacia f7.", "f7"),
  wc3: goal("Use the c-pawn to support d4.", "Usa el peón c para apoyar d4.", "d4"),
  wd3: goal("Build a pawn base for e4 and c4.", "Crea una base de peones para e4 y c4.", "e4", "c4"),
  "wO-O": goal(
    "Shelter the king and bring the rook to the f-file.",
    "Resguarda al rey y lleva la torre a la columna f.",
  ),
  wRe1: goal("Put a rook behind the e4 pawn.", "Coloca una torre detrás del peón de e4.", "e4"),
  wd4: goal(
    "Occupy the center with a pawn controlling c5 and e5.",
    "Ocupa el centro con un peón que controle c5 y e5.",
    "c5",
    "e5",
  ),
  wNc3: goal("Cover e4 and d5 with a knight.", "Controla e4 y d5 con un caballo.", "e4", "d5"),
  wNxd4: goal(
    "Remove the central pawn and post a knight on d4.",
    "Elimina el peón central y coloca un caballo en d4.",
    "e6",
  ),
  wNxe5: goal("Use a knight to take the e5 pawn.", "Usa un caballo para capturar el peón de e5.", "f7"),
  wBd3: goal(
    "Develop the bishop on the diagonal toward h7.",
    "Desarrolla el alfil en la diagonal hacia h7.",
    "e4",
  ),
  wBe2: goal(
    "Move the bishop off f1 while keeping it near the king.",
    "Despeja f1 sin alejar el alfil del rey.",
    "f1",
  ),
  wexd5: goal("Exchange the e-pawn for the pawn on d5.", "Cambia el peón e por el peón de d5.", "c6"),
  we5: goal(
    "Gain space by denying d6 and f6 to enemy pieces.",
    "Gana espacio al controlar d6 y f6 con un peón.",
    "d6",
    "f6",
  ),
  wcxd4: goal("Capture toward the center with the c-pawn.", "Captura hacia el centro con el peón c.", "e5"),
  wa3: goal("Use the a-pawn to cover b4.", "Controla b4 con el peón a.", "b4"),
  bc6: goal("Reinforce d5 with the c-pawn.", "Refuerza d5 con el peón c.", "d5"),
  bd5: goal(
    "Take central space with a pawn controlling c4 and e4.",
    "Ocupa el centro con un peón que controle c4 y e4.",
    "c4",
    "e4",
  ),
  bBf5: goal(
    "Bring the light-squared bishop out to cover e4.",
    "Saca el alfil de casillas blancas para controlar e4.",
    "e4",
  ),
  be6: goal("Support d5 with the e-pawn and clear e7.", "Apoya d5 con el peón e y despeja e7.", "d5"),
  bc5: goal("Contest d4 with the c-pawn.", "Disputa d4 con el peón c.", "d4"),
  bNc6: goal("Add knight pressure to d4 and e5.", "Controla d4 y e5 con un caballo.", "d4", "e5"),
  bdxe4: goal("Trade the d-pawn for the e4 pawn.", "Cambia el peón d por el peón de e4.", "f3"),
  bBg6: goal(
    "Preserve the active bishop on the g6–f5 diagonal.",
    "Conserva el alfil activo en la diagonal g6–f5.",
    "f5",
  ),
  bh6: goal("Control g5 with a pawn and clear h7.", "Controla g5 con un peón y despeja h7.", "g5"),
  bcxd5: goal("Capture on d5 with the c-pawn.", "Captura en d5 con el peón c.", "e4"),
  bNf6: goal("Cover d5 and e4 with a knight.", "Controla d5 y e4 con un caballo.", "d5", "e4"),
  bBg4: goal(
    "Bring the light-squared bishop out to target f3.",
    "Saca el alfil de casillas blancas para apuntar a f3.",
    "f3",
  ),
  bBb4: goal(
    "Put the dark-squared bishop on the diagonal through c3.",
    "Lleva el alfil de casillas negras a la diagonal que pasa por c3.",
    "c3",
  ),
  bBxf3: goal(
    "Give up the bishop for the knight guarding d4.",
    "Cambia el alfil por el caballo que controla d4.",
    "e2",
  ),
  bNe7: goal(
    "Use a knight to cover d5 and g6.",
    "Controla d5 con un caballo que también apunte a g6.",
    "d5",
    "g6",
  ),
  bBe7: goal("Clear f8 and cover f6 with the bishop.", "Despeja f8 y controla f6 con el alfil.", "f6"),
  "bO-O": goal(
    "Shelter the king and bring the rook to the f-file.",
    "Resguarda al rey y lleva la torre a la columna f.",
  ),
  bNbd7: goal(
    "Develop the queenside knight to cover f6 and e5.",
    "Desarrolla el caballo de dama para controlar f6 y e5.",
    "f6",
    "e5",
  ),
  bexd5: goal("Capture on d5 with the e-pawn.", "Captura en d5 con el peón e.", "c4"),
  bdxc4: goal(
    "Release the central tension by taking the c4 pawn.",
    "Resuelve la tensión central al capturar el peón de c4.",
    "b3",
  ),
  bQb6: goal("Use the queen to put pressure on b2.", "Usa la dama para presionar b2.", "b2"),
  bNa6: goal("Move a knight to the rim to guard c7.", "Lleva un caballo al borde para proteger c7.", "c7"),
  be5: goal(
    "Occupy the center with a pawn controlling d4 and f4.",
    "Ocupa el centro con un peón que controle d4 y f4.",
    "d4",
    "f4",
  ),
  bNxd5: goal("Capture with a knight and control c3.", "Captura con un caballo y controla c3.", "c3"),
  bNb6: goal("Use a knight to cover d5 and c4.", "Controla d5 y c4 con un caballo.", "d5", "c4"),
  // Other opening plans can be legal here without following this branch.
  wc4: goal("Use the c-pawn to challenge d5.", "Disputa d5 con el peón c.", "d5"),
  wg3: goal(
    "Prepare to use g2 for the bishop and cover f4.",
    "Prepara g2 para el alfil y controla f4.",
    "f4",
  ),
  wh3: goal("Control g4 with the h-pawn.", "Controla g4 con el peón h.", "g4"),
  wb3: goal("Use the b-pawn to control c4.", "Controla c4 con el peón b.", "c4"),
  wBb5: goal(
    "Bring the light-squared bishop out to target c6.",
    "Saca el alfil de casillas blancas para apuntar a c6.",
    "c6",
  ),
  wBf4: goal(
    "Post the dark-squared bishop to cover e5.",
    "Coloca el alfil de casillas negras para controlar e5.",
    "e5",
  ),
  bg6: goal("Prepare g7 for the bishop and cover f5.", "Prepara g7 para el alfil y controla f5.", "f5"),
  bb6: goal("Use the b-pawn to control c5.", "Controla c5 con el peón b.", "c5"),
  ba6: goal("Use the a-pawn to cover b5.", "Controla b5 con el peón a.", "b5"),
  bd6: goal("Use the d-pawn to cover e5 and c5.", "Controla e5 y c5 con el peón d.", "e5", "c5"),
};

export type Option = Goal & { san: string };
function options(q: Exercise) {
  const game = new Chess(q.fen);
  return game.moves({ verbose: true }).flatMap((move) => {
    const description = goals[move.color + move.san];
    if (!description) return [];
    if (move.captured && move.captured !== (move.san === "Bxf3" ? "n" : "p")) return [];
    if (move.san === "Re1" && (game.get("e4")?.type !== "p" || game.get("e4")?.color !== "w")) return [];
    if (move.san === "g3" && game.get("f1")?.type !== "b") return [];
    if (move.san === "g6" && game.get("f8")?.type !== "b") return [];
    if (move.san === "e6" && move.from !== "e7") return [];
    if (move.san === "Qb6" && game.get("b2")?.color !== "w") return [];
    if (move.san === "Be2" && move.from !== "f1") return [];
    if (move.san === "Be7" && move.from !== "f8") return [];
    const after = new Chess(move.after);
    if (!description.targets.every((sq) => after.attackers(sq, move.color).includes(move.to))) return [];
    return [{ ...description, san: move.san }];
  });
}

const matches = new Map<string, Exercise[]>();
for (const exercise of book) {
  const key = positionKey(exercise.fen);
  matches.set(key, [...(matches.get(key) ?? []), exercise]);
}

function shuffle<T>(items: T[]) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function planQuestion(q: Exercise) {
  const courses = matches.get(positionKey(q.fen)) ?? [];
  const accepted = courses.filter((c) => q.solutions.includes(c.solutions[0]));
  const line = accepted.find((c) => c.line === q.line) ?? accepted[0];
  if (!line) return;
  const legal = options(q);
  const answer = legal.find((o) => o.san === line.solutions[0]);
  const excluded = new Set([...q.solutions, ...courses.flatMap((c) => c.solutions)]);
  const alternatives = shuffle(legal.filter((o) => !excluded.has(o.san))).slice(0, 2);
  if (!answer || alternatives.length < 2) return;
  return { q, line, answer, choices: shuffle([answer, ...alternatives]) };
}

export function planDeck(ranked: Recommendation[]) {
  const imported = ranked
    .map((r) => r.exercise)
    .filter(
      (q) => !!q.source && (q.kind === "opening" || q.kind === "game") && matches.has(positionKey(q.fen)),
    );
  const examples = new Map<string, Exercise>();
  for (const q of shuffle(book)) {
    if (!examples.has(q.title.en) && (q.ply ?? 0) >= 4) examples.set(q.title.en, q);
  }
  const seen = new Set<string>();
  const deck = [];
  for (const q of [...imported, ...examples.values()]) {
    const key = positionKey(q.fen);
    if (seen.has(key)) continue;
    const question = planQuestion(q);
    if (!question) continue;
    deck.push(question);
    seen.add(key);
    if (deck.length === 18) break;
  }
  return deck;
}
