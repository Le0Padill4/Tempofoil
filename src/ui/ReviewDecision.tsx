import { Chess } from "chess.js";
import { useMemo } from "react";
import type { Assessment, Evaluation, Score } from "../domain/analysis";
import type { Lang } from "../domain/courses";
import type { ReviewStage } from "../application/game-review";
import { reviewAdvice } from "../domain/review-facts";
import { notation, notationText } from "../domain/notation";
import { tr } from "./Practice";
import { MoveClassificationBadge as Badge, classNameFor } from "./MoveClassificationBadge";

export function scoreText(s: Score) {
  if (s.mate !== undefined) return s.mate === 0 ? "#" : `${s.mate < 0 ? "−" : ""}M${Math.abs(s.mate)}`;
  return (s.cp > 0 ? "+" : "") + (s.cp / 100).toFixed(2);
}
interface Props {
  move: Assessment;
  root: Evaluation;
  recorded: string[];
  visit: (count: number, variation?: string[]) => void;
  stage: ReviewStage;
  choose: (stage: ReviewStage) => void;
  verified: boolean;
  own: boolean;
  lang: Lang;
  notationLang: Lang;
}
export function ReviewDecision({
  move,
  root,
  recorded,
  visit,
  stage,
  choose,
  verified,
  own,
  lang,
  notationLang,
}: Props) {
  const t = tr(lang),
    text = (s: string) => notationText(s, notationLang),
    san = (s: string) => notation(s, notationLang);
  const facts = useMemo(() => reviewAdvice(move, root), [move, root]);
  const board = useMemo(() => new Chess(move.fen), [move.fen]);
  const best = root.lines[0],
    solution = stage === "solution";
  const original = own ? t("You played", "Jugaste") : t("Opponent", "Rival");
  const friendly = move.color === "w" ? t("White", "Blancas") : t("Black", "Negras");
  const name =
    move.color === "w" ? t("White to move", "Juegan blancas") : t("Black to move", "Juegan negras");
  const threatened = board
    .board()
    .flatMap((rank) =>
      rank.flatMap((p) =>
        p &&
        p.color === move.color &&
        p.type !== "p" &&
        board.isAttacked(p.square, move.color === "w" ? "b" : "w")
          ? [p.square]
          : [],
      ),
    );
  const one = board.inCheck()
    ? t(
        "You are in check. Compare king moves, captures and blocks.",
        "Hay jaque. Compara salidas del rey, capturas y bloqueos.",
      )
    : threatened.length
      ? t("Under attack on ", "Bajo ataque en ") +
        threatened.join(", ") +
        t(
          ". Compare a defense with a stronger counterthreat.",
          ". Compara una defensa con una amenaza más fuerte.",
        )
      : move.phase === "opening"
        ? t(
            "Check central pressure and king safety. Calculate the opponent’s strongest reply.",
            "Revisa el centro y la seguridad del rey. Calcula la mejor respuesta rival.",
          )
        : move.phase === "endgame"
          ? t(
              "Compare king activity, pawn races and forcing moves.",
              "Compara la actividad de los reyes, las carreras de peones y las jugadas forzadas.",
            )
          : t(
              "Look for checks, captures and threats for both sides.",
              "Busca jaques, capturas y amenazas de ambos bandos.",
            );
  const consequences = solution ? facts?.better : facts?.consequences;
  const path = solution ? facts?.best : facts?.played;
  const sequence = (kind: "record" | "reply" | "best", label: string, moves: string[]) => (
    <div className="rv-sequence" data-line={kind}>
      <small>{label}</small>
      <div className="row">
        {moves.map((s, index) => (
          <button
            key={String(index) + s}
            type="button"
            onClick={() => visit(index + 1, kind === "record" ? undefined : moves.slice(0, index + 1))}
          >
            {san(s)}
          </button>
        ))}
      </div>
      {kind === "record" && moves.length === 1 && (
        <small>{t("Last recorded move", "Última jugada registrada")}</small>
      )}
    </div>
  );
  const compare = (
    <>
      <small>
        {original} · {san(move.san)} {move.played && scoreText(move.played)} ·{" "}
        {move.classification && classNameFor(move.classification, lang)}
      </small>
      <small>
        {t("Best continuation", "Mejor continuación")} · {san(best.san)} {scoreText(best)}
      </small>
      <small>
        {t("White evaluation", "Evaluación de blancas")} · D{move.depth} · {move.loss} pp{" "}
        {t("expected loss", "de pérdida esperada")}
        {move.cpLoss !== undefined && " · " + move.cpLoss + " cp"}
      </small>
      {sequence("record", t("Recorded game", "Partida registrada"), recorded)}
      {facts &&
        facts.played.length > 1 &&
        sequence(
          "reply",
          t("Stockfish after the move · hypothetical", "Stockfish tras la jugada · hipótesis"),
          facts.played.map((m) => m.san),
        )}
      {facts &&
        sequence(
          "best",
          t("Stockfish recommendation · hypothetical", "Recomendación de Stockfish · hipótesis"),
          facts.best.map((m) => m.san),
        )}
      {move.tactical && <p>{text(move.tactical[lang])}</p>}
    </>
  );
  return (
    <>
      <fieldset className="rv-stage" aria-label={t("Decision view", "Vista de la decisión")}>
        {(["before", "played", "solution"] as const).map((s) => (
          <button
            key={s}
            className="rv-stage-choice"
            data-stage={s}
            aria-pressed={stage === s}
            disabled={s === "solution" && !verified}
            onClick={() => choose(s)}
          >
            {s === "before"
              ? t("Before", "Antes")
              : s === "played"
                ? own
                  ? t("Your move", "Tu jugada")
                  : t("Their move", "Jugada rival")
                : t("Solution", "Solución")}
          </button>
        ))}
      </fieldset>
      {stage === "before" ? (
        <div aria-live="polite">
          <strong>
            {name} · {board.moveNumber()}
          </strong>
          <p>{one}</p>
        </div>
      ) : (
        <>
          <div className="rv-pair" aria-live="polite">
            <strong>
              {solution ? friendly : original} · {san(solution ? best.san : move.san)}
            </strong>
            {solution ? (
              <b className="rv-positive">
                <Badge kind="best" decorative lang={lang} />
                {classNameFor("best", lang)}
              </b>
            ) : (
              move.classification && (
                <b className={move.loss >= 5 ? "rv-error" : "rv-positive"}>
                  <Badge kind={move.classification} lang={lang} decorative />
                  {classNameFor(move.classification, lang)}
                </b>
              )
            )}
          </div>
          {path?.[0] && (
            <p>
              {path[0].from} → {path[0].to}
              {path[1] && " · " + t("Possible reply", "Respuesta posible") + " " + san(path[1].san)}
            </p>
          )}
          {consequences?.slice(0, 2).map((f) => (
            <p key={f.en}>{text(f[lang])}</p>
          ))}
          {((solution && !best.san.endsWith("#")) || !consequences?.length) && (
            <p>{text(move.explanation[lang])}</p>
          )}
        </>
      )}
      {verified ? (
        solution ? (
          <div className="rv-comparison stack">{compare}</div>
        ) : (
          <details key={move.ply + stage} className="rv-comparison">
            <summary>{t("Compare with the solution", "Comparar con la solución")}</summary>
            <div className="stack">{compare}</div>
          </details>
        )
      ) : (
        <small>
          {t(
            "The engine could not verify a solution. Try a deeper search.",
            "El motor no pudo verificar una solución. Prueba una búsqueda más profunda.",
          )}
        </small>
      )}
    </>
  );
}
