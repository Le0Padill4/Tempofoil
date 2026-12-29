import { useMemo } from "react";
import { learningFacts } from "../../application/integrations/learning-engine/facts";
import type { Profile } from "../../application/profile";
import { personalDrills, type Report } from "../../domain/learning";
import type { Exercise } from "../../domain/courses";
import { useLearning } from "./contract";
import { tr } from "../Practice";

export function BranchCoverage({
  p,
  rows,
  start,
}: {
  p: Profile;
  rows: Report[];
  start: (q: Exercise[], mode: "mixed") => void;
}) {
  const t = tr(p.lang);
  const available = useLearning("analyzeRepertoireCoverage").available;
  const evidence = useMemo(
    () => (available ? { facts: learningFacts(p, rows), lang: p.lang, elo: p.elo } : undefined),
    [p, rows, available],
  );
  const result = useLearning("analyzeRepertoireCoverage", evidence);
  if (!available) return null;
  const labels = {
    prepared: t("Prepared", "Preparada"),
    missing: t("Missing reply", "Sin respuesta"),
    forgotten: t("Forgotten", "Olvidada"),
    rare: t("Rare", "Poco frecuente"),
    critical: t("Critical", "Crítica"),
  };
  return (
    <section className="stack">
      <h2>{t("Coach review", "Revisión del entrenador")}</h2>
      {result.status === "loading" ? (
        <button onClick={result.cancel}>{t("Checking · Cancel", "Consultando · Cancelar")}</button>
      ) : result.data?.branches.length ? (
        result.data.branches.map((branch) => {
          const line = p.lines.find((l) => l.id === branch.id);
          if (!line) return null;
          const items = personalDrills(line);
          return (
            <details key={branch.id}>
              <summary>
                {line.name} · {labels[branch.state]}
              </summary>
              <p>{branch.summary}</p>
              {items.length > 0 && (
                <button onClick={() => start(items, "mixed")}>
                  {t("Practice this line", "Practicar esta línea")}
                </button>
              )}
            </details>
          );
        })
      ) : (
        <p role="status">{t("No educational report available.", "Sin informe educativo disponible.")}</p>
      )}
    </section>
  );
}
