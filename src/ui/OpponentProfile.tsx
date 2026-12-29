import { useMemo, useState } from "react";
import type { OpponentSide } from "../application/opponent-profile";
import { controlGroup } from "../domain/insights";
import { localName } from "../domain/catalog-names";
import type { Lang } from "../domain/courses";
import { tr } from "./Practice";
import { useLearning } from "./learning/contract";

export function controlLabel(raw: string, lang: Lang) {
  const t = tr(lang);
  const group = controlGroup(raw);
  const labels = {
    bullet: t("Bullet", "Bala"),
    blitz: "Blitz",
    rapid: t("Rapid", "Rápidas"),
    classical: t("Classical", "Clásicas"),
    daily: t("Daily", "Diarias"),
    "?": t("Unknown", "Sin ritmo"),
  };
  if (group === "daily" || group === "?") return labels[group] + (raw === "?" ? "" : " · " + raw);
  const [seconds, increment] = raw.split("+");
  const base = Number(seconds) % 60 === 0 ? Number(seconds) / 60 + " min" : seconds + " s";
  return labels[group] + " · " + base + (increment ? " + " + increment + " s" : "");
}

type Props = { sample: OpponentSide; lang: Lang; elo: number; practice: (prefix: string[]) => void };
function Suggestion({ sample, lang, elo, practice }: Props) {
  const t = tr(lang);
  const [consult, ask] = useState(false);
  const input = useMemo(
    () =>
      consult
        ? { lang, elo, color: sample.color === "w" ? ("b" as const) : ("w" as const), facts: sample.facts() }
        : undefined,
    [sample, consult, elo, lang],
  );
  const result = useLearning("recommendOpeningPreparation", input);
  if (!result.available || !sample.ranked.length) return null;
  if (result.status === "loading")
    return (
      <button onClick={result.cancel}>
        {t("Preparing advice · Cancel", "Preparando sugerencia · Cancelar")}
      </button>
    );
  if (!result.data)
    return (
      <div>
        {consult && result.status !== "cancelled" && (
          <small role="status">
            {t("No verified suggestion available.", "Sin sugerencias verificadas.")}
          </small>
        )}
        <button onClick={() => ask(!consult)}>
          {consult
            ? t("Close", "Cerrar")
            : t("Ask about these games", "Consultar estas partidas al entrenador")}
        </button>
      </div>
    );
  const activity = result.data;
  const choice =
    sample.ranked.find((q) => q.id === (activity.exerciseId ?? activity.id)) ??
    (!activity.exerciseId && activity.openingId
      ? sample.ranked.find((q) => q.name?.id === activity.openingId)
      : undefined);
  if (!choice || (activity.openingId && choice.name?.id !== activity.openingId))
    return (
      <small>
        {t("No matching suggestion in this sample.", "Sin sugerencias que coincidan con esta muestra.")}
      </small>
    );
  return (
    <aside className="stack">
      <strong>{activity.title}</strong>
      <p>{activity.reason}</p>
      <button onClick={() => practice(choice.at)}>{t("Explore this choice", "Explorar esta opción")}</button>
    </aside>
  );
}
export function OpponentProfile(props: Props) {
  const { sample, lang } = props;
  const t = tr(lang);
  const [more, toggle] = useState(false);
  const score = (s: { wins: number; draws: number; losses: number }) =>
    [s.wins, s.draws, s.losses].join(" · ");
  return (
    <div className="opponent-profile">
      <small>
        {t("Wins · draws · losses", "Victorias · tablas · derrotas")} <strong>{score(sample.results)}</strong>
      </small>
      <div className="prep-family">
        {sample.families.slice(0, more ? undefined : 3).map((f) => (
          <div key={f.name}>
            <span>
              {f.name ? (lang === "es" ? localName(f.name) : f.name) : t("Unclassified", "Sin identificar")} (
              {f.count}/{sample.sample})
            </span>
            <strong>{score(f)}</strong>
          </div>
        ))}
      </div>
      {sample.families.length > 3 && (
        <button aria-expanded={more} onClick={() => toggle(!more)}>
          {more ? t("Show less", "Ver menos") : t("All opening families", "Todas las familias")}
        </button>
      )}
      <Suggestion {...props} />
    </div>
  );
}
