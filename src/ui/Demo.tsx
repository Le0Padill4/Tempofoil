import type { Profile } from "../application/profile";
import { tr } from "./Practice";
import { ArrowRight } from "lucide-react";
export default function Demo({ p }: { p: Profile }) {
  const t = tr(p.lang);
  const example = new URLSearchParams(location.search).get("tour") === "1";
  const steps = [
    ["training", t("Choose openings from your history", "Elige aperturas de tu historial")],
    ["path", t("Study a line and take the mastery test", "Estudia una línea y haz la prueba de dominio")],
    ["workshop", t("Predict a threat on the board", "Anticipa una amenaza en el tablero")],
    ...p.games
      .slice(0, 2)
      .map((g, i) => [
        "analysis/" + g.id + "/" + (i ? 2 : 6),
        i
          ? t("Review g4 and the mating reply", "Revisa g4 y el mate")
          : t("Find the mate missed with Qd1", "Encuentra el mate omitido con Qd1"),
      ]),
    ["tactics", t("Retry your positions once analyzed", "Resuelve tus posiciones tras el análisis")],
    ["repertoire", t("Find gaps in the Italian Game", "Detecta lagunas en la Italiana")],
    ["openings/shuffle/w:c10facbb8c987e48", t("Simulate a training opponent", "Simula un rival de práctica")],
    [
      "transfer",
      t("See where Bc4 returned in a later game", "Comprueba cuándo apareció Ac4 en otra partida"),
    ],
    ["trends", t("Compare weekly and monthly results", "Compara resultados semanales y mensuales")],
  ];
  return (
    <section className="panel stack tour">
      <h1>{t("Try Tempofoil", "Prueba Tempofoil")}</h1>
      <p>
        {t(
          "Eight synthetic games and sample recall history. Everything in this tour stays in memory and resets on reload.",
          "Ocho partidas sintéticas y un historial de práctica de ejemplo. Todo el recorrido queda en memoria y se reinicia al recargar.",
        )}
      </p>
      {!example ? (
        <a className="tf-trend-link" href="?tour=1#rating">
          {t("Start with a sample profile", "Empezar con un perfil de ejemplo")}
          <ArrowRight />
        </a>
      ) : (
        <>
          <p>
            {t(
              "Stockfish analyzes the examples on this device. Return here from any screen.",
              "Stockfish analiza los ejemplos en este dispositivo. Puedes volver aquí desde cualquier pantalla.",
            )}
          </p>
          <ol>
            {steps.map(([path, label]) => (
              <li key={path}>
                <a className="tf-trend-link" href={"#" + path}>
                  {label}
                  <ArrowRight />
                </a>
              </li>
            ))}
          </ol>
          <a href="./">{t("Leave demo", "Salir de la demostración")}</a>
        </>
      )}
    </section>
  );
}
