import { lazy, Suspense } from "react";
const Dossier = lazy(() => import("./Dossier").then((m) => ({ default: m.Dossier })));
import { ShuffleLink } from "./ShuffleLink";
import {
  ArrowLeft,
  BookOpen,
  Brain,
  ChevronsLeft,
  ChevronsRight,
  ChevronLeft,
  ChevronRight,
  Check,
  ArrowLeftRight,
  GitBranch,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Target,
  TriangleAlert,
  CircleHelp,
} from "lucide-react";
import { type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  branch,
  conceptQuestions,
  explore,
  outcomes,
  title,
  type Trail,
  repertoireAction,
  familyProgress,
  family,
} from "../application/explorer";
import type { Color, Lang } from "../domain/courses";
import type { AtlasLine } from "../domain/eco";
import { studyUrl } from "../application/whiteCourse";
import { bookFor } from "../infrastructure/whiteBook";
import { lesson, overview, teach } from "../domain/education";

import { continuations, exact, through } from "../infrastructure/eco";
import { RatedBoard } from "./PositionMeter";
import { bookEstimate } from "../application/lessonPath";
import { Board, Diagram } from "./Board";
import { ConceptQuiz } from "./ConceptQuiz";
import type { Sheet } from "./Explorer";

const text = (lang: Lang) => (en: string, es: string) => (lang === "es" ? es : en);
const nameOfMove = (san: string, ply: number) => Math.floor(ply / 2) + 1 + (ply % 2 ? "… " : ". ") + san;

function LineLinks({ lines, book }: { lines: AtlasLine[]; book: Sheet }) {
  const [limit, more] = useState(5);
  return (
    <div className="atl-branches">
      {lines.slice(0, limit).map((l) => (
        <button key={l.id} onClick={() => book.show(l.id)}>
          <span>
            <b>{l.eco}</b> {title(l, book.p.lang)}
            <small>{l.pgn}</small>
          </span>
          <ChevronRight aria-hidden="true" />
        </button>
      ))}
      {lines.length > limit && (
        <button onClick={() => more(limit + 12)}>
          {text(book.p.lang)("Show more", "Ver más")} · {lines.length - limit}
        </button>
      )}
    </div>
  );
}

function Compare({ line, others, book }: { line: AtlasLine; others: AtlasLine[]; book: Sheet }) {
  const lang = book.p.lang,
    t = text(lang);
  const [id, pick] = useState("");
  const [expanded, toggle] = useState(false);
  const other = others.find((item) => item.id === id) ?? others[0];
  let i = 0;
  while (line.moves[i] && line.moves[i] === other.moves[i]) i++;
  return (
    <details className="atl-disclosure" onToggle={(e) => toggle(e.currentTarget.open)}>
      <summary>{t("Compare variations", "Comparar variantes")}</summary>
      {expanded && (
        <div className="stack">
          <label>
            {t("Compare with", "Comparar con")}
            <select value={other.id} onChange={(e) => pick(e.target.value)}>
              {others.map((item) => (
                <option value={item.id} key={item.id}>
                  {title(item, lang)} · {item.pgn}
                </option>
              ))}
            </select>
          </label>
          <small>
            {t("First difference", "Primera diferencia")} ·{" "}
            {i % 2 ? t("Black", "Negras") : t("White", "Blancas")}
          </small>
          <div className="compare-lines">
            {[line, other].map((l) => {
              const move = l.moves[i] ? nameOfMove(l.moves[i], i) : t("Line ends", "Fin de línea");
              return (
                <div key={l.id}>
                  <strong>{move}</strong>
                  <Diagram
                    fen={l.fens[Math.min(i + 1, l.moves.length)]}
                    label={title(l, lang) + " " + move}
                  />
                  <small>{title(l, lang)}</small>
                  {l.moves[i] && <p>{teach(l, i, lang, book.p.elo)}</p>}
                </div>
              );
            })}
          </div>
          <button onClick={() => book.show(other.id)}>
            {t("Explore this branch", "Explorar esta rama")}
          </button>
        </div>
      )}
    </details>
  );
}
function Variations({
  fen,
  book,
  trail,
  play,
  selected,
}: {
  fen: string;
  book: Sheet;
  trail: Trail;
  play: (san: string) => void;
  selected: AtlasLine;
}) {
  const t = text(book.p.lang);
  const choices = continuations(fen);
  const relatives = book.index.families.get(selected.family)?.filter((l) => l.id !== selected.id) ?? [];
  return (
    <>
      {choices.length > 0 && (
        <section className="atl-tree">
          <h2>
            <GitBranch aria-hidden="true" />
            {t("Next moves", "Continuaciones")}
          </h2>
          <small>
            {t(
              "The count is catalog lines, not games played.",
              "El número indica líneas del catálogo, no partidas jugadas.",
            )}
          </small>
          {choices.map((c) => (
            <div className="atl-edge" key={c.san}>
              <button
                onClick={() => play(c.san)}
                aria-label={t("Play ", "Jugar ") + nameOfMove(c.san, trail.at)}
              >
                {nameOfMove(c.san, trail.at)}
              </button>
              <details>
                <summary>
                  {c.lines.length.toLocaleString(book.p.lang)}{" "}
                  {c.lines.length === 1 ? t("line", "línea") : t("lines", "líneas")}
                </summary>
                <LineLinks lines={c.lines} book={book} />
              </details>
            </div>
          ))}
        </section>
      )}
      {relatives.length > 0 && <Compare key={selected.id} line={selected} others={relatives} book={book} />}
      {relatives.length > 0 && (
        <details className="atl-disclosure">
          <summary>
            {t("Related variations", "Variantes relacionadas")} · {relatives.length}
          </summary>
          <LineLinks lines={relatives} book={book} />
        </details>
      )}
    </>
  );
}

function StudyNotes({
  line,
  book,
  notes,
}: {
  line: AtlasLine;
  book: Sheet;
  notes: ReturnType<typeof overview>;
}) {
  const t = text(book.p.lang);
  const sections = [
    [t("Defining move", "Jugada clave"), notes.defining],
    [t("Pawn structure", "Estructura de peones"), notes.structure],
    [t("Key squares", "Casillas importantes"), notes.squares.join(" · ")],
    [t("Development", "Desarrollo"), notes.development],
    [t("White's plan", "Plan de las blancas"), notes.white],
    [t("Black's plan", "Plan de las negras"), notes.black],
    [t("Common mistakes", "Errores frecuentes"), notes.mistakes],
    [t("Tactical opportunities", "Oportunidades tácticas"), notes.tactics],
    [t("Threats", "Amenazas"), notes.threats],
    [t("Possible response", "Posible respuesta"), notes.response],
    [t("Compared with other lines", "Diferencias con otras líneas"), notes.difference],
  ];
  return (
    <details className="atl-disclosure">
      <summary>{t("Plans, tactics and mistakes", "Planes, tácticas y errores")}</summary>
      <ul>
        {notes.ideas.map((idea) => (
          <li key={idea}>{idea}</li>
        ))}
      </ul>
      <dl>
        {sections.map(
          ([head, copy]) =>
            copy && (
              <div key={head}>
                <dt>{head}</dt>
                <dd>{copy}</dd>
              </div>
            ),
        )}
      </dl>
      <a href={line.source} target="_blank" rel="noreferrer">
        {t("Source line on Lichess GitHub", "Línea original en el GitHub de Lichess")}
      </a>
    </details>
  );
}

function Record({ line, book, color }: { line: AtlasLine; book: Sheet; color: Color }) {
  const { records, p, training } = book;
  const t = text(p.lang);
  const status = training(line, color);
  const whole = familyProgress(book.index.families.get(line.family) ?? [line], training, color);
  const games = records.rows.get(line.id) ?? [];
  const results = outcomes(games);
  const subset = games.filter((g) => g.color === color);
  const side = color === "w" ? t("White", "Blancas") : t("Black", "Negras");
  return (
    <details className="atl-disclosure">
      <summary>
        {t("Mastery", "Dominio")} · {side} · {status.percent}%
      </summary>
      <p>
        {status.learned}/{status.total} {t("decisions in review", "decisiones consolidadas")} ·{" "}
        {status.attempted} {t("attempted", "practicadas")} · {status.due} {t("due now", "pendientes")}
      </p>
      <small>
        {t(
          "Mastery counts decisions in the review phase, before their due date.",
          "El dominio cuenta decisiones en fase de repaso que aún no han vencido.",
        )}
      </small>
      <h3>
        {family(line, p.lang)} · {whole.percent}%
      </h3>
      <p>
        {whole.studied}/{whole.eligible} {t("lines practiced", "líneas practicadas")} · {whole.learned}/
        {whole.total} {t("decisions in review", "decisiones consolidadas")}
      </p>
      <h3>{records.demo ? t("Sample games", "Partidas de ejemplo") : t("My games", "Mis partidas")}</h3>
      {records.total > 0 ? (
        <p>
          {games.length} {t("of", "de")} {records.total}{" "}
          {t("games followed this move order.", "partidas siguieron este orden.")}
        </p>
      ) : (
        <a href="#games">{t("Import games", "Importar partidas")}</a>
      )}
      {games.length > 0 && (
        <>
          <p>
            {t("Wins", "Victorias")} {results.wins} · {t("Draws", "Tablas")} {results.draws} ·{" "}
            {t("Losses", "Derrotas")} {results.losses}
          </p>
          <small>
            {side} · {subset.length}/{games.length}
          </small>
          <div className="atl-branches">
            {games.slice(0, 5).map((g) => (
              <a href={"#analysis/" + g.id + "/" + line.moves.length} key={g.id}>
                {g.white} – {g.black} · {g.result}
                <ChevronRight aria-hidden="true" />
              </a>
            ))}
          </div>
        </>
      )}
    </details>
  );
}

function Training({ line, color, book }: { line: AtlasLine; color: Color; book: Sheet }) {
  const { p, patch, start } = book;
  const t = text(p.lang);
  const course = bookFor(color).family(line);
  const full = (
    <a className="ws-course-link" href={"#study/" + line.id + "/" + color}>
      <BookOpen aria-hidden="true" />
      {t("Full lesson to the middlegame", "Lección completa hasta el medio juego")}
    </a>
  );
  if (color === "b" && line.moves.length < 2)
    return (
      <>
        {full}
        <p>
          {t(
            "This entry ends with White’s first move. Open the course to learn a response.",
            "Esta línea termina con la primera jugada blanca. Abre el curso para aprender a responder.",
          )}
        </p>
        <a className="ws-course-link" href={studyUrl(course.main.id, "b")}>
          <BookOpen aria-hidden="true" />
          {t("Learn as Black", "Aprende con negras")} · {course[p.lang]}
        </a>
      </>
    );
  const { saved, capacity, critical, replacement, add } = repertoireAction(line, color, p);
  const train = (mode: "guided" | "recall" | "puzzle") =>
    start(lesson(line, color, mode, p.elo), mode === "puzzle" ? "mixed" : mode);
  return (
    <>
      {full}
      <a className="ws-course-link" href={studyUrl(course.main.id, color)}>
        <BookOpen aria-hidden="true" />
        {course[p.lang]} · {t("Learn the main line", "Aprender la línea principal")}
      </a>
      {line.moves.length === 1 && (
        <a className="atl-link" href={studyUrl(bookFor("b").family(line).main.id, "b")}>
          {t("Learn how to reply as Black", "Aprender a responder con negras")}
        </a>
      )}
      {course.main.id !== line.id && (
        <a className="atl-link" href={studyUrl(line.id, color)}>
          <BookOpen aria-hidden="true" />
          {t("Understand the line from move one", "Entender la línea desde la primera jugada")}
        </a>
      )}

      <div className="atl-launch">
        <button className="primary" onClick={() => train("guided")}>
          <BookOpen aria-hidden="true" />
          {t("Guided lesson", "Lección guiada")}
        </button>
        <button onClick={() => train("recall")}>
          <Brain aria-hidden="true" />
          {t("Practice", "Practicar")}
        </button>
        <button onClick={() => train("puzzle")}>
          <Target aria-hidden="true" />
          {t("Puzzles", "Ejercicios")}
        </button>
      </div>
      <ShuffleLink id={line.id} color={color} lang={p.lang} />
      {saved ? (
        <a className="atl-link" href="#repertoire">
          <Check aria-hidden="true" />
          {t("Saved in your repertoire", "Guardada en tu repertorio")}
        </a>
      ) : (
        <button className="atl-add plain" onClick={() => patch({ lines: add() })} disabled={capacity}>
          <Plus aria-hidden="true" />
          {capacity
            ? t("Repertoire full", "Repertorio completo")
            : replacement
              ? t("Save the branch ending with ", "Guardar la rama hasta ") +
                nameOfMove(replacement, critical)
              : t("Add to repertoire", "Añadir a mi repertorio")}
        </button>
      )}
    </>
  );
}

export function Detail({
  line,
  book,
  back,
  favorite,
}: {
  line: AtlasLine;
  book: Sheet;
  back: () => void;
  favorite: (line: AtlasLine) => ReactNode;
}) {
  const { p, index, filters } = book;
  const lang = p.lang;
  const t = text(lang);
  const [color, setColor] = useState<Color>(
    book.asBlack || (filters.color === "b" && line.moves.length > 1) ? "b" : "w",
  );
  const [flip, setFlip] = useState(false);
  const [auto, setAuto] = useState(false);
  const [quiz, setQuiz] = useState<number | null>(null);
  const quizButton = useRef<HTMLButtonElement>(null);
  const restoreScroll = useRef(0);
  const original = { moves: line.moves, at: line.moves.length };
  const [trail, setTrail] = useState<Trail>(original);
  const moves = useRef<HTMLDivElement>(null);
  const frame = useMemo(() => explore(index, trail), [index, trail]);
  const branched = trail.moves !== line.moves;
  const selected = branched && frame.line ? frame.line : line;
  const side = selected.moves.length < 2 && !book.asBlack ? "w" : color;
  const notes = useMemo(() => overview(selected, lang, p.elo), [selected, lang, p.elo]);
  const questions = useMemo(
    () => conceptQuestions(index, selected, lang, p.elo, quiz ?? 0),
    [index, selected, lang, p.elo, quiz],
  );
  const orientation = flip ? (side === "b" ? "w" : "b") : side;
  const available = through(frame.fen);
  const matches = exact(trail.moves.slice(0, trail.at));
  const ended = trail.at === trail.moves.length;
  const supported = matches.length > 0 ? matches[0] : undefined;
  const moveInfo = supported && trail.at && !ended ? teach(supported, trail.at - 1, lang, p.elo) : "";
  const name = frame.line
    ? frame.line.eco + " · " + title(frame.line, lang)
    : !trail.at
      ? t("Starting position", "Posición inicial")
      : available.length
        ? t("In the opening tree", "Dentro del árbol de aperturas")
        : t("Outside the catalog", "Fuera del catálogo");
  const trainable = !branched || !!frame.line;
  function moveTo(next: Trail) {
    setAuto(false);
    setTrail(next);
  }
  function play(san: string) {
    moveTo(branch(trail, san));
  }
  function seek(at: number) {
    moveTo({ ...trail, at });
  }
  function replay() {
    if (ended) setTrail({ ...trail, at: 0 });
    setAuto(!auto);
  }
  useEffect(() => {
    if (!auto) return;
    const timer = window.setTimeout(
      () => {
        if (ended) setAuto(false);
        else setTrail({ ...trail, at: trail.at + 1 });
      },
      ended ? 0 : 1150,
    );
    return () => window.clearTimeout(timer);
  }, [trail, auto, ended]);
  useLayoutEffect(() => {
    if (quiz !== null) return;
    const strip = moves.current;
    if (!strip) return;
    const active = strip.children.item(trail.at - 1) as HTMLElement | null;
    strip.style.setProperty("--trailing-room", "0px");
    const target = active ? active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2 : 0;
    const edge = Math.min(Math.max(0, target), strip.scrollWidth - strip.clientWidth);
    const first = [...strip.children].find((el) => el instanceof HTMLElement && el.offsetLeft >= edge - 1) as
      | HTMLElement
      | undefined;
    if (first && active && first.offsetLeft <= active.offsetLeft) {
      const start = first.offsetLeft;
      const room = strip.clientWidth - (strip.scrollWidth - start);
      strip.style.setProperty("--trailing-room", Math.max(0, room) + "px");
      strip.scrollLeft = start;
    } else strip.scrollLeft = edge;
  }, [trail.at, quiz]);
  if (quiz !== null && questions.length)
    return (
      <ConceptQuiz
        questions={questions}
        color={flip ? (side === "w" ? "b" : "w") : side}
        lang={lang}
        close={() => {
          setQuiz(null);
          requestAnimationFrame(() => {
            if (!quizButton.current) return;
            window.scrollTo(0, restoreScroll.current);
            quizButton.current.focus({ preventScroll: true });
          });
        }}
      />
    );
  return (
    <article className="atl-detail">
      <div className="atl-return">
        <button className="plain" onClick={back}>
          <ArrowLeft aria-hidden="true" />
          {t("Library", "Biblioteca")}
        </button>
        <select
          aria-label={t("Train as", "Entrenar con")}
          value={side}
          onChange={(e) => {
            setColor(e.currentTarget.value as Color);
            setFlip(false);
          }}
        >
          <option value="w">{t("White", "Blancas")}</option>
          <option value="b" disabled={selected.moves.length < 2 && !book.asBlack}>
            {t("Black", "Negras")}
          </option>
        </select>
        {favorite(selected)}
      </div>
      <div className="atl-study">
        <div className="atl-board">
          <RatedBoard
            fen={frame.fen}
            color={orientation}
            lang={lang}
            estimate={bookEstimate(frame.fen, supported ?? available[0])}
          >
            <Board
              fen={frame.fen}
              color={orientation}
              last={frame.last}
              lang={lang}
              onMove={frame.limited ? undefined : play}
            />
          </RatedBoard>
          <div className="atl-control">
            <button
              aria-label={t("First position", "Primera posición")}
              onClick={() => seek(0)}
              disabled={!trail.at}
            >
              <ChevronsLeft aria-hidden="true" />
            </button>
            <button
              aria-label={t("Previous position", "Posición anterior")}
              onClick={() => seek(trail.at - 1)}
              disabled={!trail.at}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <button aria-label={auto ? t("Pause", "Pausa") : t("Replay", "Reproducir")} onClick={replay}>
              {auto ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            </button>
            <button
              aria-label={t("Next position", "Posición siguiente")}
              onClick={() => seek(trail.at + 1)}
              disabled={ended}
            >
              <ChevronRight aria-hidden="true" />
            </button>
            <button
              aria-label={t("Final position", "Última posición")}
              onClick={() => seek(trail.moves.length)}
              disabled={ended}
            >
              <ChevronsRight aria-hidden="true" />
            </button>
            <button aria-label={t("Flip board", "Girar tablero")} onClick={() => setFlip(!flip)}>
              <ArrowLeftRight aria-hidden="true" />
            </button>
          </div>
          <div ref={moves} className="atl-notation">
            {trail.moves.map((san, i) => (
              <button
                key={nameOfMove(san, i)}
                aria-current={i === trail.at - 1 ? "step" : undefined}
                onClick={() => seek(i + 1)}
              >
                {i % 2 === 0 && <small>{i / 2 + 1}.</small>}
                {san}
              </button>
            ))}
          </div>
        </div>
        <section className="atl-notes">
          <div className="atl-position" aria-live="polite">
            <p className="atl-meta">
              <b>{selected.eco}</b>
              {
                [t("Basic", "Básica"), t("Intermediate", "Intermedia"), t("Advanced", "Avanzada")][
                  selected.difficulty - 1
                ]
              }{" "}
              · {trail.at}/{trail.moves.length}
            </p>
            <h1 tabIndex={-1}>{title(selected, lang)}</h1>
            {(!ended || branched || frame.transposed) && (
              <p className="atl-current">
                {frame.transposed ? t("Transposition", "Transposición") + " · " : ""}
                {name}
              </p>
            )}
            {moveInfo && <p>{moveInfo}</p>}
          </div>
          {branched && (
            <button onClick={() => moveTo(original)}>
              <RotateCcw aria-hidden="true" />
              {t("Return to original line", "Volver a la línea original")}
            </button>
          )}
          {frame.limited && (
            <small>
              {t(
                "Position limit reached. Step back to try a different move.",
                "Llegaste al límite de jugadas. Retrocede para probar otra continuación.",
              )}
            </small>
          )}
          {trainable && (
            <>
              {notes.risk && (
                <p className="atl-warning">
                  <TriangleAlert aria-hidden="true" />
                  {notes.risk}
                </p>
              )}
              <Training line={selected} color={side} book={book} />
              {branched && selected.id !== line.id && (
                <button onClick={() => book.show(selected.id)}>
                  {t("Open this variation", "Abrir esta variante")}
                </button>
              )}
              {!moveInfo && <p>{notes.purpose}</p>}
              {questions.length > 0 && (
                <button
                  className="atl-test"
                  ref={quizButton}
                  onClick={() => {
                    restoreScroll.current = window.scrollY;
                    setAuto(false);
                    setQuiz(Math.floor(Math.random() * 108));
                  }}
                >
                  <CircleHelp aria-hidden="true" />
                  {t("Test recognition and strategy", "Probar reconocimiento y estrategia")}
                </button>
              )}
              <StudyNotes line={selected} book={book} notes={notes} />
              <Suspense fallback={null}>
                <Dossier key={selected.id} line={selected} lang={lang} elo={p.elo} onExplore={book.show} />
              </Suspense>
              <a className="tf-trend-link" href={"#explore/" + selected.id}>
                {lang === "es" ? "Explorar transposiciones" : "Explore transpositions"}
              </a>
              <Record line={selected} book={book} color={side} />
            </>
          )}
          {!frame.limited && (
            <Variations
              fen={frame.fen}
              key={frame.fen}
              play={play}
              trail={trail}
              book={book}
              selected={selected}
            />
          )}
        </section>
      </div>
    </article>
  );
}
