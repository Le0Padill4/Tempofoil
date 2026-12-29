import BranchMap from "./BranchMap";
import { repertoireTopics, subjectFor } from "../domain/subjects/links";
import Collections from "./Collections";
import {
  ArrowUpRight,
  Check,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Download,
  GitBranch,
  Plus,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { bookEstimate } from "../application/lessonPath";
import { positionKey } from "../domain/eco";
import {
  annotate,
  type BranchGraph,
  exportBranches,
  extend,
  importBranches,
  indexBranch,
  maxArrows,
  maxBranches,
  maxNote,
  maxPgnBytes,
  maxPlies,
  mergeBranches,
  type PersonalLine,
  replay,
  saveBranch,
} from "../domain/repertoire";
import { Board } from "./Board";
import { RatedBoard } from "./PositionMeter";
import { through } from "../infrastructure/eco";
import "./repertoire.css";

type Props = {
  lang: "en" | "es";
  lines: PersonalLine[];
  onChange: (lines: PersonalLine[]) => void;
  onTrain: (line: PersonalLine, ply?: number) => void;
  onSpar: (fen: string, side: Side) => void;
};
type Side = PersonalLine["color"];
type History = { before: PersonalLine[]; after: PersonalLine[]; id?: string };

function blank(color: Side): PersonalLine {
  return { id: crypto.randomUUID(), color, name: "", moves: [], marks: [], version: 1 };
}
function number(ply: number) {
  return `${Math.floor(ply / 2) + 1}${ply % 2 === 0 ? "." : "…"}`;
}
function download(lines: PersonalLine[]) {
  const url = URL.createObjectURL(
    new Blob([exportBranches(lines)], { type: "application/x-chess-pgn;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "tempofoil.pgn";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

// Large books are indexed incrementally. Do not block interaction on the first render.
function useBranches(lines: PersonalLine[], side: Side) {
  const [index, setIndex] = useState<{ lines: PersonalLine[]; side: Side; graph: BranchGraph }>();
  useEffect(() => {
    let i = 0;
    let timer = 0;
    const graph: BranchGraph = new Map();
    function fill() {
      const deadline = performance.now() + 10;
      do {
        const line = lines[i++];
        if (line?.color === side) indexBranch(graph, line);
      } while (i < lines.length && performance.now() < deadline);
      if (i === lines.length || !lines.length) setIndex({ lines, side, graph });
      else timer = window.setTimeout(fill, 8);
    }
    timer = window.setTimeout(fill, 0);
    return () => clearTimeout(timer);
  }, [lines, side]);
  return index?.lines === lines && index.side === side ? index.graph : undefined;
}

export default function Repertoire({ lang, lines, onChange, onTrain, onSpar }: Props) {
  const t = (en: string, es: string) => (lang === "en" ? en : es);
  const [draft, setDraft] = useState(() => lines[0] ?? blank("w"));
  const [ply, setPly] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [notice, setNotice] = useState("");
  const [pgn, setPgn] = useState("");
  const [pgnStatus, setPgnStatus] = useState("");
  const [history, setHistory] = useState<History>();
  const [showAll, setShowAll] = useState(false);
  const side = draft.color;
  const book = useMemo(() => lines.filter((l) => l.color === side), [side, lines]);
  const saved = book.find((l) => l.id === draft.id);
  const dirty = saved
    ? JSON.stringify(saved) !== JSON.stringify(draft)
    : !!(draft.moves.length || draft.marks.length || draft.name);
  const topics = useMemo(
    () => (saved && !dirty ? [...repertoireTopics(saved).keys()].map(subjectFor) : []),
    [saved, dirty],
  );
  const mark = draft.marks.find((m) => m.ply === ply) ?? { ply, note: "", arrows: [] };
  const positions = useMemo(() => replay(draft.moves), [draft.moves]);
  const { fen, last } = positions[ply];
  const estimate = useMemo(() => bookEstimate(fen, through(fen)[0]), [fen]);
  const graph = useBranches(lines, side);
  const routes = (graph?.get(positionKey(fen)) ?? [])
    .filter((r) => r.line.id !== draft.id || r.ply !== ply)
    .sort(
      (a, b) => Number(!!b.line.preferred?.includes(b.ply)) - Number(!!a.line.preferred?.includes(a.ply)),
    );
  const path = draft.moves.slice(0, ply).join(" ");
  const autoName = draft.moves.slice(0, 8).join(" ");
  const maxed = !saved && lines.length >= maxBranches;
  const canUndo = useMemo(
    () => history && (history.after === lines || JSON.stringify(history.after) === JSON.stringify(lines)),
    [history, lines],
  );
  const discardPrompt = t("Discard unsaved changes?", "¿Descartar los cambios sin guardar?");
  const discard = () => !dirty || window.confirm(discardPrompt);

  useEffect(() => {
    if (!dirty) return;
    const editorUrl = location.href;
    let approved: string | undefined;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    // Same-document links do not trigger beforeunload. Ask before adding a history entry.
    function follow(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href^='#']") : null;
      if (!link || link.target || link.hasAttribute("download") || link.href === location.href) return;
      if (window.confirm(discardPrompt)) approved = link.href;
      else e.preventDefault();
    }
    // Back/Forward and direct URL changes bypass links. Run before the app's hash router.
    function guard(e: Event) {
      if (location.href === approved || location.hash.split("/")[0] === "#repertoire") return;
      if (window.confirm(discardPrompt)) {
        approved = location.href;
        return;
      }
      e.stopImmediatePropagation();
      window.history.replaceState(window.history.state, "", editorUrl);
    }
    window.addEventListener("beforeunload", warn);
    window.addEventListener("click", follow);
    window.addEventListener("popstate", guard, true);
    window.addEventListener("hashchange", guard, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("click", follow);
      window.removeEventListener("popstate", guard, true);
      window.removeEventListener("hashchange", guard, true);
    };
  }, [dirty, discardPrompt]);

  function go(index: number) {
    setPly(index);
    setDrawing(false);
    setNotice("");
    setShowAll(false);
  }
  function open(line: PersonalLine, index = 0) {
    setDraft(line);
    go(index);
  }
  function select(line: PersonalLine, index = 0) {
    if (discard()) open(line, index);
  }
  function apply(next: PersonalLine[], selected: PersonalLine, index: number, message: string) {
    setHistory({ before: lines, after: next, id: saved?.id });
    onChange(next);
    open(selected, index);
    setNotice(message);
  }
  function save() {
    try {
      const next = saveBranch(lines, {
        ...draft,
        collection: draft.collection?.trim() || undefined,
        name: draft.name.trim() || autoName,
      });
      apply(next, next[0], ply, t("Branch saved.", "Variante guardada."));
    } catch {
      setNotice(
        t(
          "Save failed. Reopen the latest version before editing.",
          "No se guardó. Abre la última versión antes de editar.",
        ),
      );
    }
  }
  function undo() {
    if (!history || !canUndo || !discard()) return;
    const restored = history.before;
    onChange(restored);
    setHistory(undefined);
    open(restored.find((l) => l.id === history.id) ?? restored.find((l) => l.color === side) ?? blank(side));
    setNotice(t("Last change undone.", "Último cambio deshecho."));
  }
  function remove() {
    if (saved && saved.version !== draft.version) {
      setNotice(
        t(
          "This branch changed. Reopen it before removing it.",
          "La variante cambió. Vuelve a abrirla antes de eliminarla.",
        ),
      );
      return;
    }
    if (
      !saved ||
      !window.confirm(
        t(
          "Delete this branch and any unsaved edits? Other branches will stay intact.",
          "¿Eliminar esta variante y sus cambios sin guardar? Las demás se conservarán.",
        ),
      )
    )
      return;
    const next = lines.filter((l) => l.id !== saved.id);
    apply(
      next,
      next.find((l) => l.color === side) ?? blank(side),
      0,
      t("Branch removed.", "Variante eliminada."),
    );
  }
  function move(san: string) {
    if (ply >= maxPlies) {
      setNotice(t("This branch has reached 160 half-moves.", "Esta variante ya tiene 160 medias jugadas."));
      return;
    }
    const fork = ply < draft.moves.length && draft.moves[ply] !== san;
    if (
      fork &&
      dirty &&
      !window.confirm(
        t(
          "The current draft has unsaved moves. Start another branch from here anyway?",
          "El borrador tiene jugadas sin guardar. ¿Crear otra variante desde aquí?",
        ),
      )
    )
      return;
    const next = extend({ ...draft, name: draft.name.trim() || autoName || san }, ply, san);
    setDraft({ ...next, name: fork ? "" : draft.name });
    go(ply + 1);
    if (fork)
      setNotice(
        t("New branch. The saved line is unchanged.", "Nueva variante. La línea guardada se conserva."),
      );
  }
  function arrow(uci: string) {
    const exists = mark.arrows.includes(uci);
    if (!exists && mark.arrows.length >= maxArrows) {
      setNotice(t("Remove an arrow before adding another.", "Quita una flecha antes de agregar otra."));
      return;
    }
    setDraft(
      annotate(draft, {
        ...mark,
        arrows: exists ? mark.arrows.filter((a) => a !== uci) : [...mark.arrows, uci],
      }),
    );
    setNotice("");
  }
  function load() {
    try {
      const incoming = importBranches(pgn, side, t("Imported branch", "Variante importada"));
      const next = mergeBranches(lines, incoming);
      const n = next.length - lines.length;
      if (!n) {
        setPgnStatus(t("All branches are already saved.", "Todas las variantes ya están guardadas."));
        return;
      }
      if (!discard()) return;
      apply(
        next,
        next[0],
        0,
        t(
          `Saved ${n} of ${incoming.length} branches. Duplicates skipped.`,
          `Se guardaron ${n} de ${incoming.length} variantes. Se omitieron los duplicados.`,
        ),
      );
      setPgnStatus(t(`Added ${n} branches.`, `Se añadieron ${n} variantes.`));
      setPgn("");
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      setPgnStatus(
        code === "setup"
          ? t(
              "Use standard chess from the initial position.",
              "Usa ajedrez estándar desde la posición inicial.",
            )
          : code === "limit"
            ? t(
                "Study too large. Split the PGN and check the limits.",
                "Estudio demasiado grande. Divide el PGN y revisa los límites.",
              )
            : t(
                "Invalid PGN. Check legal SAN, arrows and parentheses. No changes made.",
                "PGN inválido. Revisa la notación SAN, las flechas y los paréntesis. No hubo cambios.",
              ),
      );
    }
  }
  return (
    <div className="repertoire stack">
      <div className="rep-heading row">
        <h1>{t("My repertoire", "Mi repertorio")}</h1>
        <div className="row">
          {(["w", "b"] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={side === c}
              onClick={() => {
                if (c !== side) select(lines.find((l) => l.color === c) ?? blank(c));
              }}
            >
              {c === "w" ? t("White", "Blancas") : t("Black", "Negras")}
            </button>
          ))}
        </div>
      </div>
      <div className="split">
        <section className="stack rep-board" aria-label={t("Branch editor", "Editor de variante")}>
          <RatedBoard fen={fen} color={side} lang={lang} estimate={estimate}>
            <Board
              fen={fen}
              color={side}
              lang={lang}
              last={last}
              arrows={mark.arrows}
              onArrow={drawing ? arrow : undefined}
              onMove={drawing ? undefined : move}
            />
          </RatedBoard>
          <div className="rep-navigation">
            <button
              type="button"
              aria-label={t("Start", "Inicio")}
              onClick={() => go(0)}
              disabled={ply === 0}
            >
              <ChevronFirst aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={t("Previous move", "Jugada anterior")}
              onClick={() => go(ply - 1)}
              disabled={ply === 0}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <strong aria-live="polite">
              {ply ? `${number(ply - 1)} ${draft.moves[ply - 1]}` : t("Start", "Inicio")}
            </strong>
            <button
              type="button"
              aria-label={t("Next move", "Jugada siguiente")}
              onClick={() => go(ply + 1)}
              disabled={ply === draft.moves.length}
            >
              <ChevronRight aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={t("End", "Final")}
              onClick={() => go(draft.moves.length)}
              disabled={ply === draft.moves.length}
            >
              <ChevronLast aria-hidden="true" />
            </button>
          </div>
          <div className="row rep-tools">
            <button type="button" aria-pressed={drawing} onClick={() => setDrawing(!drawing)}>
              <ArrowUpRight size={18} aria-hidden="true" />
              {drawing ? t("Finish arrows", "Terminar flechas") : t("Draw arrows", "Dibujar flechas")}
            </button>
            {mark.arrows.map((a) => (
              <button
                type="button"
                key={a}
                aria-label={t(`Remove arrow ${a}`, `Quitar flecha ${a}`)}
                onClick={() => arrow(a)}
              >
                {a}
                <X size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="row rep-practice">
            <button disabled={dirty} onClick={() => onSpar(fen, side)}>
              {t("Play from here", "Jugar desde aquí")}
            </button>
            {saved &&
              !dirty &&
              ply > 0 &&
              ply + (ply % 2 === (side === "w" ? 0 : 1) ? 0 : 1) < saved.moves.length && (
                <button onClick={() => onTrain(saved, ply)}>
                  {t("Recall from here", "Recordar desde aquí")}
                </button>
              )}
          </div>
          {graph && book.length > 0 && <BranchMap graph={graph} fen={fen} lang={lang} select={select} />}
          {drawing && (
            <p className="muted">
              {t(
                "Choose a start and end square. Repeat to erase.",
                "Elige la casilla inicial y la final. Repite para borrar.",
              )}
            </p>
          )}
        </section>
        <div className="stack rep-controls">
          <section className="panel stack rep-edit">
            <div className="rep-select">
              <label>
                {t("Saved branches", "Variantes guardadas")} · {book.length}
                <select
                  value={saved?.id ?? ""}
                  onChange={(e) => select(book.find((l) => l.id === e.target.value) ?? blank(side))}
                >
                  <option value="">{t("New branch", "Nueva variante")}</option>
                  {book.map((l, i) => (
                    <option value={l.id} key={l.id}>
                      {i + 1}. {l.collection && l.collection + " · "}
                      {l.name} · {l.moves.slice(-3).join(" ")}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" onClick={() => select(blank(side))}>
                <Plus size={18} aria-hidden="true" />
                {t("New", "Nueva")}
              </button>
            </div>
            <label>
              {t("Branch name", "Nombre de la variante")}
              <input
                type="text"
                maxLength={120}
                value={draft.name}
                placeholder={autoName || t("e.g. Italian, quiet line", "Ej. Italiana, línea tranquila")}
                onChange={(e) => {
                  setNotice("");
                  setDraft({ ...draft, name: e.target.value });
                }}
              />
            </label>
            {draft.moves.length > 0 ? (
              <fieldset className="rep-path" aria-label={t("Move sequence", "Secuencia de jugadas")}>
                {draft.moves.map((s, i) => (
                  <button
                    key={`${number(i)}-${s}`}
                    type="button"
                    aria-current={ply === i + 1 ? "step" : undefined}
                    onClick={() => go(i + 1)}
                  >
                    <span>{number(i)}</span>
                    {s}
                  </button>
                ))}
              </fieldset>
            ) : (
              <p className="muted">
                {t(
                  "Play both sides on the board. Go back and choose a different move to start a branch.",
                  "Juega ambos bandos en el tablero. Retrocede y elige otra jugada para crear una variante.",
                )}
              </p>
            )}
            {ply > 0 && ply < draft.moves.length && (
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      t(
                        "Trim everything after this position in the draft?",
                        "¿Recortar el borrador después de esta posición?",
                      ),
                    )
                  )
                    setDraft({
                      ...draft,
                      moves: draft.moves.slice(0, ply),
                      marks: draft.marks.filter((m) => m.ply <= ply),
                    });
                }}
              >
                {t("End branch here", "Terminar la variante aquí")}
              </button>
            )}
            <label>
              {t("Note for this position", "Nota para esta posición")}
              <textarea
                rows={2}
                maxLength={maxNote}
                value={mark.note}
                onChange={(e) => {
                  setNotice("");
                  setDraft(annotate(draft, { ...mark, note: e.target.value }));
                }}
              />
            </label>
            <Collections
              draft={draft}
              update={setDraft}
              book={book}
              lang={lang}
              ply={ply}
              dirty={dirty}
              select={select}
              download={download}
              transfer={(incoming) => {
                try {
                  const next = mergeBranches(lines, incoming);
                  if (next.length === lines.length)
                    return setNotice(
                      t("All branches are already saved.", "Todas las variantes ya están guardadas."),
                    );
                  apply(next, next[0], 0, t("Repertoire copied.", "Repertorio copiado."));
                } catch {
                  setNotice(
                    t("Not enough room. No changes made.", "No hay espacio. No se aplicaron cambios."),
                  );
                }
              }}
            />
            <div className="row rep-actions">
              <button
                className="primary"
                type="button"
                disabled={!dirty || !draft.moves.length || maxed}
                onClick={save}
              >
                <Check size={18} aria-hidden="true" />
                {t("Save branch", "Guardar variante")}
              </button>
              {saved && !dirty && draft.moves.length > (side === "b" ? 1 : 0) && (
                <button type="button" onClick={() => onTrain(saved)}>
                  {t("Practice", "Practicar")}
                </button>
              )}
              {saved && (
                <button
                  type="button"
                  className="danger"
                  aria-label={t("Delete branch", "Eliminar variante")}
                  onClick={remove}
                >
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              )}
              {canUndo && (
                <button type="button" onClick={undo}>
                  <Undo2 size={18} aria-hidden="true" />
                  {t("Undo", "Deshacer")}
                </button>
              )}
            </div>
            <small className="muted">
              {saved ? `v${saved.version} · ` : ""}
              {dirty ? t("Unsaved changes", "Cambios sin guardar") : t("Ready", "Listo")} · {lines.length}/
              {maxBranches} {t("branches", "variantes")}
            </small>
            {topics.length > 0 && (
              <details className="rep-related">
                <summary>{t("Lessons for this branch", "Lecciones de esta variante")}</summary>
                {topics.map(
                  (s) =>
                    s && (
                      <a className="jump14" key={s.id} href={"#academy/" + s.id}>
                        {s.title[lang]}
                        <ChevronRight />
                      </a>
                    ),
                )}
              </details>
            )}
            {maxed && (
              <p role="alert">
                {t(
                  "Remove a saved branch before creating another.",
                  "Elimina una variante antes de crear otra.",
                )}
              </p>
            )}
            <div role="status" aria-live="polite" className="rep-notice">
              {notice}
            </div>
          </section>
          {routes.length > 0 && (
            <section className="panel stack">
              <h2 className="row">
                <GitBranch size={20} aria-hidden="true" />
                {t("Same position", "Misma posición")}
              </h2>
              <div className="rep-connections">
                {routes.slice(0, showAll ? routes.length : 4).map((r) => {
                  const transposed = r.line.moves.slice(0, r.ply).join(" ") !== path;
                  return (
                    <button
                      type="button"
                      key={`${r.line.id}-${r.ply}`}
                      onClick={() => select(r.line, Math.min(r.ply + 1, r.line.moves.length))}
                    >
                      <strong>{r.line.moves[r.ply] ?? t("End", "Final")}</strong>
                      <span>
                        {r.line.name}
                        {transposed && <small>{t("Transposition", "Transposición")}</small>}
                      </span>
                    </button>
                  );
                })}
              </div>
              {routes.length > 4 && (
                <button type="button" onClick={() => setShowAll(!showAll)}>
                  {showAll
                    ? t("Show less", "Ver menos")
                    : t(`Show all ${routes.length}`, `Ver las ${routes.length}`)}
                </button>
              )}
            </section>
          )}
          <details className="panel rep-pgn">
            <summary>{t("Import or export PGN", "Importar o exportar PGN")}</summary>
            <div className="stack">
              <p className="muted">
                {t(
                  "Standard start, SAN, nested variations. Up to 256 KiB, 200 branches, 160 half-moves each and 4,000 total per import.",
                  "Inicio estándar, SAN y variantes anidadas. Hasta 256 KiB, 200 variantes, 160 medias jugadas por variante y 4000 en total por importación.",
                )}
              </p>
              <label>
                {t("PGN file", "Archivo PGN")}
                <input
                  type="file"
                  accept=".pgn,.txt"
                  onChange={async (e) => {
                    const file = e.currentTarget.files?.[0];
                    if (!file) return;
                    e.currentTarget.value = "";
                    if (file.size > maxPgnBytes) {
                      setPgnStatus(
                        t("Choose a file smaller than 256 KiB.", "Elige un archivo de hasta 256 KiB."),
                      );
                      return;
                    }
                    try {
                      setPgn(await file.text());
                      setPgnStatus("");
                    } catch {
                      setPgnStatus(
                        t(
                          "Could not read the file. Paste PGN below.",
                          "No se pudo leer el archivo. Pega el PGN abajo.",
                        ),
                      );
                    }
                  }}
                />
              </label>
              <label>
                {t("PGN text", "Texto PGN")}
                <textarea
                  rows={4}
                  value={pgn}
                  onChange={(e) => {
                    setPgn(e.target.value);
                    setPgnStatus("");
                  }}
                  placeholder="1. e4 e5 (1... c5) 2. Nf3 *"
                />
              </label>
              <div role="status" className="rep-notice">
                {pgnStatus}
              </div>
              <div className="row rep-actions">
                <button type="button" disabled={!pgn.trim()} onClick={load}>
                  {t("Import branches", "Importar variantes")}
                </button>
                <button type="button" disabled={!book.length} onClick={() => download(book)}>
                  <Download size={18} aria-hidden="true" />
                  {t("Export this side", "Exportar este bando")}
                </button>
              </div>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
