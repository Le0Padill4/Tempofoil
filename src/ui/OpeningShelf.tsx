import { useMemo, useState } from "react";
import { Check, ChevronDown, Clock3, Play, RotateCcw, Star } from "lucide-react";
import { estimateSeconds } from "../application/duration";
import {
  fullLesson,
  variationPool,
  lineActivity,
  lineMetrics,
  personalLines,
  type Shelf,
} from "../application/opening-library";
import type { Color, Lang } from "../domain/courses";
import type { AtlasLine } from "../domain/eco";
import { atlas } from "../infrastructure/eco";
import { library, lessonSizes } from "../infrastructure/library";
import { Diagram, Piece } from "./Board";
import type { Sheet } from "./Explorer";
import "./opening-shelf.css";

const text = (lang: Lang) => (en: string, es: string) => (lang === "es" ? es : en);
const options = {
  all: ["All openings", "Todas las aperturas"],
  active: ["In progress", "En curso"],
  complete: ["Completed", "Completadas"],
  favorites: ["Favorites", "Favoritas"],
  due: ["Due for review", "Repaso pendiente"],
  personal: ["Based on my games", "Recomendadas según mis partidas"],
} as const;

export function LibraryStart({ book, side }: { book: Sheet; side: Color }) {
  const { p } = book;
  const t = text(p.lang);
  const courses = library[side];
  const pending = [p.deepStudy, ...(p.pausedCourses ?? [])].find(
    (c) => c && c.color === side && !c.done && courses.lines.has(c.id),
  );
  const id = pending?.id ?? [...courses.order][0];
  const title = courses.title(id, p.lang);
  const move = pending ? Math.floor(pending.ply / 2) + 1 : undefined;
  return (
    <header className="shelf-hero">
      <div>
        <h1>{t("Learn openings", "Aprende aperturas")}</h1>
        <p>
          {t(
            "Understand both sides’ plans, practice variations and learn to reach the middlegame.",
            "Entiende el plan de ambos bandos, practica las variantes y aprende a llegar al medio juego.",
          )}
        </p>
      </div>
      <a className="shelf-start" href={fullLesson(id, side)}>
        <Play size={19} fill="currentColor" aria-hidden="true" />
        <strong>{pending ? t("Continue", "Continuar") : t("Start", "Empezar")}</strong>
        <span>{title}</span>
        {move && (
          <small>
            {t("Move", "Jugada")} {move}
          </small>
        )}
      </a>
    </header>
  );
}

type Props = {
  book: Sheet;
  color: Color;
  select: (color: Color) => void;
  results?: AtlasLine[];
  shelf: Shelf;
  filter: (shelf: Shelf) => void;
};
export function OpeningShelf({ book, color, select, results, shelf, filter }: Props) {
  const { p, records, collection } = book;
  const lang = p.lang;
  const t = text(lang);
  const minute = Math.floor(Date.now() / 60000);
  const activity = useMemo(() => lineActivity(p, color, minute * 60000), [p, color, minute]);
  const seconds = estimateSeconds(p);
  const courses = library[color];
  const [limit, more] = useState<number>(() => history.state?.shelfLimit ?? 10);
  const personal = useMemo(() => personalLines(courses, records.rows, color), [courses, records.rows, color]);
  const metrics = (id: string) => lineMetrics(lessonSizes[id], color, seconds, activity.get(id));
  const recent = [...activity.keys()]
    .filter((id) => courses.lines.has(id))
    .sort((a, b) => (activity.get(b)?.touched ?? 0) - (activity.get(a)?.touched ?? 0));
  function selection() {
    if (shelf === "personal") return [...personal.keys()];
    if (shelf === "favorites") return [...collection.favorites].filter((id) => courses.lines.has(id));
    if (shelf === "due") return recent.filter((id) => activity.get(id)?.due);
    if (shelf !== "all") return recent.filter((id) => metrics(id).complete === (shelf === "complete"));
    return [...courses.order];
  }
  const ids = selection();
  const subset = results && new Set(results.map((l) => l.id));
  const filtered = subset ? ids.filter((id) => subset.has(id)) : ids;
  if (results && shelf === "all") {
    for (const line of results) {
      if (filtered.length >= 2) break;
      if (!filtered.includes(line.id) && courses.lines.has(line.id)) filtered.push(line.id);
    }
  }
  const max = results && shelf === "all" ? 2 : limit;
  const shown = filtered.slice(0, max);
  function page(n: number) {
    more(n);
    history.replaceState({ ...history.state, shelfLimit: n }, "");
  }
  const title = t("Practice as", "Practicar con");
  const personalView = shelf === "personal";
  return (
    <section className="opening-shelf" aria-label={t("Opening lessons", "Lecciones de aperturas")}>
      <div className="shelf-switch">
        <fieldset aria-label={title}>
          {(["w", "b"] as const).map((c) => (
            <button
              type="button"
              key={c}
              aria-pressed={color === c}
              onClick={() => {
                select(c);
                page(10);
              }}
            >
              <Piece type="n" color={c} />
              {c === "w" ? t("White", "Blancas") : t("Black", "Negras")}
            </button>
          ))}
        </fieldset>
        <div className="shelf-menu">
          <span aria-hidden="true">{t(options[shelf][0], options[shelf][1])}</span>
          <ChevronDown aria-hidden="true" size={17} />
          <select
            value={shelf}
            aria-label={t("Lesson filter", "Filtrar lecciones")}
            onChange={(e) => {
              filter(e.target.value as Shelf);
              page(10);
            }}
          >
            {Object.entries(options).map(([id, pair]) => (
              <option key={id} value={id}>
                {t(pair[0], pair[1])}
              </option>
            ))}
          </select>
        </div>
      </div>
      {personalView && shown.length > 0 && (
        <small>
          {t(
            "Most frequent final opening matches in your imported games for this side.",
            "Líneas más frecuentes con este color. Cada partida importada cuenta solo para su última posición de apertura reconocida.",
          )}
        </small>
      )}
      {shown.length === 0 && (!results || shelf !== "all") && (
        <div className="shelf-empty">
          <p>
            {personalView
              ? t("No matching games for this side yet.", "Aún no hay partidas que coincidan con este color.")
              : shelf === "favorites"
                ? t(
                    "Tap the star on a lesson to save it here.",
                    "Toca la estrella de una lección para guardarla aquí.",
                  )
                : shelf === "complete"
                  ? t(
                      "Recall every decision in a line without help to complete it.",
                      "Resuelve de memoria todas las decisiones de una línea para completarla.",
                    )
                  : shelf === "due"
                    ? t(
                        "You have no reviews due for these openings.",
                        "Estás al día con los repasos de estas aperturas.",
                      )
                    : t(
                        "No lessons in progress here.",
                        "Todavía no hay lecciones en curso con esta selección.",
                      )}
          </p>
          {personalView && <a href="#games">{t("Import games", "Importar partidas")}</a>}
          <button className="plain" onClick={() => filter("all")}>
            {t("All openings", "Todas las aperturas")}
          </button>
        </div>
      )}
      {shown.length > 0 && (
        <ul className="shelf-grid">
          {shown.map((id) => {
            const info = courses.lines.get(id);
            if (!info) return null;
            const { line } = info;
            const name = courses.title(id, lang);
            const favorite = collection.favorites.has(id);
            const { solved, total, percent, complete, moves, minutes } = metrics(id);
            const variations = variationPool(info.family, line, atlas).length;
            const row = activity.get(id);
            const count = personal.get(id);
            const progress = solved + "/" + total + t(" from memory", " sin ayuda");
            const depth = t("Through move ", "Hasta la jugada ") + moves;
            return (
              <li key={id}>
                <a
                  href={shelf === "due" ? "#path/" + id + "/" + color + "/review" : fullLesson(id, color)}
                  className="shelf-lesson"
                  data-course={id}
                >
                  <Diagram fen={line.fen} color={color} last={line.uci.at(-1)} label={line.pgn} />
                  <span className="shelf-brief">
                    <span className="shelf-eco">{line.eco}</span>
                    <span className="shelf-time">
                      <Clock3 aria-hidden="true" />≈{minutes} min
                    </span>
                    <span className="shelf-play" data-complete={complete}>
                      {complete ? (
                        <Check strokeWidth={3} aria-label={t("Completed", "Completada")} />
                      ) : (
                        <Play fill="currentColor" aria-hidden="true" />
                      )}
                    </span>
                  </span>
                  <strong>{name}</strong>
                  <span className="shelf-meta">
                    {line.sourceId && <span>{t("Teaching example", "Ejemplo didáctico")}</span>}
                    <span>{depth}</span>
                    <span>
                      {variations}{" "}
                      {variations === 1 ? t("variation", "variante") : t("variations", "variantes")}
                    </span>
                    {personalView && count && (
                      <span>
                        {count} {count === 1 ? t("game", "partida") : t("games", "partidas")}
                      </span>
                    )}
                  </span>
                  <span className="shelf-progress">
                    <span
                      className="shelf-rail"
                      role="progressbar"
                      aria-label={progress}
                      aria-valuemin={0}
                      aria-valuemax={total}
                      aria-valuenow={solved}
                    >
                      <span style={{ width: percent + "%" }} />
                    </span>
                    <span>
                      {row?.due ? (
                        <>
                          <RotateCcw aria-hidden="true" size={14} />
                          {t("Due", "Repasar")}
                        </>
                      ) : (
                        progress
                      )}
                    </span>
                  </span>
                </a>
                <button
                  className="shelf-star"
                  aria-pressed={favorite}
                  onClick={() => book.star(id)}
                  aria-label={t("Favorite", "Favorita") + " · " + name}
                >
                  <Star size={19} fill={favorite ? "currentColor" : "none"} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {filtered.length > max && (!results || shelf !== "all") && (
        <button className="shelf-more" onClick={() => page(limit + 10)}>
          {t("More lessons", "Más lecciones")} · {shown.length}/{filtered.length}
          <ChevronDown aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
