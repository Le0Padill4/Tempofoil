import type { AtlasLine } from "../domain/eco";
import { notation } from "../domain/notation";
import type { Color, Lang } from "../domain/courses";
import { londonLines } from "../domain/london";

export { notation };
export const londonMain = londonLines[0];
export const londonChapter = (id?: string) => londonLines.find((entry) => entry.id === id);
export function isLondonSystem(line: AtlasLine) {
  return line.moves[0] === "d4" && line.name.includes("London System");
}
export function exploreUrl(line: AtlasLine, color: Color) {
  return "#openings/eco/" + (color === "b" ? "b:" : "") + (line.sourceId ?? line.id);
}
export function studyUrl(id: string, color: Color = "w") {
  if (color === "b") return "#openings/black/" + id;
  return id === londonMain.id ? "#openings/london" : "#openings/learn/" + id;
}

export function numbered(san: string, ply: number, lang: Lang) {
  return 1 + Math.floor(ply / 2) + (ply % 2 ? "…" : ".") + notation(san, lang);
}

// A later chapter can transpose back to the main line. Describe only the
// first difference, not a permanent change of opening.
export function firstChange(moves: string[], reference: string[], lang: Lang) {
  const i = moves.findIndex((move, i) => move !== reference[i]);
  if (i < 0) return;
  const move = numbered(moves[i], i, lang);
  return reference[i]
    ? move + (lang === "es" ? " en lugar de " : " instead of ") + notation(reference[i], lang)
    : move;
}

export function londonDetour(ply: number, san: string, expected: string, lang: Lang) {
  if (!ply && san === "b4")
    return lang === "es"
      ? "1.b4 inicia la apertura Polaca. En el Londres, mueve el peón de dama para abrir la diagonal del alfil de c1."
      : "1.b4 starts the Polish Opening. In the London, move the queen’s pawn to free the bishop on c1.";
  if (ply === 2 && expected === "Nf3" && san === "Bf4")
    return lang === "es"
      ? "Af4 también sirve para el Londres. Es otro orden. En la línea clásica, primero refuerza d4 con el caballo."
      : "Bf4 also leads to the London. In the classical move order, defend d4 with the knight first.";
  if (ply === 2 && expected === "Bf4" && san === "Nf3")
    return lang === "es"
      ? "Cf3 sigue el orden clásico. En el Londres acelerado, el alfil sale antes que el caballo."
      : "Nf3 follows the classical order. In the Accelerated London, the bishop comes out before the knight.";
  if (ply === 4 && expected === "Bf4" && san === "e3")
    return lang === "es"
      ? "El peón en e3 cerraría la diagonal del alfil de c1. Sácalo antes de reforzar d4 con ese peón."
      : "The pawn on e3 would block the bishop on c1. Develop that bishop before supporting d4 with the pawn.";
  if (ply === 8 && expected === "Nbd2" && san === "Nc3")
    return lang === "es"
      ? "En c3, el caballo ocuparía la casilla que necesita tu peón. Busca otra salida para el caballo de b1."
      : "On c3, the knight would occupy the square needed by your pawn. Find another route for the b1 knight.";
}

// Only used after White has completed a move in the demonstration or guided
// lesson. The blind drill never shows these arrows.
export function londonEffect(san: string, lang: Lang) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  switch (san) {
    case "d4":
      return {
        arrows: ["c1f4"],
        marks: ["e5"],
        why: t(
          "The pawn controls e5. Follow the arrow from c1 to f4. That bishop was blocked by your pawn on d2.",
          "El peón controla e5. Sigue la flecha de c1 a f4. Antes de mover el peón de d2, el alfil no podía salir por ahí.",
        ),
      };
    case "Nf3":
      return {
        arrows: ["f3d4"],
        marks: ["e5"],
        why: t(
          "The knight protects d4. It also controls e5 together with the pawn.",
          "El caballo protege d4. Además, tanto el caballo como el peón controlan e5.",
        ),
      };
    case "Bf4":
      return {
        arrows: ["f4e5"],
        marks: ["e3"],
        why: t(
          "Your bishop helps control e5. Now a pawn on e3 would be behind it, leaving the bishop active.",
          "Tu alfil refuerza el control de e5. Ahora el peón de e3 quedaría detrás del alfil, sin encerrarlo.",
        ),
      };
    case "e3":
      return {
        arrows: ["e3d4"],
        marks: ["f1"],
        why: t(
          "The e3 pawn can recapture on d4. The f1 bishop can now come out.",
          "Si las negras capturan en d4, el peón de e3 puede recapturar. Tu alfil de f1 ya tiene salida.",
        ),
      };
    case "Nbd2":
      return {
        arrows: ["d2e4"],
        marks: ["c3"],
        why: t(
          "This knight covers e4. On c3 it would have blocked the pawn you need to complete the triangle.",
          "El caballo controla e4. Si lo hubieras llevado a c3, habría bloqueado al peón que necesitas para completar el triángulo.",
        ),
      };
    case "c3":
      return {
        arrows: ["c3d4", "e3d4"],
        marks: ["f4"],
        why: t(
          "Here is the triangle. Both pawns guard d4, and the bishop on f4 is active outside the pawn chain.",
          "Ya tienes el triángulo. Los dos peones protegen d4 y el alfil de f4 queda activo fuera de la cadena.",
        ),
      };
  }
}

export function shuffleUrl(id: string, color: Color) {
  return "#openings/shuffle/" + color + ":" + id;
}
