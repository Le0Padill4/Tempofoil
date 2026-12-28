import type { Lang } from "./courses";

const spanishPieces: Record<string, string> = { K: "R", Q: "D", R: "T", B: "A", N: "C" };
// Keep the engine, source PGN and saved answers in standard SAN.
export function notation(san: string, lang: Lang) {
  return lang === "es" ? san.replace(/^[KQRBN]|(?<==)[QRBN]/g, (piece) => spanishPieces[piece]) : san;
}

/** Format isolated SAN tokens embedded in an existing bilingual explanation. */
export function notationText(text: string, lang: Lang) {
  return lang === "en"
    ? text
    : text.replace(
        /(?<![\p{L}\p{N}])(?:[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h](?:x[a-h])?[18]=[QRBN])[+#]?(?![\p{L}\p{N}])/gu,
        (token) => notation(token, lang),
      );
}
