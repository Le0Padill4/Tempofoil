import type { Color, PieceSymbol, Square } from "chess.js";
import type { Text } from "../courses.ts";
import { notationText } from "../notation.ts";

type Noun = { en: string; es: string; feminine: boolean };
export const nouns: Record<PieceSymbol, Noun> = {
  p: { en: "pawn", es: "peón", feminine: false },
  n: { en: "knight", es: "caballo", feminine: false },
  b: { en: "bishop", es: "alfil", feminine: false },
  r: { en: "rook", es: "torre", feminine: true },
  q: { en: "queen", es: "dama", feminine: true },
  k: { en: "king", es: "rey", feminine: false },
};
export const worth: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
export const el = (p: PieceSymbol) => (nouns[p].feminine ? "la " : "el ") + nouns[p].es;
export const del = (p: PieceSymbol) => (nouns[p].feminine ? "de la " : "del ") + nouns[p].es;
export const al = (p: PieceSymbol) => (nouns[p].feminine ? "a la " : "al ") + nouns[p].es;
export const upper = (s: string) => s.replace(/^\p{L}/u, (c) => c.toUpperCase());
export const sideName = (c: Color): Text =>
  c === "w" ? { en: "White", es: "las blancas" } : { en: "Black", es: "las negras" };
/** The piece with its square, "el alfil de c4" / "the bishop on c4". */
export const at = (p: PieceSymbol, s: Square): Text => ({
  en: `the ${nouns[p].en} on ${s}`,
  es: `${el(p)} de ${s}`,
});
export function list(items: readonly string[], lang: "en" | "es") {
  if (items.length < 2) return items[0] ?? "";
  const last = items[items.length - 1];
  return items.slice(0, -1).join(", ") + (lang === "es" ? " y " : " and ") + last;
}
export const listText = (items: readonly Text[]): Text => ({
  en: list(
    items.map((i) => i.en),
    "en",
  ),
  es: list(
    items.map((i) => i.es),
    "es",
  ),
});
export const squareList = (squares: readonly string[]): Text => ({
  en: list(squares, "en"),
  es: list(squares, "es"),
});
/** SAN stays canonical in data. Spanish prose shows C, A, T, D and R. */
export const localized = (t: Text): Text => ({ en: t.en, es: notationText(t.es, "es") });
