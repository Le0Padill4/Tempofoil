import { DEFAULT_POSITION } from "chess.js";
import { useMemo } from "react";
import type { Assessment } from "../domain/analysis";
import type { Lang } from "../domain/courses";
import { exact, isBookMove, lookup, through } from "../infrastructure/eco";
import { EducationalMatch } from "./EducationalMatch";
import { tr } from "./Practice";

export function ReviewOrigin({
  start,
  move,
  after,
  history,
  deviation,
  lang,
}: {
  start: string;
  move: Assessment;
  after: string;
  history: string[];
  deviation: boolean;
  lang: Lang;
}) {
  const t = tr(lang);
  const moves = useMemo(() => [...history, move.san], [history, move.san]);
  const branch = start === DEFAULT_POSITION ? exact(moves) : [];
  const book = isBookMove(move.fen, move.san);
  const name = branch.find((l) => l.moves.length === moves.length) ?? lookup(after);
  const transposed = !branch.length && through(after).length > 0;
  return (
    <>
      <span>
        {transposed
          ? t("Transposition", "Transposición")
          : book
            ? name
              ? t("Known variation", "Variante conocida")
              : t("Theory move", "Movimiento de teoría")
            : t("Outside catalog", "Fuera del catálogo")}
      </span>
      {name && (
        <span>
          {name.eco} · {lang === "es" ? name.nameEs : name.name}
        </span>
      )}
      {deviation && <span>{t("Repertoire deviation", "Desviación del repertorio")}</span>}
      {start === DEFAULT_POSITION && !branch.length && <EducationalMatch moves={moves} lang={lang} />}
    </>
  );
}
