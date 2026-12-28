import { Chess } from "chess.js";
import { reviewKind } from "../domain/classification";
import { principle } from "../domain/analysis";
import { useMemo, type ReactNode } from "react";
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
  played?: Evaluation;
  after?: Evaluation;
  recorded: string[];
  visit: (count: number, variation?: string[]) => void;
  stage: ReviewStage;
  choose: (stage: ReviewStage) => void;
  verified: boolean;
  retry: () => void;
  children: ReactNode;
  own: boolean;
  lang: Lang;
  notationLang: Lang;
}
export function ReviewDecision({
  move,
  root,
  played,
  after,
  recorded,
  visit,
  stage,
  choose,
  verified,
  retry,
  children,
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
  const kind = solution ? "best" : reviewKind(move);
  const showPlayed = stage === "played" || (verified && !move.solutions.includes(move.san));
  const consequence = facts?.consequences[0];
  const danger = move.grade !== "uncertain" && move.grade !== "forced" && move.loss >= 5;
  const reason = () => {
    if (solution && best) {
      if (facts?.better[0]) return text(facts.better[0][lang]);
      return text(best.san + " " + principle(best, move.fen)[lang === "en" ? 0 : 1] + ".");
    }
    if (move.grade === "uncertain")
      return t(
        "The search was inconclusive. Try a deeper analysis.",
        "La búsqueda fue insuficiente. Prueba un análisis más profundo.",
      );
    if (move.grade === "forced")
      return t(
        "There is only one legal reply. Can you find it?",
        "Solo hay una respuesta legal. ¿Puedes encontrarla?",
      );
    if (stage === "played" && consequence && !consequence[lang].includes(move.best))
      return text(consequence[lang]);
    if (showPlayed && move.classification === "miss" && best?.mate)
      return t(
        "There was a forced mate. Check every way to attack the king.",
        "Había mate forzado. Busca todos los jaques posibles.",
      );
    if (danger && move.played?.mate && move.played.cp * (move.color === "w" ? 1 : -1) < 0)
      return t(
        "This allows forced mate. Find a way to protect the king.",
        "Permite mate forzado. Busca cómo proteger al rey.",
      );
    if (stage === "played" && facts?.played[1])
      return t("Calculate the reply ", "Calcula la respuesta ") + san(facts.played[1].san) + ".";
    return one;
  };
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
  return (
    <>
      <div className="rv-message" aria-live="polite">
        <div className="rv-pair">
          <strong>
            {solution
              ? friendly + " · " + san(best.san)
              : showPlayed
                ? original + " · " + san(move.san)
                : name + " · " + board.moveNumber()}
          </strong>
          {kind && (
            <b className={solution ? "rv-positive" : danger ? "rv-error" : undefined}>
              <Badge kind={kind} decorative lang={lang} />
              {classNameFor(kind, lang)}
            </b>
          )}
        </div>
        <p>{reason()}</p>
      </div>
      {verified && (
        <div className="rv-actions">
          <button className="primary" type="button" onClick={retry}>
            {t("Retry", "Reintentar")}
          </button>
          <button
            type="button"
            data-stage="solution"
            aria-pressed={solution}
            onClick={() => choose("solution")}
          >
            {solution
              ? t("Replay best move", "Repetir mejor jugada")
              : t("Show best move", "Ver mejor jugada")}
          </button>
        </div>
      )}
      <fieldset className="rv-stage" aria-label={t("Decision view", "Vista de la decisión")}>
        <button
          type="button"
          data-stage="before"
          aria-pressed={stage === "before"}
          onClick={() => choose("before")}
        >
          {t("Before", "Antes")}
        </button>
        <button
          type="button"
          data-stage="played"
          aria-pressed={stage === "played"}
          onClick={() => choose("played")}
        >
          {solution
            ? t("Back to game", "Volver a la partida")
            : own
              ? t("Your move", "Tu jugada")
              : t("Their move", "Jugada rival")}
        </button>
        {children}
      </fieldset>
      {solution && verified && (
        <div className="rv-comparison stack">
          <small>{t("White evaluation", "Evaluación de blancas")}</small>
          <div className="rv-comparison-scores">
            <div>
              {t("Before", "Antes")}
              <b>{scoreText(root)}</b>
            </div>
            <div>
              {san(move.san)}
              <b>{played ? scoreText(played) : "—"}</b>
            </div>
            <div>
              {san(best.san)}
              <b>{after ? scoreText(after) : "—"}</b>
            </div>
          </div>
          {move.san !== best.san && (
            <p>
              {consequence ? (
                <>
                  <strong>
                    {t("After ", "Tras ")}
                    {san(move.san)} ·{" "}
                  </strong>
                  {text(consequence[lang])}
                </>
              ) : (
                text(move.explanation[lang])
              )}
            </p>
          )}
          {facts?.best[1] && (
            <button
              type="button"
              onClick={() =>
                visit(
                  2,
                  facts.best.slice(0, 2).map((m) => m.san),
                )
              }
            >
              {t("Try the best reply", "Probar la mejor respuesta")} · {san(facts.best[1].san)}
            </button>
          )}
          {sequence("record", t("Recorded game", "Partida registrada"), recorded)}
          {facts &&
            facts.played.length > 1 &&
            sequence(
              "reply",
              t("Stockfish after the move · hypothetical", "Stockfish tras la jugada · hipótesis"),
              facts.played.map((m) => m.san),
            )}
          {sequence(
            "best",
            t("Stockfish recommendation · hypothetical", "Recomendación de Stockfish · hipótesis"),
            facts?.best.map((m) => m.san) ?? [best.san],
          )}
          {move.tactical && <p>{text(move.tactical[lang])}</p>}
          <details>
            <summary>{t("Calculation details", "Detalles del cálculo")}</summary>
            <small>
              D{move.depth} · {move.loss} pp {t("expected loss", "de pérdida esperada")}
              {move.cpLoss !== undefined && " · " + move.cpLoss + " cp"}
            </small>
          </details>
        </div>
      )}
    </>
  );
}
