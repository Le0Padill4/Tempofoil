import type { Lang } from "./courses";

const spanishPieces: Record<string, string> = { K: "R", Q: "D", R: "T", B: "A", N: "C" };
// Keep the engine, source PGN and saved answers in standard SAN.
export function notation(san: string, lang: Lang) {
  return lang === "es" ? san.replace(/^[KQRBN]|(?<==)[QRBN]/g, (piece) => spanishPieces[piece]) : san;
}
