import { ShuffleLink } from "./ShuffleLink";
import { DEFAULT_POSITION } from "chess.js";
import {
  ArrowLeft,
  BookOpen,
  Brain,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  Eye,
  GitBranch,
  Play,
  Plus,
  ScanEye,
  Search,
  Swords,
  Timer,
} from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  branchDrills,
  commonPrefix,
  decisionsFor,
  divergence,
  type Progress,
  type ProgressFilter,
  positionProgress,
} from "../application/library-progress";
import {
  type Color,
  copy,
  courses,
  type Exercise,
  type Lang,
  type Line,
  lineDrills,
  replay,
} from "../domain/courses";
import type { Opening } from "../domain/eco";
import type { Study } from "../domain/learning";
import { atlas, catalog, identify } from "../infrastructure/eco";
import { CourseEntry } from "./WhiteEntry";
import { courseSearch } from "../infrastructure/whiteBook";
import { Board, Diagram } from "./Board";

export { branchDrills } from "../application/library-progress";

import "./library.css";

interface Props {
  study: Study;
  lang: Lang;
  onStart: (items: Exercise[], mode: "guided" | "timed" | "recall") => void;
  onSave: (name: string, color: Color, moves: string[]) => void;
  onSpar: (fen: string) => void;
}
interface Sample {
  n: number;
  m: [string, number][];
  example: string | null;
}
type Bands = Record<string, Sample>[];
type Translate = (en: string, es: string) => string;
const byLine = new Map(courses.map((line) => [line.id, identify(replay(line.moves).map((m) => m.after))]));
const familyLines = (key: string) => courses.filter((l) => l.title.en === key);
const families = Array.from(new Set(courses.map((l) => l.title.en))).map(familyLines);
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .replace(/[-–]/g, " ");
const ecoEntries = catalog.map((opening) => ({
  opening,
  key: normalize([opening.eco, opening.name, opening.moves.join(" ")].join(" ")),
}));

function asLine(opening: Opening, color: Color): Line {
  return {
    id: `eco-${catalog.indexOf(opening)}-${color}`,
    title: copy(opening.name, opening.name),
    branch: copy(opening.eco, opening.eco),
    moves: opening.moves,
    color,
    idea: copy(
      "Study the reference sequence from the chosen side. After each move, check which central squares are newly defended.",
      "Estudia la secuencia de referencia con el color elegido. Tras cada jugada, identifica qué casillas del centro quedan defendidas.",
    ),
    trap: copy(
      "An opening name identifies a position. This sequence is an example and other moves may be equally good.",
      "El nombre de la apertura identifica una posición. Esta secuencia es un ejemplo y otras jugadas pueden ser igual de buenas.",
    ),
  };
}
function Recognition({
  lang,
  t,
  study,
  close,
}: {
  lang: Lang;
  t: Translate;
  study: (l: Line) => void;
  close: () => void;
}) {
  const [round, next] = useState(0);
  const [guess, guessName] = useState("");
  const [hits, score] = useState(0);
  const examples = useMemo(() => {
    const distinct = new Map<string, Line>();
    for (const group of families) {
      const branch = group[0];
      const opening = byLine.get(branch.id);
      if (opening && !distinct.has(opening.family)) distinct.set(opening.family, branch);
    }
    return Array.from(distinct);
  }, []);
  const [seed] = useState(() => Math.floor(Math.random() * examples.length));
  const i = (round + seed) % examples.length;
  const [answer, line] = examples[i];
  const choices = [
    answer,
    examples[(i + 1) % examples.length][0],
    examples[(i + 3) % examples.length][0],
  ].sort();
  const match = byLine.get(line.id);
  return (
    <div className="page stack lib-quiz">
      <div className="row spread">
        <button type="button" onClick={close}>
          <ArrowLeft />
          {t("Library", "Biblioteca")}
        </button>
        <span>
          {hits} / {round + Number(!!guess)}
        </span>
      </div>
      <h1 tabIndex={-1}>{t("Recognize the opening", "Reconoce la apertura")}</h1>
      <div className="split">
        <Board fen={match?.fen ?? DEFAULT_POSITION} lang={lang} color="w" />
        <div className="stack panel">
          <strong>
            {t("Which opening family matches this position?", "¿A qué familia corresponde esta posición?")}
          </strong>
          <p className="muted">{match?.moves.join(" ")}</p>
          {choices.map((choice) => (
            <button
              key={choice}
              type="button"
              disabled={!!guess}
              aria-pressed={guess === choice}
              onClick={() => {
                guessName(choice);
                if (choice === answer) score(hits + 1);
              }}
            >
              {choice}
            </button>
          ))}
          <div aria-live="polite">
            {guess && (
              <p>
                {guess === answer ? t("Correct", "Correcto") : t("Answer", "Respuesta")} · {answer} (
                {match?.eco})
              </p>
            )}
          </div>
          {guess && (
            <>
              <button
                type="button"
                className="primary"
                onClick={() => {
                  guessName("");
                  next(round + 1);
                }}
              >
                {t("Next position", "Siguiente posición")}
                <ChevronRight />
              </button>
              <button type="button" onClick={() => study(line)}>
                {t("Study this line", "Estudiar esta línea")}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Frequency({
  sample,
  band,
  change,
  t,
  lang,
  failed,
}: {
  sample?: Sample;
  band: number;
  change: (index: number) => void;
  t: Translate;
  lang: Lang;
  failed: boolean;
}) {
  return (
    <section className="stack lib-frequencies">
      <div className="row spread">
        <strong>{t("Common replies", "Respuestas frecuentes")}</strong>
        <select
          aria-label={t("Lichess rating band", "Rango de puntuación Lichess")}
          value={band}
          onChange={(e) => change(Number(e.target.value))}
        >
          {["< 1400", "1400–1799", "1800+"].map((label, i) => (
            <option key={label} value={i}>
              Lichess · {label}
            </option>
          ))}
        </select>
      </div>
      {sample ? (
        <>
          <div className="lib-frequency">
            {sample.m.map(([san, total]) => (
              <div key={san}>
                <b>{san}</b>
                <progress aria-label={san} value={total} max={sample.n} />
                <span>
                  {Math.round((100 * total) / sample.n)}% · {total}
                </span>
              </div>
            ))}
          </div>
          <small className="muted">
            {sample.n.toLocaleString(lang)}{" "}
            {t("rated games following these exact moves", "partidas puntuadas con esta secuencia exacta")}
          </small>
          {sample.example && (
            <a href={`https://lichess.org/${sample.example}`} target="_blank" rel="noreferrer">
              {t("Sample game on Lichess", "Partida de ejemplo en Lichess")} <ExternalLink size={15} />
            </a>
          )}
        </>
      ) : (
        <p>
          {failed
            ? t(
                "Statistics unavailable. Reopen the lesson while connected.",
                "Estadísticas no disponibles. Vuelve a abrir la lección con conexión.",
              )
            : t(
                "No sample here. Step back or change the band.",
                "Sin muestra aquí. Retrocede o cambia de rango.",
              )}
        </p>
      )}
      <small className="muted">
        {t(
          "Lichess sample · Nov 2026. Mean rating of both players. Not equivalent to Chess.com ratings.",
          "Muestra de Lichess · nov. 2026. Promedio de ambos jugadores. No equivale al Elo de Chess.com.",
        )}
      </small>
    </section>
  );
}

const previews = new Map(
  courses.map((line) => [line.id, replay(line.moves.slice(0, 7)).at(-1)?.after ?? DEFAULT_POSITION]),
);

const language =
  (lang: Lang): Translate =>
  (en, es) =>
    lang === "en" ? en : es;
const displayStates = (t: Translate) => ({
  all: t("All progress", "Todo el progreso"),
  unseen: t("New", "Nuevas"),
  due: t("Due", "Pendientes"),
  started: t("In progress", "En curso"),
  review: t("Learned", "Aprendidas"),
});

function Counts({ stats, t }: { stats: Progress; t: Translate }) {
  return (
    <span className="lib-counts">
      <span>
        {stats.attempted}/{stats.total} {t("practiced", "practicadas")}
      </span>
      {stats.due > 0 ? (
        <b>
          <Clock3 aria-hidden="true" />
          {stats.due} {t("due", "para repasar")}
        </b>
      ) : stats.state === "review" ? (
        <b>{displayStates(t).review}</b>
      ) : null}
    </span>
  );
}

function position(index: number, move: string) {
  return `${Math.floor(index / 2) + 1}${index % 2 ? "…" : "."}${move}`;
}

function Detail({
  line,
  band,
  change,
  select,
  close,
  lang,
  study,
  onStart,
  onSave,
  onSpar,
}: Props & {
  line: Line;
  band: number;
  change: (band: number) => void;
  select: (line: Line) => void;
  close: () => void;
}) {
  const t = language(lang);
  const reference = line.id.startsWith("eco-");
  const selectedOpening = reference ? atlas[Number(line.id.split("-")[1])] : byLine.get(line.id);
  const branches = reference ? [line] : familyLines(line.title.en);
  const split = commonPrefix(branches);
  const drills = useMemo(() => (reference ? lineDrills(line) : decisionsFor(line)), [line, reference]);
  const initialPly = reference
    ? line.moves.length
    : (drills.find((q) => (q.ply ?? 0) >= divergence(line, branches))?.ply ?? split);
  const [ply, go] = useState(initialPly);
  const [hint, show] = useState(false);
  const [feedback, note] = useState("");
  const [bands, setBands] = useState<Bands>();
  const [failed, fail] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let active = true;
    import("../infrastructure/stats.json")
      .then((module) => {
        if (active) setBands(module.default as unknown as Bands);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, []);
  useLayoutEffect(() => {
    const list = strip.current;
    const item = list?.children.item(ply);
    if (!list || !(item instanceof HTMLElement)) return;
    const align = () => {
      const width = item.getBoundingClientRect().width;
      if (!width) return;
      const half = Math.floor(Math.round(list.clientWidth / width) / 2);
      list.scrollLeft = width * Math.max(0, ply - half);
    };
    const observer = new ResizeObserver(align);
    observer.observe(list);
    align();
    return () => observer.disconnect();
  }, [ply]);
  const moves = useMemo(() => replay(line.moves), [line]);
  const fen = ply ? moves[ply - 1].after : DEFAULT_POSITION;
  const chart = bands?.[band];
  const sample = chart?.[line.moves.slice(0, ply).join(" ")];
  const fork = chart?.[line.moves.slice(0, split).join(" ")];
  const count = (branch: Line) => fork?.m.find(([san]) => san === branch.moves[split])?.[1] ?? 0;
  const ranked = branches.toSorted((a, b) => count(b) - count(a));
  const now = Date.now();
  const stats = positionProgress(drills, study, now);
  const resume = stats.resume.length > 0 && (stats.attempted > 0 || stats.due > 0);
  const next = moves[ply];
  const name = reference ? line.title[lang] : `${line.title[lang]} · ${line.branch[lang]}`;
  function set(p: number) {
    go(p);
    show(false);
    note("");
  }
  function tryMove(san: string) {
    if (san === next?.san) {
      set(ply + 1);
      note(t("Matches the line.", "Coincide con la línea."));
      return;
    }
    const other = branches.find(
      (l) => l.moves.slice(0, ply + 1).join(" ") === line.moves.slice(0, ply).concat(san).join(" "),
    );
    note(
      other
        ? `${t("Also in", "También en")} ${other.branch[lang]}`
        : t("Legal move outside this line.", "Jugada legal fuera de esta variante."),
    );
  }
  return (
    <div className="page lib-detail">
      <header className="lib-return">
        <button type="button" className="plain" onClick={close}>
          <ArrowLeft />
          {t("Opening library", "Biblioteca de aperturas")}
        </button>
        <span>
          {byLine.get(line.id)?.eco ?? line.branch[lang]} ·{" "}
          {line.color === "w" ? t("White", "Blancas") : t("Black", "Negras")}
        </span>
      </header>
      <div className="lib-layout">
        <div className="lib-board">
          <div className="lib-position">
            <div className="lib-title">
              <h1 tabIndex={-1}>{line.title[lang]}</h1>
              {!reference && <h2>{line.branch[lang]}</h2>}
            </div>
            <Board
              fen={fen}
              color={line.color}
              lang={lang}
              last={moves[ply - 1]?.lan}
              onMove={next ? tryMove : undefined}
              arrows={next && hint ? [next.lan] : []}
            />
          </div>
          <div className="lib-nav">
            <button
              type="button"
              disabled={!ply}
              aria-label={t("Previous move", "Jugada anterior")}
              onClick={() => set(ply - 1)}
            >
              <ChevronLeft />
            </button>
            <div className="lib-moves" ref={strip}>
              <button type="button" aria-pressed={ply === 0} onClick={() => set(0)}>
                {t("Start", "Inicio")}
              </button>
              {moves.map((move, i) => (
                <button
                  type="button"
                  key={move.before}
                  aria-pressed={ply === i + 1}
                  aria-label={position(i, move.san)}
                  onClick={() => set(i + 1)}
                >
                  {move.color === "w" && <small>{i / 2 + 1}.</small>}
                  {move.san}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={!next}
              aria-label={t("Next move", "Jugada siguiente")}
              onClick={() => set(ply + 1)}
            >
              <ChevronRight />
            </button>
          </div>
          <div className="lib-turn">
            <p aria-live="polite">
              {feedback}{" "}
              {next
                ? next.color === "w"
                  ? t("White to move", "Juegan blancas")
                  : t("Black to move", "Juegan negras")
                : t("End of the line", "Fin de la línea")}
            </p>
            <button type="button" disabled={!next} aria-pressed={hint} onClick={() => show(!hint)}>
              <Eye />
              {t("Hint", "Pista")}
            </button>
          </div>
        </div>
        <div className="lib-side">
          {reference && (
            <label>
              {t("Train as", "Practicar con")}
              <select
                value={line.color}
                onChange={(e) =>
                  select({
                    ...line,
                    color: e.target.value as Color,
                    id: line.id.slice(0, -1) + e.target.value,
                  })
                }
              >
                <option value="w">{t("White", "Blancas")}</option>
                <option disabled={line.moves.length < 2} value="b">
                  {t("Black", "Negras")}
                </option>
              </select>
            </label>
          )}
          <div className="lib-actions">
            {resume && (
              <button className="primary" type="button" onClick={() => onStart(stats.resume, "recall")}>
                <Play />
                {stats.due
                  ? t("Review due moves", "Repasar pendientes")
                  : t("Resume this line", "Retomar la variante")}
                <span>· {stats.resume.length}</span>
              </button>
            )}
            <div>
              <button
                type="button"
                className={!resume ? "primary" : ""}
                onClick={() => onStart(drills, "guided")}
              >
                <BookOpen />
                {t("Guided lesson", "Lección guiada")}
              </button>
              <button type="button" onClick={() => onStart(drills, "recall")}>
                <Brain />
                {t("Recall", "De memoria")}
              </button>
            </div>
          </div>
          {selectedOpening && <ShuffleLink id={selectedOpening.id} color={line.color} lang={lang} />}
          <p>{line.idea[lang]}</p>
          {!reference && (
            <section className="lib-branches">
              <div className="row spread">
                <h3>{t("Variations", "Variantes")}</h3>
                <button
                  type="button"
                  className="plain"
                  onClick={() => onStart(branchDrills(ranked), "recall")}
                >
                  <GitBranch />
                  {t("Practice branches", "Practicar variantes")}
                </button>
              </div>
              {branches.map((branch) => {
                const idx = divergence(branch, branches);
                const progress = positionProgress(decisionsFor(branch), study, now);
                return (
                  <div className="lib-branch" key={branch.id}>
                    <button
                      type="button"
                      aria-pressed={line.id === branch.id}
                      aria-describedby={`${branch.id}-move ${branch.id}-progress`}
                      onClick={() => select(branch)}
                    >
                      {branch.branch[lang]}
                    </button>
                    <small id={`${branch.id}-move`}>{position(idx, branch.moves[idx])}</small>
                    <span id={`${branch.id}-progress`}>
                      <Counts stats={progress} t={t} />
                    </span>
                  </div>
                );
              })}
              <small>
                {t(
                  "Shared positions count across lines.",
                  "Las posiciones comunes cuentan en varias líneas.",
                )}
              </small>
            </section>
          )}
          <div className="lib-extras">
            <button type="button" onClick={() => onStart(drills, "timed")}>
              <Timer />
              {t("Timed drill", "Contra el reloj")}
            </button>
            <button type="button" onClick={() => onSpar(fen)}>
              <Swords />
              {t("Play from here", "Jugar desde aquí")}
            </button>
            <button type="button" onClick={() => onSave(name, line.color, line.moves)}>
              <Plus />
              {t("Add to repertoire", "Añadir al repertorio")}
            </button>
          </div>
          <div className="lib-tip">
            <strong>
              {reference ? t("Reference line", "Línea de referencia") : t("Watch for", "Ten en cuenta")}
            </strong>
            <p>{line.trap[lang]}</p>
          </div>
          <Frequency sample={sample} band={band} change={change} t={t} lang={lang} failed={failed} />
        </div>
      </div>
    </div>
  );
}

type Filters = {
  tab: "study" | "eco";
  search: string;
  side: Color | "all";
  filter: ProgressFilter;
  limit: number;
  band: number;
};
const clear: Filters = { tab: "study", search: "", side: "all", filter: "all", limit: 24, band: 0 };
function route(id: string) {
  const ref = /^eco-(\d+)-([wb])$/.exec(id);
  if (ref && catalog[+ref[1]]) return asLine(catalog[+ref[1]], ref[2] as Color);
  return courses.find((c) => c.id === id);
}
function Catalog({
  lang,
  study,
  filters,
  update,
  select,
  quiz,
}: Pick<Props, "lang" | "study"> & {
  filters: Filters;
  update: (patch: Partial<Filters>) => void;
  select: (l: Line) => void;
  quiz: () => void;
}) {
  const t = language(lang);
  const { search, side, filter, tab, limit } = filters;
  const needle = normalize(search.trim());
  const ecotab = tab === "eco";
  const showCourses = !ecotab && filter === "all" && (!needle || courseSearch(search, lang).length > 0);
  const results = useMemo(
    () => (ecotab ? ecoEntries.filter((row) => row.key.includes(needle)) : []),
    [needle, ecotab],
  );
  const states = displayStates(t);
  const now = Date.now();
  const groups = families
    .map((group) =>
      group.filter((line) => {
        if (side !== "all" && line.color !== side) return false;
        if (filter !== "all" && positionProgress(decisionsFor(line), study, now).state !== filter)
          return false;
        return normalize(
          [
            line.title.en,
            line.title.es,
            line.branch.en,
            line.branch.es,
            line.moves.join(" "),
            byLine.get(line.id)?.eco,
          ].join(" "),
        ).includes(needle);
      }),
    )
    .filter((g) => g.length);
  return (
    <div className="page library">
      <header className="lib-banner">
        <h1 tabIndex={-1}>{t("Opening library", "Biblioteca de aperturas")}</h1>
        <span>
          {families.length} {t("courses", "cursos")} · {courses.length} {t("variations", "variantes")}
        </span>
      </header>
      <div className="lib-tabs">
        <button type="button" aria-pressed={!ecotab} onClick={() => update({ tab: "study" })}>
          {t("Lessons", "Lecciones")}
        </button>
        <button type="button" aria-pressed={ecotab} onClick={() => update({ tab: "eco" })}>
          ECO
        </button>
        <button type="button" data-course="quiz" onClick={quiz}>
          <ScanEye />
          {t("Recognition quiz", "Reconoce la apertura")}
        </button>
      </div>
      <div className="lib-filters">
        <label className="lib-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            aria-label={t("Search openings", "Buscar aperturas")}
            placeholder={t("Name, ECO or moves", "Nombre, ECO o jugadas")}
            value={search}
            onChange={(e) => update({ search: e.target.value, limit: 24 })}
          />
        </label>
        {!ecotab && (
          <>
            <select
              aria-label={t("Color", "Color")}
              value={side}
              onChange={(e) => update({ side: e.target.value as Filters["side"] })}
            >
              <option value="all">{t("Both sides", "Ambos colores")}</option>
              <option value="w">{t("White", "Blancas")}</option>
              <option value="b">{t("Black", "Negras")}</option>
            </select>
            <select
              aria-label={t("Progress", "Progreso")}
              value={filter}
              onChange={(e) => update({ filter: e.target.value as ProgressFilter })}
            >
              {Object.entries(states).map(([key, label]) => (
                <option value={key} key={key}>
                  {label}
                </option>
              ))}
            </select>
          </>
        )}
      </div>
      {showCourses && <CourseEntry side={side} lang={lang} query={search} />}
      {(ecotab ? !results.length : !groups.length && !showCourses) ? (
        <div className="lib-empty" role="status">
          <strong>{t("No openings match these filters.", "No hay aperturas con estos filtros.")}</strong>
          <button type="button" onClick={() => update({ ...clear, tab })}>
            {t("Clear filters", "Quitar filtros")}
          </button>
        </div>
      ) : ecotab ? (
        <>
          <small>
            {results.length.toLocaleString(lang)}{" "}
            {t(
              "reference lines · English ECO names, international notation",
              "líneas de referencia · Nombres ECO en inglés, notación internacional",
            )}
          </small>
          <div className="lib-eco-grid">
            {results.slice(0, limit).map(({ opening }) => {
              const line = asLine(opening, "w");
              return (
                <button
                  type="button"
                  key={opening.fen}
                  className="lib-entry"
                  data-course={line.id}
                  onClick={() => select(line)}
                >
                  <b>{opening.eco}</b>
                  <span>
                    {opening.name}
                    <small>{opening.moves.join(" ")}</small>
                  </span>
                  <ChevronRight />
                </button>
              );
            })}
          </div>
          {results.length > limit && (
            <button type="button" onClick={() => update({ limit: limit + 24 })}>
              {t("Show more", "Mostrar más")}
            </button>
          )}
        </>
      ) : (
        <div className="lib-columns">
          {(["w", "b"] as const).map((color) => {
            const subset = groups.filter((group) => group[0].color === color);
            return subset.length ? (
              <section className="lib-shelf" key={color}>
                <h2>
                  <i aria-hidden="true" data-color={color} />
                  {color === "w"
                    ? t("Play as White", "Juega con blancas")
                    : t("Play as Black", "Juega con negras")}
                </h2>
                {subset.map((group) => {
                  const stats = positionProgress(group.flatMap(decisionsFor), study, now);
                  const line =
                    group.find((l) => positionProgress(decisionsFor(l), study, now).due > 0) ?? group[0];
                  const code = byLine.get(line.id)?.eco;
                  return (
                    <button
                      type="button"
                      className="lib-course"
                      key={line.id}
                      onClick={() => select(line)}
                      data-course={line.id}
                    >
                      <Diagram fen={previews.get(line.id) ?? DEFAULT_POSITION} color={color} />
                      <span className="lib-meta">
                        <small>
                          {code && <b>{code} · </b>}
                          {group.length} {group.length === 1 ? t("line", "línea") : t("lines", "líneas")}
                        </small>
                        <strong>{line.title[lang]}</strong>
                        {group.length === 1 && <span>{line.branch[lang]}</span>}
                        <Counts stats={stats} t={t} />
                      </span>
                      <ChevronRight aria-hidden="true" />
                    </button>
                  );
                })}
              </section>
            ) : null;
          })}
        </div>
      )}
    </div>
  );
}

export default function Library(props: Props) {
  const [filters, setFilters] = useState<Filters>(() => history.state?.openingFilters ?? clear);
  const raw = location.hash.split("/")[1] ?? "";
  const id = raw === "courses" ? "" : raw;
  const current = useMemo(() => route(id), [id]);
  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    setFilters(next);
    history.replaceState({ ...history.state, openingFilters: next }, "");
  }
  function enter(line?: Line) {
    const key = line?.id ?? "quiz";
    const state = {
      openingFilters: filters,
      openingParent: current || id === "quiz" ? history.state?.openingParent : true,
    };
    if (current || id === "quiz") {
      location.replace(`#openings/${key}`);
    } else {
      history.replaceState(
        { ...history.state, openingFilters: filters, openingReturn: { key, scroll: window.scrollY } },
        "",
      );
      location.hash = `openings/${key}`;
    }
    history.replaceState({ ...history.state, ...state }, "");
  }
  function close() {
    if (history.state?.openingParent) history.back();
    else location.replace("#openings/courses");
  }
  useLayoutEffect(() => {
    const back = history.state?.openingReturn;
    // Restore synchronously after React commits the list. A deferred focus
    // can steal the first keystroke from the search field on a quick return.
    const heading = document.querySelector<HTMLElement>(".lib-detail h1,.lib-quiz h1,.library h1");
    const button =
      !id && back ? document.querySelector<HTMLElement>(`[data-course="${CSS.escape(back.key)}"]`) : null;
    if (id || back) (button ?? heading)?.focus({ preventScroll: true });
    window.scrollTo(0, !id && back ? back.scroll : 0);
  }, [id]);
  if (current)
    return (
      <Detail
        {...props}
        key={current.id}
        line={current}
        band={filters.band}
        change={(band) => update({ band })}
        select={enter}
        close={close}
      />
    );
  if (id === "quiz")
    return <Recognition lang={props.lang} t={language(props.lang)} study={enter} close={close} />;
  return (
    <Catalog
      lang={props.lang}
      study={props.study}
      filters={filters}
      update={update}
      select={enter}
      quiz={() => enter()}
    />
  );
}
