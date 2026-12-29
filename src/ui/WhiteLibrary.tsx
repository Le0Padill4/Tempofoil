import { ArrowLeft, ChevronRight, Search } from "lucide-react";
import { useLayoutEffect, useMemo, useState } from "react";
import { historical, courseProgress } from "../application/whiteCurriculum";
import { fullLesson } from "../application/opening-library";
import { lessonSizes } from "../infrastructure/library";
import { notation, studyUrl, shuffleUrl } from "../application/whiteCourse";
import type { Color, Lang } from "../domain/courses";
import type { Study } from "../domain/learning";
import { courseSearch, firstMoves } from "../infrastructure/whiteBook";
import { Diagram } from "./Board";
import "./white-course.css";

export default function CourseLibrary({
  lang,
  study,
  color: initialColor,
  shuffle = false,
}: {
  lang: Lang;
  study: Study;
  color: Color;
  shuffle?: boolean;
}) {
  const [color, setColor] = useState<Color>(() =>
    shuffle && history.state?.shuffleLibrary?.color === "b" ? "b" : initialColor,
  );
  const black = color === "b";
  const storage = shuffle ? "shuffleLibrary" : black ? "blackStudy" : "whiteStudy";
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const [query, setQuery] = useState<string>(() => history.state?.[storage]?.query ?? "");
  const [first, setFirst] = useState<string>(() => history.state?.[storage]?.first ?? "");
  const [limit, setLimit] = useState<number>(() => history.state?.[storage]?.limit ?? 12);
  const matches = useMemo(() => courseSearch(query, lang, first, color), [query, lang, first, color]);
  const progress = useMemo(() => courseProgress(study, color), [study, color]);
  useLayoutEffect(() => {
    window.scrollTo(0, history.state?.[storage]?.offset ?? 0);
  }, [storage]);
  function remember() {
    history.replaceState(
      { ...history.state, [storage]: { query, first, limit, color, offset: window.scrollY } },
      "",
    );
  }
  return (
    <section className="ws-library">
      <div className="ws-heading">
        <a
          href={shuffle ? "#practice" : "#openings"}
          aria-label={shuffle ? t("Practice", "Práctica") : t("All openings", "Todas las aperturas")}
        >
          <ArrowLeft aria-hidden="true" />
        </a>
        <div>
          <small>{t("Opening courses", "Cursos de aperturas")}</small>
          <h1>
            {shuffle
              ? t("Random variations", "Variantes al azar")
              : black
                ? t("Learn as Black", "Aprende con negras")
                : t("Learn as White", "Aprende con blancas")}
          </h1>
        </div>
      </div>
      <p>
        {shuffle
          ? t(
              "Choose your side and opening. Your opponent plays automatically and varies the replies each round.",
              "Elige tu color y la apertura. El rival juega automáticamente y cambia sus respuestas en cada ronda.",
            )
          : black
            ? t(
                "White plays automatically. Learn why you respond, recall the main line, then explore other moves by White.",
                "Las blancas juegan solas. Aprende por qué respondes así, practica la línea principal de memoria y después prueba las variantes.",
              )
            : t(
                "Learn the idea behind each move. Play the main line from memory, then try different replies.",
                "Descubre por qué se juega cada movimiento. Practica la línea principal de memoria y después prueba las variantes.",
              )}
      </p>
      {shuffle && (
        <div className="ws-colors">
          {(["w", "b"] as const).map((side) => (
            <button
              key={side}
              aria-pressed={side === color}
              onClick={() => {
                setColor(side);
                setLimit(12);
              }}
            >
              {side === "w" ? t("White", "Blancas") : t("Black", "Negras")}
            </button>
          ))}
        </div>
      )}
      <div className="ws-find">
        <label>
          <Search aria-hidden="true" />
          <input
            type="search"
            maxLength={180}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label={t("Find a course", "Buscar curso")}
            placeholder={t("Name, ECO or moves", "Nombre, ECO o jugadas")}
            value={query}
            onChange={(e) => {
              setQuery(e.currentTarget.value);
              setLimit(12);
            }}
          />
        </label>
        <select
          aria-label={t("White’s first move", "Primera jugada de blancas")}
          value={first}
          onChange={(e) => {
            setFirst(e.target.value);
            setLimit(12);
          }}
        >
          <option value="">{t("All starts", "Todas")}</option>
          {firstMoves.map((s) => (
            <option key={s} value={s}>
              1.{notation(s, lang)}
            </option>
          ))}
          <option value="other">{t("Others", "Otras")}</option>
        </select>
      </div>
      <div className="ws-results">
        <strong role="status">
          {matches.length} {matches.length === 1 ? t("course", "curso") : t("courses", "cursos")}
        </strong>
        {(first || query) && (
          <button
            className="plain"
            onClick={() => {
              setFirst("");
              setQuery("");
              setLimit(12);
            }}
          >
            {t("Clear filters", "Limpiar filtros")}
          </button>
        )}
      </div>
      {!matches.length && (
        <p>
          {t(
            "Try another name or change the starting move.",
            "Prueba otro nombre o cambia la primera jugada.",
          )}
        </p>
      )}
      <ul className="ws-shelf">
        {matches.slice(0, limit).map((group) => {
          const line = group.main;
          const { count, total } = progress(line);
          return (
            <li key={group.key}>
              <a
                href={shuffle ? shuffleUrl(line.id, color) : fullLesson(line.id, color)}
                className="ws-spotlight"
                onClick={remember}
              >
                <Diagram fen={line.fen} color={color} />
                <span>
                  <strong>{group[lang]}</strong>
                  {shuffle ? (
                    <small>
                      {black
                        ? t("Play as Black", "Jugar con negras")
                        : t("Play as White", "Jugar con blancas")}
                    </small>
                  ) : (
                    <>
                      <small>
                        {line.eco} · 1.{notation(line.moves[0], lang)}
                        {black ? " " + notation(line.moves[1], lang) : ""} ·{" "}
                        {t("Through move", "Hasta la jugada")} {Math.ceil(lessonSizes[line.id][0] / 2)}
                      </small>
                      <small className="ws-count">
                        {historical(line, color)
                          ? t("Study the risk", "Estudia el riesgo")
                          : count
                            ? count +
                              "/" +
                              total +
                              t(" from memory · short lesson", " de memoria · lección breve")
                            : t("Full lesson", "Lección completa")}
                      </small>
                    </>
                  )}
                </span>
                <ChevronRight aria-hidden="true" />
              </a>
              {!shuffle && (
                <a className="ws-long" href={studyUrl(line.id, color)} onClick={remember}>
                  {t("Short lesson", "Lección breve")} · {total}{" "}
                  {total === 1 ? t("move", "jugada") : t("moves", "jugadas")}
                </a>
              )}
            </li>
          );
        })}
      </ul>
      {limit < matches.length && (
        <button className="ws-more" onClick={() => setLimit((n) => n + 12)}>
          {t("More courses", "Más cursos")} · {limit}/{matches.length}
        </button>
      )}
    </section>
  );
}
