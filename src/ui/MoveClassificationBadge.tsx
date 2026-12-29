import type { ReviewKind as Classification } from "../domain/classification";
import type { Lang } from "../domain/courses";

const metadata: Record<Classification, [string, string, string, string, string, string]> = {
  forced: [
    "#386578",
    "Forced",
    "Forzada",
    "Only legal move",
    "Única jugada legal",
    "M26 45V15m-12 12 12-12 12 12",
  ],
  uncertain: [
    "#645C78",
    "Uncertain",
    "Incierta",
    "Insufficient engine evidence",
    "Evidencia del motor insuficiente",
    "M12 30h1m12 0h1m12 0h1",
  ],
  brilliant: [
    "#1CCDB8",
    "Brilliant",
    "Brillante",
    "A verified sacrifice",
    "Sacrificio justificado",
    "M20 16v18m0 9v1m11-28v18m0 9v1",
  ],
  great: [
    "#5899E2",
    "Great move",
    "Gran jugada",
    "Critical verified resource",
    "Recurso crítico verificado",
    "M26 15v20m0 9v1",
  ],
  tricky: [
    "#822BDC",
    "Tricky",
    "Astuta",
    "Creates a concrete threat",
    "Crea una amenaza concreta",
    "M31 12 15 33h10l-3 15 15-22H27z",
  ],
  best: [
    "#8FC75A",
    "Best move",
    "Mejor jugada",
    "Best or verified equivalent",
    "Mejor opción o equivalente verificada",
    "M26 12 31 23 43 25 34 33 36 45 26 39 15 45 17 33 9 25 21 23Z",
  ],
  excellent: [
    "#87B56B",
    "Excellent",
    "Excelente",
    "Expected loss below 2 points",
    "Pérdida esperada inferior a 2 puntos",
    "m8 30 7 7 13-15m-5 10 6 6 14-17",
  ],
  good: [
    "#91A89B",
    "Good",
    "Buena",
    "Expected loss from 2 to under 5 points",
    "Pérdida esperada desde 2 hasta menos de 5 puntos",
    "m13 29 9 9 17-18",
  ],
  book: [
    "#A88865",
    "Book",
    "De libro",
    "Continuation in the opening catalog",
    "Continuación del catálogo",
    "M26 23Q20 18 11 19v20q8-1 15 3 7-4 15-3V19q-9-1-15 4v19",
  ],
  inaccuracy: [
    "#E8BD45",
    "Inaccuracy",
    "Imprecisión",
    "Expected loss from 5 to under 10 points",
    "Pérdida esperada desde 5 hasta menos de 10 puntos",
    "M10 24c0-9 15-9 15 0 0 6-7 6-7 11m0 8v1m18-26v17m0 8v1",
  ],
  mistake: [
    "#E58A3D",
    "Mistake",
    "Error",
    "Expected loss from 10 to under 20 points",
    "Pérdida esperada desde 10 hasta menos de 20 puntos",
    "M17 24c0-11 18-11 18 0 0 6-9 6-9 11m0 8v1",
  ],
  miss: [
    "#E66B62",
    "Miss",
    "Omisión",
    "A decisive opportunity was missed",
    "Oportunidad decisiva desaprovechada",
    "M15 19 37 41M37 19 15 41",
  ],
  blunder: [
    "#D94747",
    "Blunder",
    "Error grave",
    "Expected loss of at least 20 points",
    "Pérdida esperada de al menos 20 puntos",
    "M9 24c0-8 13-8 13 0 0 5-6 6-6 11m0 8v1m14-20c0-8 13-8 13 0 0 5-6 6-6 11m0 8v1",
  ],
};
export function classNameFor(kind: Classification, lang: Lang) {
  return metadata[kind][lang === "es" ? 2 : 1];
}
export function MoveClassificationBadge({
  kind,
  lang,
  size = 24,
  decorative = false,
}: {
  kind: Classification;
  lang: Lang;
  size?: number;
  decorative?: boolean;
}) {
  const [color, en, es, desc, razon, path] = metadata[kind];
  const name = lang === "es" ? es : en;
  const fill = kind === "tricky" || kind === "best";
  // White on the brighter olive-era faces would lose the symbol at 18px.
  const ink = kind === "forced" || kind === "uncertain" || kind === "tricky" ? "#FFFFFF" : "#070B09";
  const text = name + " · " + (lang === "es" ? razon : desc);
  return (
    <svg
      className="move-badge"
      width={size}
      height={size}
      viewBox="0 0 52 60"
      role={decorative ? undefined : "img"}
      aria-hidden={decorative}
      aria-label={decorative ? undefined : name}
    >
      <title>{text}</title>
      <path
        fill={color}
        d="M22 2Q26 0 30 2L48 12Q52 14 52 19V41Q52 46 48 48L30 58Q26 60 22 58L4 48Q0 46 0 41V19Q0 14 4 12Z"
      />
      <path d="M1 16Q1 14 5 12L22 2Q26 0 30 2L47 12Q51 14 51 16L30 6Q26 4 22 6Z" fill="#fff" opacity=".28" />
      <path
        d="M0 41Q0 46 4 48L22 58Q26 60 30 58L48 48Q52 46 52 41L30 53Q26 55 22 53Z"
        fill="#000"
        opacity=".18"
      />
      <path
        d={path}
        fill={fill ? ink : "none"}
        stroke={ink}
        strokeWidth={fill ? 1.5 : kind === "book" ? 3.6 : kind === "blunder" ? 4.6 : 5.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
