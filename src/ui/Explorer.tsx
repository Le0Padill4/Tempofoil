import { useLayoutEffect, useMemo, useState } from "react";
import {
  ScanSearch,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Search,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import {
  browse,
  catalogIndex,
  family,
  type Filters,
  initialFilters,
  masteryIndex,
  openingGames,
  organizer,
  title,
} from "../application/explorer";
import type { Profile } from "../application/profile";
import type { Exercise, Lang } from "../domain/courses";
import type { AtlasLine } from "../domain/eco";
import { atlas, searchCatalog } from "../infrastructure/eco";
import { OpeningShelf, LibraryStart } from "./OpeningShelf";
import type { Shelf } from "../application/opening-library";
import { CourseEntry } from "./WhiteEntry";

import { Diagram } from "./Board";
import { Detail } from "./ExplorerDetail";
import "./explorer.css";

export type ExplorerProps = {
  p: Profile;
  patch: (change: Partial<Profile>) => void;
  start: (items: Exercise[], mode: "guided" | "recall" | "mixed") => void;
  go: (route: string) => void;
  id?: string;
  asBlack?: boolean;
};

const index = catalogIndex(atlas);
const perPage = 12;
const route = (id: string) => "openings/eco/" + id;
const text = (lang: Lang) => (en: string, es: string) => (lang === "es" ? es : en);

export type Sheet = ExplorerProps & {
  index: typeof index;
  training: ReturnType<typeof masteryIndex>;
  records: ReturnType<typeof openingGames>;
  collection: ReturnType<typeof organizer>;
  show: (id: string) => void;
  star: (id: string) => void;
  filters: Filters;
};

function Toggle({ line, book }: { line: AtlasLine; book: Sheet }) {
  const selected = book.collection.favorites.has(line.id);
  const t = text(book.p.lang);
  const label = t("Favorite", "Favorita") + " · " + title(line, book.p.lang);
  return (
    <button
      className="atl-star"
      aria-label={label}
      title={label}
      aria-pressed={selected}
      onClick={() => book.star(line.id)}
    >
      <Star aria-hidden="true" fill={selected ? "currentColor" : "none"} />
    </button>
  );
}

function Directory({ book, update }: { book: Sheet; update: (v: Partial<Filters>) => void }) {
  const { p, filters: f, training, records, collection } = book;
  const t = text(p.lang);
  const matches = useMemo(
    () =>
      browse(
        searchCatalog(f.query.replace(/berlinesa/gi, "Berlín")),
        f,
        p.lang,
        p.elo,
        records,
        training,
        collection,
      ),
    [f, p.lang, p.elo, records, training, collection],
  );
  const families = useMemo(
    () =>
      [...index.families.values()]
        .map((lines) => lines[0])
        .sort((a, b) => family(a, p.lang).localeCompare(family(b, p.lang), p.lang)),
    [p.lang],
  );
  const filtered =
    Number(!!f.difficulty) + Number(!!f.progress) + Number(!!f.family) + Number(f.color !== "both");
  const [shelf, setShelf] = useState<Shelf>(() => history.state?.lessonShelf ?? "all");
  function filter(value: Shelf) {
    setShelf(value);
    history.replaceState({ ...history.state, lessonShelf: value }, "");
  }
  const side = f.color === "both" ? (p.deepStudy?.color ?? "w") : f.color;
  const narrowed =
    f.query.trim() || f.family || f.difficulty || f.progress || f.group !== "all" || f.order !== "suggested";
  const [more, setMore] = useState(!!(f.difficulty || f.progress || f.family));
  const max = Math.max(0, Math.ceil(matches.length / perPage) - 1);
  const page = Math.min(max, f.page);
  const from = page * perPage;
  const range = matches.slice(from, from + perPage);
  const levels = [
    t("Any level", "Todos los niveles"),
    t("Basic", "Básica"),
    t("Intermediate", "Intermedia"),
    t("Advanced", "Avanzada"),
  ];
  const groups = {
    all: t("All", "Todas"),
    favorites: t("Favorites", "Favoritas"),
    recent: t("Recently practiced", "Recientes"),
    saved: t("My repertoire", "Mi repertorio"),
    games: records.demo ? t("Sample games", "Partidas de ejemplo") : t("My games", "Mis partidas"),
  };
  const progress = {
    unseen: t("New", "Nueva"),
    started: t("In progress", "En curso"),
    due: t("Due", "Pendiente"),
    mastered: t("Mastered", "Dominada"),
  };
  function turn(n: number) {
    update({ page: n });
    const heading = document.querySelector<HTMLElement>(".atl-heading");
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start" });
  }
  return (
    <div className="atl-directory" tabIndex={-1}>
      <LibraryStart book={book} side={side} />
      <div className="atl-search">
        <label>
          <Search aria-hidden="true" />
          <input
            type="search"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            value={f.query}
            maxLength={600}
            aria-label={t("Search openings", "Buscar aperturas")}
            placeholder={t("Search", "Buscar")}
            title={t("Name, ECO or moves", "Nombre, ECO o jugadas")}
            onChange={(e) => update({ query: e.currentTarget.value })}
          />
        </label>
        <button aria-expanded={more} aria-controls="atl-filters" onClick={() => setMore(!more)}>
          <SlidersHorizontal aria-hidden="true" />
          {t("Filters", "Filtros")}
          {filtered > 0 ? " · " + filtered : ""}
        </button>
        <a
          href="#explore"
          className="shelf-position"
          aria-label={t("Search a position", "Buscar por posición")}
          title={t("Search a position", "Buscar por posición")}
        >
          <ScanSearch aria-hidden="true" />
        </a>
      </div>
      <div className="atl-filters" id="atl-filters" hidden={!more}>
        <label>
          {t("Family", "Familia")}
          <select value={f.family} onChange={(e) => update({ family: e.currentTarget.value })}>
            <option value="">{t("All families", "Todas las familias")}</option>
            {families.map((line) => (
              <option key={line.family} value={line.family}>
                {family(line, p.lang)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Training color", "Color")}
          <select
            value={f.color}
            onChange={(e) => update({ color: e.currentTarget.value as Filters["color"] })}
          >
            <option value="both">{t("Both sides", "Ambos colores")}</option>
            <option value="w">{t("White", "Blancas")}</option>
            <option value="b">{t("Black", "Negras")}</option>
          </select>
        </label>
        <label>
          {t("Difficulty", "Dificultad")}
          <select value={f.difficulty} onChange={(e) => update({ difficulty: e.currentTarget.value })}>
            {levels.map((name, n) => (
              <option key={name} value={n || ""}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Progress", "Progreso")}
          <select
            value={f.progress}
            onChange={(e) => update({ progress: e.currentTarget.value as Filters["progress"] })}
          >
            <option value="">{t("Any status", "Todos")}</option>
            {Object.entries(progress).map(([value, name]) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button className="plain" onClick={() => update(initialFilters)}>
          {t("Reset", "Limpiar")}
        </button>
      </div>
      <OpeningShelf
        book={book}
        color={side}
        select={(color) => update({ color })}
        results={narrowed ? matches.map((m) => m.line) : undefined}
        shelf={shelf}
        filter={filter}
      />
      <div className="atl-heading" tabIndex={-1}>
        <div>
          <h2>{t("Opening library", "Biblioteca de aperturas")}</h2>
          <small>
            {families.length.toLocaleString(p.lang)} {t("families", "familias")} ·{" "}
            {atlas.length.toLocaleString(p.lang)} {t("lines", "líneas")}
          </small>
        </div>
        <a className="atl-link" href="#openings/courses">
          <GraduationCap aria-hidden="true" />
          {t("Guided courses", "Cursos guiados")}
        </a>
      </div>
      <div className="atl-extras">
        <a href="#academy">{t("Academy", "Academia")}</a>
        <a href="#learn">{t("Study tools", "Más herramientas")}</a>
        <a href="#packages">{t("Offline", "Sin conexión")}</a>
      </div>
      <div className="atl-tools">
        <select
          aria-label={t("Collection", "Colección")}
          value={f.group}
          onChange={(e) => update({ group: e.currentTarget.value as Filters["group"] })}
        >
          {Object.entries(groups).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label={t("Order by", "Ordenar por")}
          value={f.order}
          onChange={(e) => update({ order: e.currentTarget.value as Filters["order"] })}
        >
          <option value="suggested">{t("Suggested", "Sugeridas")}</option>
          <option value="frequent">{t("Most played", "Más jugadas")}</option>
          <option value="eco">{t("ECO code", "Código ECO")}</option>
          <option value="alphabetic">{t("Name", "Nombre")}</option>
        </select>
        <small role="status">
          {range.length
            ? String(from + 1) +
              "–" +
              (from + range.length) +
              " " +
              t("of", "de") +
              " " +
              matches.length.toLocaleString(p.lang)
            : t("No matches", "Sin resultados")}
        </small>
      </div>
      {!f.difficulty && !f.progress && f.group === "all" && matches.length > 0 && (
        <CourseEntry
          side={f.color}
          lang={p.lang}
          query={f.query}
          selected={f.family ? matches[0].line : undefined}
        />
      )}
      {records.demo && (
        <small>{t("Game counts use the demo history.", "Los recuentos usan las partidas de ejemplo.")}</small>
      )}
      {!matches.length ? (
        <div className="atl-empty">
          <h2>{t("No lines match this selection", "No hay líneas con esta selección")}</h2>
          {f.group === "games" && !records.total && (
            <a href="#games">{t("Import a game", "Importar una partida")}</a>
          )}
          <button onClick={() => update(initialFilters)}>
            {t("See all openings", "Ver todas las aperturas")}
          </button>
        </div>
      ) : (
        <ul className="atl-results">
          {range.map(({ line, status, frequency }) => (
            <li key={line.id}>
              <button className="atl-result" data-line={line.id} onClick={() => book.show(line.id)}>
                <Diagram fen={line.fen} color={f.color === "b" ? "b" : "w"} />
                <span className="atl-label">
                  <span className="atl-meta">
                    <b>{line.eco}</b>
                    {levels[line.difficulty]}
                    {frequency > 0 && (
                      <span>
                        {frequency} {frequency === 1 ? t("game", "partida") : t("games", "partidas")}
                      </span>
                    )}
                  </span>
                  <strong>{title(line, p.lang)}</strong>
                  <small className="atl-san">{line.pgn}</small>
                  {status.state !== "unseen" && (
                    <small>
                      {progress[status.state]} · {status.percent}% {t("mastery", "de dominio")}
                    </small>
                  )}
                </span>
              </button>
              <Toggle line={line} book={book} />
            </li>
          ))}
        </ul>
      )}
      {max > 0 && (
        <div className="atl-pages">
          <button
            aria-label={t("Previous page", "Página anterior")}
            disabled={!page}
            onClick={() => turn(page - 1)}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <label>
            {t("Page", "Página")}
            <select value={page} onChange={(e) => turn(Number(e.currentTarget.value))}>
              {Array.from({ length: max + 1 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n - 1}>
                  {n}
                </option>
              ))}
            </select>{" "}
            / {max + 1}
          </label>
          <button
            aria-label={t("Next page", "Página siguiente")}
            disabled={page === max}
            onClick={() => turn(page + 1)}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function Explorer(props: ExplorerProps) {
  const { p, id, go, patch } = props;
  const [filters, setFilters] = useState<Filters>(() => history.state?.atlasFilters ?? initialFilters);
  const minute = Math.floor(Date.now() / 60000);
  const records = useMemo(() => openingGames(index, p.games, p.sync), [p.games, p.sync]);
  const training = useMemo(() => masteryIndex(index, p.study, minute * 60000), [p.study, minute]);
  const collection = useMemo(
    () => organizer(index, { favorites: p.favorites, recent: p.recent, lines: p.lines }),
    [p.favorites, p.recent, p.lines],
  );
  const line = id ? index.byId.get(id) : undefined;

  useLayoutEffect(() => {
    const restore = !id && history.state?.atlasBack;
    const request = requestAnimationFrame(() => {
      const target = restore
        ? document.querySelector<HTMLElement>("[data-line='" + CSS.escape(restore.id) + "']")
        : document.querySelector<HTMLElement>(".atl-detail h1");
      target?.focus({ preventScroll: true });
      window.scrollTo(0, restore?.y ?? 0);
    });
    return () => cancelAnimationFrame(request);
  }, [id]);
  function show(key: string) {
    if (!id)
      history.replaceState(
        { ...history.state, atlasBack: { id: key, y: window.scrollY }, atlasFilters: filters },
        "",
      );
    go(route(props.asBlack ? "b:" + key : key));
    history.replaceState({ ...history.state, atlasFilters: filters, atlasParent: !id }, "");
  }
  function update(v: Partial<Filters>) {
    const next = { ...filters, page: 0, ...v };
    setFilters(next);
    history.replaceState({ ...history.state, atlasFilters: next, atlasBack: undefined }, "");
  }
  function star(key: string) {
    const next = new Set(p.favorites);
    if (!next.delete(key)) next.add(key);
    patch({ favorites: [...next] });
  }
  const book = { ...props, filters, training, collection, records, show, star, index };
  function close() {
    if (history.state?.atlasParent) history.back();
    else {
      go("openings");
      history.replaceState({ ...history.state, atlasFilters: filters }, "");
    }
  }
  if (id && !line)
    return (
      <div className="atl-empty">
        <h1>{text(p.lang)("Line unavailable", "Línea no disponible")}</h1>
        <button onClick={close}>{text(p.lang)("Go to the library", "Ver biblioteca")}</button>
      </div>
    );
  return line ? (
    <Detail
      key={line.id + String(props.asBlack)}
      line={line}
      book={book}
      back={close}
      favorite={(chosen) => <Toggle book={book} line={chosen} />}
    />
  ) : (
    <Directory book={book} update={update} />
  );
}
