import type { Text } from "../../domain/pedagogy/contracts.ts";
import { text } from "../../domain/pedagogy/contracts.ts";

export const errorCodes = [
  "invalid-input",
  "unsupported-position",
  "illegal-move",
  "not-found",
  "no-evidence",
  "refused",
] as const;
export type ErrorCode = (typeof errorCodes)[number];
export type EngineError = {
  code: ErrorCode;
  /** Ready to show to the learner. */
  message: Text;
  /** True when more data (an analysis, a game, a valid move) would solve it. */
  recoverable: boolean;
  detail?: string;
};
export type Result<T> = { ok: true; value: T } | { ok: false; error: EngineError };

const messages: Record<ErrorCode, Text> = {
  "invalid-input": text(
    "Some data is missing or has the wrong format.",
    "Falta algún dato o tiene un formato incorrecto.",
  ),
  "unsupported-position": text(
    "This position is not valid in standard chess.",
    "Esta posición no es válida en el ajedrez estándar.",
  ),
  "illegal-move": text("That move is not legal here.", "Esa jugada no es legal aquí."),
  "not-found": text("That content does not exist.", "Ese contenido no existe."),
  "no-evidence": text(
    "There is not enough analysis for a reliable answer. Analyze the position and try again.",
    "No hay análisis suficiente para una respuesta fiable. Analiza la posición y vuelve a intentarlo.",
  ),
  refused: text(
    "This position does not make a reliable exercise.",
    "Con esta posición no se puede crear un ejercicio fiable.",
  ),
};
export const success = <T>(value: T): Result<T> => ({ ok: true, value });
export const failure = (code: ErrorCode, detail?: string, message: Text = messages[code]): Result<never> => ({
  ok: false,
  error: {
    code,
    message,
    detail,
    recoverable: code === "no-evidence" || code === "illegal-move" || code === "invalid-input",
  },
});
