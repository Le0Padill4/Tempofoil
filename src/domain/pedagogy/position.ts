import { Chess, type Square } from "chess.js";
import { kingOf, material, matingMoves, minorsAtHome, other, ringPressure, vulnerable } from "./board.ts";
import { type ChessEvidence, type EducationalArrow, joinText, type Text, text, unique } from "./contracts.ts";
import type { LevelProfile } from "./level.ts";
import { pins, threats } from "./motifs.ts";
import { files, outposts, pawnStructure } from "./structure.ts";
import { at, listText, localized, sideName, squareList } from "./words.ts";

export type IdentifiedConcept = {
  conceptId: string;
  squares: Square[];
  text: Text;
  /** Urgent facts first. */
  weight: number;
  arrows?: EducationalArrow[];
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Facts about one position that can be recomputed from the board alone. */
export function identifyConcepts(fen: string): IdentifiedConcept[] {
  const b = new Chess(fen);
  const us = b.turn();
  const them = other(us);
  const out: IdentifiedConcept[] = [];
  const add = (conceptId: string, weight: number, squares: Square[], t: Text, arrows?: EducationalArrow[]) =>
    out.push({ conceptId, weight, squares, text: localized(t), arrows });
  if (b.isGameOver()) return out;
  const own = sideName(us);
  const rival = sideName(them);
  if (b.inCheck())
    add(
      "checks-captures-threats",
      100,
      [kingOf(b, us)],
      text(`${cap(own.en)} must answer a check.`, `${cap(own.es)} deben responder a un jaque.`),
    );
  // Naming the move would solve any exercise on this position.
  if (matingMoves(b).length)
    add(
      "mating-patterns",
      95,
      [kingOf(b, them)],
      text("There is a mate in one in this position.", "Hay un mate en una en esta posición."),
    );
  const danger = b.inCheck() ? undefined : threats(fen, them)[0];
  if (danger) {
    const mate = danger.kind === "mate";
    add(
      mate ? "king-safety" : "checks-captures-threats",
      mate ? 90 : 80,
      [danger.move.to],
      text(
        `${cap(rival.en)} threatens ${mate ? "mate with " : ""}${danger.move.san}.`,
        `${cap(rival.es)} amenazan ${mate ? "mate con " : ""}${danger.move.san}.`,
      ),
      [{ from: danger.move.from, to: danger.move.to, role: "threat" }],
    );
  }
  for (const color of [us, them]) {
    const who = sideName(color);
    const loose = vulnerable(b, color).filter((u) => u.type !== "p" && u.square !== danger?.move.to);
    if (loose.length) {
      const names = listText(loose.map((u) => at(u.type, u.square)));
      add(
        "piece-safety",
        color === them ? 85 : 78,
        loose.map((u) => u.square),
        text(
          `Material that can be won by exchanges: ${names.en}.`,
          `Material que se puede ganar con cambios: ${names.es}.`,
        ),
      );
    }
    const pin = pins(b, other(color))[0];
    if (pin)
      add(
        "pin",
        60,
        [pin.by.square, pin.front.square],
        text(
          `The piece on ${pin.front.square} is pinned from ${pin.by.square}.`,
          `La pieza de ${pin.front.square} está clavada desde ${pin.by.square}.`,
        ),
      );
    const pressure = ringPressure(b, color);
    const king = kingOf(b, color);
    if (pressure >= 4)
      add(
        "king-safety",
        55,
        [king],
        text(
          `${pressure} squares around the king on ${king} are attacked.`,
          `Hay ${pressure} casillas atacadas alrededor del rey de ${king}.`,
        ),
      );
    const home = minorsAtHome(b, color);
    if (home.length && b.moveNumber() <= 14) {
      const list = squareList(home);
      add(
        "piece-development",
        color === us ? 45 : 30,
        home,
        text(
          `${cap(who.en)} still has minor pieces at home on ${list.en}.`,
          `${cap(who.es)} aún tienen piezas menores sin desarrollar en ${list.es}.`,
        ),
      );
    }
    const pawns = pawnStructure(b, color);
    if (pawns.passed.length) {
      const list = squareList(pawns.passed);
      add(
        "passed-pawns",
        50,
        pawns.passed,
        text(`Passed pawns of ${who.en}: ${list.en}.`, `Peones pasados de ${who.es}: ${list.es}.`),
      );
    }
    if (pawns.isolated.length) {
      const list = squareList(pawns.isolated);
      add(
        "isolated-pawns",
        28,
        pawns.isolated,
        text(`Isolated pawns of ${who.en}: ${list.en}.`, `Peones aislados de ${who.es}: ${list.es}.`),
      );
    }
    if (pawns.doubled.length) {
      const list = squareList(pawns.doubled);
      add(
        "doubled-pawns",
        25,
        pawns.doubled,
        text(`Doubled pawns of ${who.en}: ${list.en}.`, `Peones doblados de ${who.es}: ${list.es}.`),
      );
    }
    const post = outposts(b, color).find((s) => b.get(s)?.color === color && b.get(s)?.type === "n");
    if (post)
      add(
        "outposts",
        40,
        [post],
        text(
          `The knight on ${post} stands on an outpost.`,
          `El caballo de ${post} está en un puesto avanzado.`,
        ),
      );
  }
  const open = files(b).open;
  if (open.length && open.length <= 3)
    add(
      "open-files",
      32,
      [],
      open.length === 1
        ? text(`The ${open[0]}-file is open.`, `La columna ${open[0]} está abierta.`)
        : text(`Open files: ${open.join(", ")}.`, `Columnas abiertas: ${open.join(", ")}.`),
    );
  return out.sort((l, r) => r.weight - l.weight);
}

export type PositionExplanation = {
  fen: string;
  short: Text;
  detailed: Text;
  concepts: IdentifiedConcept[];
  squares: Square[];
  arrows: EducationalArrow[];
  evidence: ChessEvidence[];
  /** Points of material, positive for White. It is a count and not an evaluation. */
  material: number;
};
export function explainPosition(fen: string, level: LevelProfile): PositionExplanation {
  const b = new Chess(fen);
  const concepts = identifyConcepts(fen);
  const score = material(b, "w") - material(b, "b");
  const n = Math.abs(score);
  const balance = score
    ? text(
        `${score > 0 ? "White" : "Black"} is ahead by ${n} ${n === 1 ? "point" : "points"} of material.`,
        `${score > 0 ? "Las blancas" : "Las negras"} tienen ${n} ${n === 1 ? "punto" : "puntos"} más de material.`,
      )
    : text("Material is even.", "El material está igualado.");
  const over = b.isCheckmate()
    ? text("The game is over: it is checkmate.", "La partida terminó: es jaque mate.")
    : b.isGameOver()
      ? text("The game is over: it is a draw.", "La partida terminó: son tablas.")
      : undefined;
  const chosen = concepts.slice(0, level.points + 1);
  return {
    fen,
    short: over ?? chosen[0]?.text ?? balance,
    detailed: over ?? joinText([...chosen.map((c) => c.text), balance]),
    concepts,
    squares: unique(chosen.flatMap((c) => c.squares)).slice(0, 8),
    arrows: chosen.flatMap((c) => c.arrows ?? []),
    evidence: [{ source: "board", fact: over ? "game-over" : "position-facts", fen, value: score }],
    material: score,
  };
}
