import { ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { studyUrl } from "../application/whiteCourse";
import { historical, lineName, moveDifference, courseProgress } from "../application/whiteCurriculum";
import type { Color, Lang } from "../domain/courses";
import type { Study } from "../domain/learning";
import type { AtlasLine } from "../domain/eco";
import { searchCatalog } from "../infrastructure/eco";
import { bookFor } from "../infrastructure/whiteBook";
import "./white-course.css";

export default function CourseBranches({
  line,
  lang,
  study,
  color,
}: {
  line: AtlasLine;
  lang: Lang;
  study: Study;
  color: Color;
}) {
  const book = bookFor(color);
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const group = book.family(line);
  const { preferred, rest } = useMemo(() => book.branches(line), [line, book]);
  const related = useMemo(
    () => (!preferred.length && !rest.length ? book.related(line) : []),
    [line, preferred, rest, book],
  );
  const progress = useMemo(() => courseProgress(study, color), [study, color]);
  const [expanded, setExpanded] = useState(false);
  const [query, search] = useState("");
  const [limit, more] = useState(8);
  const matches = useMemo(() => {
    if (!query.trim()) return rest;
    const found = new Set(searchCatalog(query));
    return rest.filter((l) => found.has(l));
  }, [rest, query]);
  const render = (option: AtlasLine) => {
    const { count, total } = progress(option);
    const target = book.family(option);
    const main = option.id === group.main.id;
    const near = target !== group;
    const label = main ? t("Main line", "Línea principal") : moveDifference(option, line, lang);
    return (
      <a key={option.id} href={studyUrl(option.id, color)}>
        <span>
          <strong>{near ? target[lang] : lineName(option, lang)}</strong>
          <small>
            {near && t("Related course · ", "Curso relacionado · ")}
            {label} · {count}/{total} {t("recalled unaided", "sin ayuda")}
          </small>
          {historical(option, color) && (
            <small>
              {t("Historical line · practise the correction", "Línea histórica · practica la corrección")}
            </small>
          )}
        </span>
        <ChevronRight aria-hidden="true" />
      </a>
    );
  };
  return (
    <section className="lesson-branches">
      <h3>
        {preferred.length || rest.length
          ? color === "b"
            ? t("Other lines as Black", "Otras variantes con negras")
            : t("Other lines as White", "Otras variantes con blancas")
          : t("One line in this course", "Una sola línea en este curso")}
      </h3>
      {preferred.map(render)}
      {!preferred.length && !rest.length && (
        <p>
          {t(
            "The catalog ends here. Choose another opening to keep learning.",
            "Aquí termina esta apertura en el catálogo. Puedes seguir con otro curso.",
          )}
        </p>
      )}
      {related.length > 0 && (
        <div className="ws-related">
          <strong>
            {t("Other courses starting with ", "Otros cursos que empiezan con ")}1.{line.moves[0]}
          </strong>
          {related.map(({ other }) => render(other.main))}
        </div>
      )}
      {rest.length > 0 && (
        <>
          <button className="ws-toggle" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
            {expanded
              ? t("Hide additional lines", "Ocultar líneas adicionales")
              : t("See remaining lines", "Ver las demás líneas")}{" "}
            · {rest.length}
            <ChevronRight aria-hidden="true" />
          </button>
          {expanded && (
            <div className="ws-other">
              {rest.length > 8 && (
                <input
                  type="search"
                  autoCapitalize="off"
                  autoComplete="off"
                  spellCheck="false"
                  value={query}
                  maxLength={180}
                  placeholder={t("Name, ECO or moves", "Nombre, ECO o jugadas")}
                  aria-label={t("Find a variation", "Buscar variante")}
                  onChange={(e) => {
                    search(e.currentTarget.value);
                    more(8);
                  }}
                />
              )}
              {!matches.length && (
                <p role="status">{t("No other matching lines", "No hay más líneas que coincidan")}</p>
              )}
              {matches.slice(0, limit).map(render)}
              {matches.length > limit && (
                <button className="ws-more" onClick={() => more((v) => v + 8)}>
                  {t("Show more", "Mostrar más")} · {limit}/{matches.length}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
