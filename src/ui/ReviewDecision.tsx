import { retryLesson } from "../domain/retry-teacher";
import { Chess } from "chess.js";
import { qualityOf, replayTracks, type Replay } from "../domain/review-learning";
import { outcomeNote } from "../domain/classification";
import { ReviewImpact } from "./ReviewImpact";
import { Eye, RotateCcw, ArrowRight, ScanSearch, CircleCheck } from "lucide-react";
import { ReviewInsight } from "./ReviewInsight";
import "./review-personal.css";
import { principle } from "../domain/analysis";
import { useMemo, useState, type ReactNode } from "react";
import type { Assessment, Evaluation, Score } from "../domain/analysis";
import type { Lang } from "../domain/courses";
import type { ReviewStage } from "../application/game-review";
import { type immediateContrast, reviewAdvice } from "../domain/review-facts";
import { notation, notationText } from "../domain/notation";
import { tr } from "./Practice";
import { MoveClassificationBadge as Badge, classNameFor } from "./MoveClassificationBadge";

export function scoreText(s: Score) {
  if (s.mate !== undefined) return s.mate === 0 ? "#" : `${s.mate < 0 ? "−" : ""}M${Math.abs(s.mate)}`;
  return (s.cp > 0 ? "+" : "") + (s.cp / 100).toFixed(2);
}
interface Props {
  contrast?: ReturnType<typeof immediateContrast>;
  move: Assessment;
  history: string[];
  next?: Assessment;
  elo?: number;
  opening?: string;
  context?: ReactNode;
  walk: (replay: Replay) => void;
  analyze: () => void;
  running: boolean;
  calculating: boolean;
  root: Evaluation;
  played?: Evaluation;
  after?: Evaluation;
  recorded: string[];
  prefix?: readonly import("chess.js").Move[];
  visit: (count: number, variation?: string[]) => void;
  stage: ReviewStage;
  choose: (stage: ReviewStage) => void;
  verified: boolean;
  retry: () => void;
  demonstrate?: () => void;
  children: ReactNode;
  own: boolean;
  lang: Lang;
  notationLang: Lang;
}
export function ReviewDecision({
  contrast,
  move,
  history,
  next,
  elo,
  opening,
  context,
  walk,
  analyze,
  running,
  calculating,
  root,
  played,
  after,
  recorded,
  prefix,
  visit,
  stage,
  choose,
  verified,
  retry,
  demonstrate,
  children,
  own,
  lang,
  notationLang,
}: Props) {
  const t = tr(lang),
    text = (s: string) => notationText(s, notationLang),
    san = (s: string) => notation(s, notationLang);
  const [why, explain] = useState(false);
  const facts = useMemo(() => reviewAdvice(move, root), [move, root]);
  const board = useMemo(() => new Chess(move.fen), [move.fen]);
  const best = root.lines[0],
    solution = stage === "solution";
  const original = own ? t("You played", "Jugaste") : t("Opponent", "Rival");
  const friendly = move.color === "w" ? t("White", "Blancas") : t("Black", "Negras");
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
  const quality = qualityOf(move, root);
  const kind = solution || quality === "equivalent" ? "best" : quality;
  const equivalent = !solution && quality === "equivalent";
  const showImpact = stage !== "before";
  const consequence = contrast?.effect ?? facts?.consequences[0];
  const danger = move.grade !== "uncertain" && move.grade !== "forced" && move.loss >= 5;
  const prompt = useMemo(
    () =>
      own && verified && facts?.best[0] ? retryLesson(move.fen, facts.best[0].san, lang).question : undefined,
    [own, verified, facts, move.fen, lang],
  );
  const reason = () => {
    if (contrast && (stage !== "before" || own)) {
      return text(
        (solution ? contrast.solution : stage === "played" ? contrast.effect : contrast.question)[lang],
      );
    }
    if (solution && best) {
      const note = outcomeNote(move, root);
      if (note) return text(note[lang]);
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
    if (prompt && stage === "before") return prompt;
    if (stage === "played" && consequence && !consequence[lang].includes(move.best))
      return text(consequence[lang]);
    if (move.classification === "miss" && best?.mate)
      return t(
        "There was a forced mate. Check every way to attack the king.",
        "Había mate forzado. Busca todos los jaques posibles.",
      );
    if (danger && move.played?.mate && move.played.cp * (move.color === "w" ? 1 : -1) < 0)
      return t(
        "This allows forced mate. Find a way to protect the king.",
        "Permite mate forzado. Busca cómo proteger al rey.",
      );
    if (equivalent)
      return t(
        "The alternatives are close. Compare the distinct plans they support.",
        "La diferencia es pequeña. Compara qué plan permite cada jugada.",
      );
    if (danger && facts?.played[1]?.captured)
      return (
        t("The reply attacks material on ", "La respuesta captura material en ") +
        facts.played[1].to +
        t(". Could you prevent it?", ". ¿Podías impedirlo?")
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
      <section
        className="rv-message"
        aria-label={t("Brief explanation", "Explicación breve")}
        aria-live="polite"
      >
        <div className="rv-pair">
          <strong>
            {board.moveNumber()}
            {move.color === "w" ? ". " : "… "}
            {solution ? friendly + " · " + san(best.san) : original + " · " + san(move.san)}
          </strong>
          {kind && (
            <b className={solution ? "rv-positive" : danger ? "rv-error" : undefined}>
              <Badge kind={kind} decorative lang={lang} />
              {equivalent ? t("Equivalent alternative", "Alternativa equivalente") : classNameFor(kind, lang)}
            </b>
          )}
        </div>
        <p key={stage}>{reason()}</p>
      </section>
      {verified && (
        <div className="rv-actions">
          <button
            className="primary"
            type="button"
            title={t("Retry without hints", "Reintentar sin pistas")}
            onClick={retry}
          >
            <RotateCcw aria-hidden="true" />
            {t("Retry", "Reintentar")}
          </button>
          <button
            type="button"
            data-stage="solution"
            aria-pressed={solution}
            onClick={() => choose("solution")}
          >
            <Eye aria-hidden="true" />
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
      {showImpact && (
        <ReviewImpact
          move={move}
          root={root}
          lang={lang}
          notationLang={notationLang}
          showBest={solution || why}
        >
          {contrast && stage === "played" && (
            <button
              type="button"
              className="plain rv-proof"
              onClick={() =>
                walk({
                  tracks: [
                    {
                      kind: recorded[1] === contrast.reply.san ? "record" : "reply",
                      moves: [move.san, contrast.reply.san],
                    },
                  ],
                  choice: 0,
                  at: 2,
                  replyOnly: true,
                })
              }
            >
              <ArrowRight aria-hidden="true" />
              {t("See reply", "Ver respuesta")} · {san(contrast.reply.san)}
            </button>
          )}
        </ReviewImpact>
      )}
      <div className="rv-facts">
        {context}
        <span className="rv-engine-depth">
          {move.checked && move.stability === "consistent" && <CircleCheck aria-hidden="true" />}
          Stockfish · D{move.depth}
        </span>
        {move.stability === "changed" && move.grade !== "uncertain" && (
          <span className="rv-sensitive">{t("Varies with depth", "Varía al profundizar")}</span>
        )}
        {!showImpact && move.grade !== "uncertain" && move.grade !== "forced" && (
          <span>
            {t("Loss", "Pérdida")} · {move.loss.toLocaleString(lang, { maximumFractionDigits: 2 })} pp
          </span>
        )}
      </div>
      <div className="rv-follow-up">
        <button
          type="button"
          aria-expanded={why}
          onClick={() => {
            if (!why) demonstrate?.();
            explain(!why);
          }}
        >
          {t("Why?", "¿Por qué?")}
        </button>
        {verified && (
          <button
            type="button"
            onClick={() => {
              const tracks = replayTracks(move, root, recorded, prefix);
              const choice = tracks.findIndex((item) => item.kind === "best");
              if (choice >= 0) walk({ tracks, choice, at: 0 });
            }}
          >
            {t("Compare variations", "Comparar variantes")}
          </button>
        )}
        <button
          type="button"
          disabled={running}
          onClick={() => {
            demonstrate?.();
            analyze();
          }}
        >
          <ScanSearch aria-hidden="true" />
          {calculating ? t("Calculating…", "Calculando…") : t("Deepen analysis", "Profundizar análisis")}
        </button>
      </div>
      {why && !showImpact && (
        <ReviewImpact move={move} root={root} lang={lang} notationLang={notationLang} showBest />
      )}
      {why && (
        <ReviewInsight
          {...{ move, root, facts, contrast, history, next, elo, opening, recorded, lang, notationLang }}
        />
      )}
      {solution && verified && (
        <div className="rv-comparison stack">
          <small>{t("White evaluation", "Evaluación de blancas")}</small>
          <div className="rv-comparison-scores">
            <div>
              {t("Before", "Antes")}
              <b>{scoreText(root)}</b>
            </div>
            <div>
              <ArrowRight aria-hidden="true" />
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
              Stockfish 19.0.2 Lite · D{move.depth} · {move.loss} pp{" "}
              {t("expected loss", "de pérdida esperada")}
              {move.cpLoss !== undefined && " · " + move.cpLoss + " cp"}
            </small>
            <p>
              {move.stability === "consistent"
                ? t(
                    "The verification search supported the evaluation.",
                    "La segunda búsqueda confirmó la evaluación.",
                  )
                : move.stability === "changed"
                  ? t(
                      "The estimate changed with depth. Study it again before drawing conclusions.",
                      "La estimación varió al profundizar. Conviene comprobar la línea de nuevo.",
                    )
                  : t("A limited search can miss tactics.", "Una búsqueda limitada puede omitir recursos.")}
            </p>
            <p>
              {t(
                "Expected points lost out of 100 are estimated from the same starting position and depth.",
                "La pérdida en puntos sobre 100 se estima desde la misma posición y a la misma profundidad.",
              )}
            </p>
          </details>
        </div>
      )}
    </>
  );
}
