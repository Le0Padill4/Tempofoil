import { useMemo } from "react";
import type { PersonalReports } from "../domain/performance";
import { gameRating, typicalGameRating, canDeclarePace } from "../domain/game-rating";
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

function PacePicker({ game, lang, onChange }: { game: Game; lang: Lang; onChange: ChangePace }) {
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

export function RatingComparison({
  game,
  analysis,
  lang,
  history,
  upgrade,
  onPace,
}: Props & { upgrade?: () => void; onPace?: ChangePace }) {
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
  if (!reference && own.estimate.status === rival.estimate.status)
    return (
      <div className="tf-elo tf-elo-empty" data-status={own.estimate.status}>
        {title} · {ratingReason(own.estimate, lang, game)}
        {picker}
        {recalculate}
        {(own.estimate.status === "short" || own.estimate.status === "evidence") && (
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
        <strong>{title}</strong>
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
                  <small>
                    {estimate.decisions} {t("decisiones", "decisions")}
                    {estimate.timed && t(" · con reloj", " · timed")}
                  </small>
                </>
              ) : (
                <small>{ratingReason(estimate, lang, game)}</small>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {reference && analysis?.pipeline?.stage === "insufficient" && (
        <small className="tf-elo-verification">
          {t(
            "El Elo usa solo las decisiones fiables. Puede cambiar si profundizas en las posiciones pendientes.",
            "Elo uses reliable decisions only. Deeper searches on the remaining positions may change the estimate.",
          )}
        </small>
      )}
      {recalculate}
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
      {reference && (
        <RatingDetails game={game} lang={lang} sides={sides} reference={reference} picker={picker} />
      )}
    </section>
  );
}

function RatingDetails({
  game,
  lang,
  sides,
  reference,
  picker,
}: {
  game: Game;
  lang: Lang;
  sides: { side: Game["color"]; estimate: Estimate }[];
  reference: Estimate;
  picker: React.ReactNode;
}) {
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const [own] = sides;
  return (
    <details>
      <summary>{t("Cómo se estima el Elo", "How Elo is estimated")}</summary>
      {picker}
      <p>
        {t(
          "Stockfish mide cuánta ventaja se pierde en cada decisión. Comparamos ese patrón con partidas públicas de Lichess al mismo ritmo y redondeamos al múltiplo de 25 más cercano.",
          "Stockfish measures how much advantage is lost on each decision. We compare that pattern with public Lichess games at the same speed and round to the nearest 25 points.",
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
      {reference.low !== undefined && reference.high !== undefined && (
        <>
          <p>
            {t(
              "El 80 % central de los jugadores de referencia con decisiones similares estaba en estos rangos.",
              "These ranges cover the middle 80% of reference ratings for players with similar play.",
            )}
          </p>
          <dl className="tf-elo-ranges">
            {sides.map(
              ({ side, estimate }) =>
                estimate.low !== undefined &&
                estimate.high !== undefined && (
                  <div key={side}>
                    <dt>
                      {side === game.color
                        ? t("Juego similar al tuyo", "Play like yours")
                        : t("Juego similar al del rival", "Play like your opponent’s")}
                    </dt>
                    <dd>
                      {estimate.low}–{estimate.high}
                    </dd>
                  </div>
                ),
            )}
          </dl>
          <p>
            {t(
              "Los rangos describen al grupo. Tu nivel individual puede quedar fuera de ellos.",
              "The ranges describe the group. Your individual level may fall outside them.",
            )}
          </p>
        </>
      )}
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
