import { ChevronRight, Route } from "lucide-react";
import { useMemo } from "react";
import type { Profile } from "../application/profile";
import type { Report, progress } from "../domain/learning";
import type { Game } from "../domain/game";
import "./mission.css";
export function Mission({
  p,
  reports,
  stats,
  due,
  open,
}: {
  p: Profile;
  reports: Report[];
  stats: ReturnType<typeof progress>;
  due: number;
  open: (game: Game, ply?: number) => void;
}) {
  const t = (en: string, es: string) => (p.lang === "es" ? es : en);
  const goal = p.pathSettings?.daily ?? p.decisions ?? 5;
  const { latest, most, count, n } = useMemo(() => {
    const recent = [...reports].sort((a, b) => b.game.date - a.game.date).slice(0, 30);
    const families = new Map<string, number>();
    for (const r of recent)
      if (r.opening) families.set(r.opening.family, (families.get(r.opening.family) ?? 0) + 1);
    const [most, count] = [...families.entries()].sort((a, b) => b[1] - a[1])[0] ?? [];
    return {
      latest: recent.find((r) => r.errors.length || !p.analyses[r.game.id]),
      most,
      count,
      n: recent.length,
    };
  }, [reports, p.analyses]);
  const focus = p.trainingPlan?.ids[0];
  return (
    <section className="daily-mission">
      <div>
        <a href="#path">
          <Route />
          {t("Today’s mission", "Misión de hoy")}
          <ChevronRight />
        </a>
        <strong>
          {stats.today}/{goal} {t("unaided", "sin ayuda")}
        </strong>
      </div>
      <progress
        aria-label={t("Independent recall", "Recuerdo sin ayuda")}
        max={goal}
        value={Math.min(stats.today, goal)}
      />
      <p>
        {due
          ? t("Ready to review", "Listas para repasar") + " · " + due
          : stats.today >= goal
            ? t("Daily goal complete. Explore a new branch.", "Objetivo cumplido. Explora otra rama.")
            : t("Recall a different decision without hints.", "Recuerda una decisión diferente sin pistas.")}
        {p.pathSettings?.gamification !== false && stats.streak > 0
          ? " · " + t("Streak", "Racha") + " " + stats.streak
          : ""}
      </p>
      {most && (
        <p>
          {t("Recent games featuring", "Partidas recientes con")} {most} · {count}/{n}
        </p>
      )}
      <div>
        <a href={focus ? "#openings/eco/" + focus : most ? "#training" : "#path"}>
          {t("Next opening", "Siguiente apertura")}
          <ChevronRight />
        </a>
        {latest && (
          <button
            className="plain"
            onClick={() => open(latest.game, latest.errors[0] ? latest.errors[0].ply - 1 : undefined)}
          >
            {t("Review", "Revisar")} · {latest.game.color === "w" ? latest.game.black : latest.game.white}
            <ChevronRight />
          </button>
        )}
      </div>
    </section>
  );
}
