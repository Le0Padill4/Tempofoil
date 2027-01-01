import { useMemo } from "react";
import { ChevronDown, Clock3, Crosshair, ArrowRight } from "lucide-react";
import type { PersonalReports } from "../domain/performance";
import { gameRating, typicalGameRating, canDeclarePace } from "../domain/game-rating";
import { MIN_RATING_DECISIONS } from "../domain/rating-quality";
import type { Analysis } from "../domain/analysis";
import type { Game } from "../domain/game";
import type { Lang } from "../domain/courses";
import { Piece } from "./Board";
import "./game-rating.css";

type Props = {
  game: Game;
  analysis?: Analysis;
  history?: PersonalReports;
  lang: Lang;
};

type RatingProps = Pick<Props, "game" | "analysis" | "lang">;
type Estimate = ReturnType<typeof gameRating>;

function ratingReason(estimate: Estimate, lang: Lang, game: Game) {
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  switch (estimate.status) {
    case "setup":
      return t("Se necesita la posición inicial normal", "Standard starting position required");
    case "bot":
      return t("Partida de ejemplo o contra un bot", "Sample game or bot opponent");
    case "unsupported":
      return estimate.speed === "?" &&
        game.timeControl === "?" &&
        !game.perspectives?.some((p) => p.timeControl !== "?" || p.timeClass)
        ? t("Falta el ritmo de juego", "Missing time control")
        : t("Sin referencia para este ritmo", "No reference for this time control");
    case "short":
      return t("Partida muy breve", "Very short game");
    case "unstable":
      return t("Falta confirmar una jugada crítica", "A critical move needs verification");
    case "pending":
      return t("Falta el análisis estándar", "Standard analysis needed");
    default:
      return t("Faltan decisiones fiables", "Too few reliable decisions");
  }
}

function RatingValue({ elo }: { elo: number }) {
  return (
    <b className="tf-elo-value" data-elo={elo}>
      ≈ {elo}
    </b>
  );
}

export function RatingLine({ game, analysis, lang }: RatingProps) {
  const estimate = useMemo(() => gameRating(game, analysis), [game, analysis]);
  return (
    <span className="tf-elo-inline" data-status={estimate.status}>
      {lang === "es" ? "Elo estimado" : "Estimated Elo"}
      {estimate.elo !== undefined ? (
        <>
          {" "}
          <RatingValue elo={estimate.elo} />{" "}
          <small>{lang === "es" ? "Escala Lichess" : "Lichess scale"}</small>
        </>
      ) : (
        " · " + ratingReason(estimate, lang, game)
      )}
    </span>
  );
}

export function speedLabel(speed: Estimate["speed"], lang: Lang) {
  const es = lang === "es";
  return {
    bullet: es ? "Bala" : "Bullet",
    blitz: "Blitz",
    rapid: es ? "Rápida" : "Rapid",
    classical: es ? "Clásica" : "Classical",
    daily: es ? "Diaria" : "Daily",
    "?": "",
  }[speed];
}

type ChangePace = (value: Game["ratingPace"]) => void;

export function PacePicker({ game, lang, onChange }: { game: Game; lang: Lang; onChange: ChangePace }) {
  const es = lang === "es";
  return (
    <label className="tf-elo-pace">
      {es ? "Ritmo para estimar el Elo" : "Time control for the estimate"}
      <select
        aria-label={es ? "Ritmo para estimar el Elo" : "Time control for the estimate"}
        value={game.ratingPace ?? ""}
        onChange={(e) => {
          const pace = e.currentTarget.value;
          if (!pace) onChange(undefined);
          else if (pace === "bullet" || pace === "blitz" || pace === "rapid" || pace === "classical")
            onChange(pace);
        }}
      >
        <option value="">{es ? "No lo sé" : "Unknown"}</option>
        {(["bullet", "blitz", "rapid", "classical"] as const).map((pace, i) => (
          <option key={pace} value={pace}>
            {speedLabel(pace, lang)} · {["30 s – 2:59", "3:00 – 7:59", "8:00 – 24:59", "≥25 min"][i]}
          </option>
        ))}
      </select>
      <small>
        {es
          ? "Por ejemplo, 10+0 es rápida. Si hay incremento, súmalo 40 veces al tiempo inicial. El PGN se conserva."
          : "For example, 10+0 is rapid. Add 40 increments to the starting time. The PGN stays unchanged."}
      </small>
    </label>
  );
}

// Keep a common scale across the two rails. The point is the estimate,
// while the interval describes other players, not a personal confidence interval.
function PeerBand({ estimate, lang }: { estimate: Estimate; lang: Lang }) {
  const { low, high, elo } = estimate;
  if (low === undefined || high === undefined || elo === undefined) return null;
  const offset = (v: number) => Math.max(0, Math.min(100, (100 * (v - 400)) / 2400)) + "%";
  return (
    <span className="tf-peer-band" key={elo + "/" + low + "/" + high}>
      <span className="tf-peer-track" aria-hidden="true">
        <span style={{ left: offset(low), right: `calc(100% - ${offset(high)})` }} />
        <i style={{ left: offset(elo) }} />
      </span>
      <small>
        {lang === "es" ? "Rango" : "Range"} {low}–{high}
      </small>
    </span>
  );
}

export function RatingComparison({
  game,
  analysis,
  lang,
  history,
  upgrade,
  retry,
  onPace,
  review,
}: Props & {
  review?: (ply: number) => void;
  upgrade?: () => void;
  retry?: () => void;
  onPace?: ChangePace;
}) {
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const sides = useMemo(() => {
    const mine = game.color;
    const order: Game["color"][] = [mine, mine === "w" ? "b" : "w"];
    return order.map((side) => ({
      side,
      estimate: gameRating(game, analysis, side),
    }));
  }, [game, analysis]);
  const [own, rival] = sides;
  const recent = useMemo(
    () => typicalGameRating(game, analysis, history, own.estimate),
    [game, analysis, history, own.estimate],
  );
  const title = t("Elo estimado", "Estimated Elo");
  const reference = sides.find(({ estimate }) => estimate.elo !== undefined)?.estimate;
  const role = (side: Game["color"]) => (side === game.color ? t("Tú", "You") : t("Rival", "Opponent"));
  const picker = onPace && canDeclarePace(game) && <PacePicker game={game} lang={lang} onChange={onPace} />;
  const recalculate = upgrade && sides.some(({ estimate }) => estimate.status === "pending") && (
    <button type="button" onClick={upgrade}>
      {t("Calcular Elo con análisis estándar", "Estimate Elo with standard analysis")}
    </button>
  );
  const canRecover = sides.some(
    ({ estimate }) =>
      estimate.status === "evidence" &&
      !!estimate.excluded?.unreliable &&
      estimate.decisions + estimate.excluded.unreliable >= MIN_RATING_DECISIONS,
  );
  const confirm =
    review &&
    sides.map(({ side, estimate: { reviewPly } }) =>
      reviewPly === undefined ? null : (
        <button key={side} type="button" className="tf-elo-check" onClick={() => review(reviewPly)}>
          {t("Revisar jugada", "Review move")} {Math.ceil(reviewPly / 2)}
          {reviewPly % 2 ? "." : "…"} · {role(side)} <ArrowRight aria-hidden="true" />
        </button>
      ),
    );
  if (!reference && own.estimate.status === rival.estimate.status && own.estimate.status !== "evidence")
    return (
      <div className="tf-elo tf-elo-empty" data-status={own.estimate.status}>
        {title} ·{" "}
        {own.estimate.status === "unstable"
          ? t("Falta confirmar una jugada de cada bando", "One move per side needs verification")
          : ratingReason(own.estimate, lang, game)}
        {picker}
        {recalculate}
        {confirm}
        {own.estimate.status === "short" && (
          <small>
            {t(
              "Se necesitan al menos 10 decisiones fiables desde la jugada 3.",
              "At least 10 reliable decisions from move 3 are required.",
            )}
          </small>
        )}
      </div>
    );
  return (
    <section className="tf-elo" aria-label={title}>
      <div className="tf-elo-heading">
        <strong>
          <Crosshair aria-hidden="true" />
          {title}
        </strong>
        {reference && (
          <small>
            {t("Escala Lichess", "Lichess scale")} · {speedLabel(reference.speed, lang)}
            {picker && t(" · ritmo indicado", " · entered speed")}
          </small>
        )}
      </div>
      <dl className="tf-elo-sides">
        {sides.map(({ side, estimate }) => (
          <div key={side} data-side={side} data-status={estimate.status}>
            <dt>
              <Piece type="n" color={side} />
              <span>
                {role(side)} · {side === "w" ? t("Blancas", "White") : t("Negras", "Black")}
              </span>
            </dt>
            <dd>
              {estimate.elo !== undefined ? (
                <>
                  <RatingValue elo={estimate.elo} />
                  <PeerBand estimate={estimate} lang={lang} />
                  <small className="tf-decision-count">
                    {estimate.decisions} {t("decisiones", "decisions")}
                    {estimate.timed && (
                      <span>
                        <Clock3 aria-hidden="true" />
                        {t("con reloj", "timed")}
                      </span>
                    )}
                  </small>
                </>
              ) : (
                <small>
                  {ratingReason(estimate, lang, game)}
                  {estimate.excluded && (
                    <span className="tf-count-short">
                      {estimate.decisions} {t("decisiones fiables", "reliable decisions")}
                    </span>
                  )}
                </small>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {confirm}
      {reference ? (
        <small className="tf-peer-note">
          {t(
            "Rango del 80 % central de jugadores similares.",
            "Range for the middle 80% of similar players.",
          )}
        </small>
      ) : (
        <small className="tf-peer-note">
          {t(
            "Se necesitan al menos 10 decisiones fiables desde la jugada 3.",
            "At least 10 reliable decisions from move 3 are required.",
          )}
        </small>
      )}
      {reference && analysis?.pipeline?.stage === "insufficient" && (
        <small className="tf-elo-verification">
          {t(
            "El Elo usa solo las decisiones fiables. Puede cambiar si profundizas en las posiciones pendientes.",
            "Elo uses reliable decisions only. Deeper searches on the remaining positions may change the estimate.",
          )}
        </small>
      )}
      {recalculate}
      {retry && canRecover && (
        <button type="button" onClick={retry}>
          {t("Profundizar en posiciones pendientes", "Check incomplete positions in depth")}
        </button>
      )}
      {!reference && picker}
      {recent && (
        <p className="tf-elo-recent">
          {t(
            `Tu media en las ${recent.n} anteriores de este ritmo`,
            `Your average over the previous ${recent.n} at this speed`,
          )}{" "}
          · {recent.mean}
          <strong>
            {" "}
            {recent.difference === 0
              ? t("En tu media", "At your average")
              : t(
                  `${Math.abs(recent.difference)} puntos por ${recent.difference > 0 ? "encima" : "debajo"} de tu media`,
                  `${Math.abs(recent.difference)} points ${recent.difference > 0 ? "above" : "below"} your average`,
                )}
          </strong>
        </p>
      )}
      {reference && <RatingDetails game={game} lang={lang} sides={sides} picker={picker} />}
    </section>
  );
}

function RatingDetails({
  game,
  lang,
  sides,
  picker,
}: {
  game: Game;
  lang: Lang;
  sides: { side: Game["color"]; estimate: Estimate }[];
  picker: React.ReactNode;
}) {
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const [own] = sides;
  return (
    <details>
      <summary>
        {t("Cómo se estima el Elo", "How Elo is estimated")}
        <ChevronDown aria-hidden="true" />
      </summary>
      {picker}
      <p>
        {t(
          "Stockfish mide cuánta ventaja se pierde en cada decisión. También cuenta cuántas decisiones tomaste y lo equilibradas que estaban las posiciones. Comparamos ese patrón con partidas públicas de Lichess al mismo ritmo y redondeamos al múltiplo de 25 más cercano.",
          "Stockfish measures how much advantage is lost on each decision. We also consider how many decisions you made and how balanced the positions were. We compare that pattern with public Lichess games at the same speed and round to the nearest 25 points.",
        )}
      </p>
      <p>
        {t(
          "Cada estimación usa al menos 10 decisiones desde la jugada 3, con profundidad 12 o superior. Excluimos las jugadas forzadas y las posiciones resueltas, salvo si dejas escapar una ventaja decisiva.",
          "Each estimate uses at least 10 decisions from move 3 onward at depth 12 or more. We exclude forced moves and decided positions, except when you give up a decisive advantage.",
        )}
      </p>
      {sides.some(({ estimate }) => estimate.timed) && (
        <p>
          {t(
            "Con un reloj fiable, también comparamos el tiempo que dedicas a la apertura, las capturas y otras jugadas. Jugar rápido por sí solo no garantiza una cifra mayor.",
            "With reliable clocks, we also compare how you allocate time in the opening and later on, for captures and other moves. Playing faster alone does not guarantee a higher estimate.",
          )}
        </p>
      )}
      <dl className="tf-elo-ranges">
        {sides.map(({ side, estimate }) => {
          const excluded = estimate.excluded;
          if (!excluded) return null;
          const omitted = excluded.forced + excluded.unreliable + excluded.decided;
          return (
            <div key={side}>
              <dt>{side === game.color ? t("Tú", "You") : t("Rival", "Opponent")}</dt>
              <dd>
                {estimate.decisions} / {estimate.decisions + omitted} {t("decisiones", "decisions")}
              </dd>
              {omitted > 0 && (
                <dd className="tf-omitted">
                  {t(
                    `Fuera del cálculo · ${excluded.forced} forzadas, ${excluded.decided} en posiciones resueltas y ${excluded.unreliable} sin confirmar.`,
                    `Excluded · ${excluded.forced} forced, ${excluded.decided} in decided positions and ${excluded.unreliable} unconfirmed.`,
                  )}
                </dd>
              )}
            </div>
          );
        })}
      </dl>
      <p>
        {t(
          "Los rangos describen al grupo. Tu nivel individual puede quedar fuera de ellos.",
          "The ranges describe the group. Your individual level may fall outside them.",
        )}
      </p>
      {sides.map(({ side, estimate }, i) => {
        if (
          estimate.mae === undefined ||
          estimate.within200 === undefined ||
          !estimate.sample ||
          (i && own.estimate.timed === estimate.timed)
        )
          return null;
        const sample = estimate.sample.toLocaleString(lang);
        return (
          <p key={side}>
            {t(
              `Con ${estimate.timed ? "jugadas y reloj" : "solo las jugadas"}, el error absoluto medio fue de ${estimate.mae} puntos frente al rating registrado en ${sample} partidas de Lichess a este ritmo. En el ${estimate.within200}\u00a0% de los casos, el error fue de 200 puntos o menos.`,
              `With ${estimate.timed ? "moves and clocks" : "moves alone"}, the mean absolute error was ${estimate.mae} points against recorded ratings across ${sample} Lichess games at this speed. The error was 200 points or less in ${estimate.within200}% of games.`,
            )}
          </p>
        );
      })}
      <p>
        {t(
          "La estimación tiende hacia la media. Puede sobrevalorar a principiantes e infravalorar a expertos. Tempofoil no usa la fórmula oficial de Chess.com. Las escalas son distintas y no se pueden comparar directamente. Tu rating de cuenta no cambia.",
          "Estimates tend toward the average and can overrate beginners or underrate experts. Tempofoil does not use Chess.com’s official formula. The scales differ and cannot be compared directly. Your account rating stays unchanged.",
        )}
      </p>
    </details>
  );
}
