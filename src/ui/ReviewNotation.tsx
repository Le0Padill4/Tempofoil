import type { ReviewGame } from "../application/simulation";
import { Chess, type Move } from "chess.js";
import { useRef, useEffect, useCallback } from "react";
import {
  GitBranch,
  Download,
  Bookmark,
  ChevronsLeft,
  ChevronsRight,
  ChevronLeft,
  ChevronRight,
  ArrowRightLeft,
} from "lucide-react";
import { ReviewGraph } from "./ReviewGraph";
import { scoreText } from "./ReviewDecision";
import { MoveClassificationBadge as Badge, classNameFor } from "./MoveClassificationBadge";
import { reviewLabel, gradeText, label, type Branch } from "./ReviewPanels";
import { reviewKind } from "../domain/classification";
import type { Analysis, Evaluation } from "../domain/analysis";
import type { Lang } from "../domain/courses";
import { notation as renderSan } from "../domain/notation";
import { tr } from "./Practice";

type Translate = (en: string, es: string) => string;
type Go = (index: number, line?: string[]) => void;
interface Sheet {
  game: ReviewGame;
  analysis?: Analysis;
  lang: Lang;
  notationLang: Lang;
  main: Move[];
  ply: number;
  branch: boolean;
  solution?: Move;
  section: "overview" | "review" | "analysis";
}
function display(sheet: Sheet) {
  const { main, solution, ply, analysis, notationLang } = sheet;
  // A hypothetical continuation must end at the substitution, without PGN replies.
  const sheetMoves = solution ? [...main.slice(0, ply), solution] : main;
  return {
    sheetMoves,
    previewing: !!solution,
    san: (s: string) => renderSan(s, notationLang),
    kindAt: (i: number) => (solution && i === ply ? ("best" as const) : reviewKind(analysis?.moves[i])),
  };
}
function download(name: string, data: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function annotated(game: ReviewGame, analysis: Analysis, lang: Lang, t: Translate) {
  const board = new Chess(game.fen);
  board.header(
    "White",
    game.white.replace(/["\\\r\n]/g, ""),
    "Black",
    game.black.replace(/["\\\r\n]/g, ""),
    "Result",
    game.result,
    "Event",
    "Tempofoil",
  );
  analysis.moves.forEach((m, i) => {
    board.move(m.san);
    const after = analysis.positions[i + 1];
    const scoreTag =
      after.mate === 0
        ? ""
        : ` [%eval ${after.mate === undefined ? (after.cp / 100).toFixed(2) : `#${after.mate}`}]`;
    board.setComment(
      `${reviewLabel(m, lang, t)} • ${t("Engine", "Motor")} ${m.best} • ${t("Depth", "Profundidad")} ${m.depth}${scoreTag}`,
    );
  });
  return board.pgn({ maxWidth: 80 });
}

export function ReviewNavigator({
  sheet,
  line,
  cursor,
  marker,
  onBookmark,
  flip,
  go,
  originalScore,
  visibleScore,
  fen,
}: {
  sheet: Sheet;
  line: string[];
  cursor: number;
  marker: boolean;
  onBookmark: (ply: number) => void;
  flip: () => void;
  go: Go;
  originalScore?: Evaluation;
  visibleScore?: Evaluation;
  fen: string;
}) {
  const { analysis, game, main, ply, section, lang, notationLang, branch, solution } = sheet;
  const { sheetMoves, san, previewing, kindAt } = display(sheet);
  const t = tr(lang);
  const rail = useRef<HTMLElement>(null);
  const center = useCallback(() => {
    const list = rail.current;
    const current = list?.querySelectorAll<HTMLElement>("button")[ply];
    if (list && current) list.scrollLeft = current.offsetLeft - (list.clientWidth - current.clientWidth) / 2;
  }, [ply]);
  useEffect(center, [center]);
  const terminalNames = {
    mate: t("Checkmate", "Jaque mate"),
    repetition: t("Threefold repetition", "Triple repetición"),
    fifty: t("50-move rule", "Regla de 50 jugadas"),
    stalemate: t("Stalemate", "Ahogado"),
    insufficient: t("Insufficient material", "Material insuficiente"),
  };
  return (
    <details onToggle={center} className="rv-navigation" open={!analysis || section !== "review" || branch}>
      <summary>{t("Board controls and graph", "Controles y gráfica")}</summary>
      <div className="rv-nav">
        <button
          type="button"
          disabled={!cursor && !branch}
          aria-label={t("First position", "Primera posición")}
          onClick={() => go(0)}
        >
          <ChevronsLeft />
        </button>
        <button
          type="button"
          disabled={!cursor && !branch}
          aria-label={t("Previous move", "Jugada anterior")}
          onClick={() => (branch ? go(ply, line.slice(0, -1)) : go(cursor - 1))}
        >
          <ChevronLeft />
        </button>
        <button type="button" aria-label={t("Flip board", "Girar tablero")} onClick={flip}>
          <ArrowRightLeft />
        </button>
        <button
          type="button"
          disabled={ply === main.length && !branch}
          aria-label={t("Next move", "Jugada siguiente")}
          onClick={() => go(ply + 1)}
        >
          <ChevronRight />
        </button>
        <button
          type="button"
          disabled={ply === main.length && !branch}
          aria-label={t("Last position", "Última posición")}
          onClick={() => go(main.length)}
        >
          <ChevronsRight />
        </button>
        <button
          type="button"
          disabled={branch || previewing}
          aria-pressed={marker}
          aria-label={t("Bookmark position", "Marcar posición")}
          onClick={() => onBookmark(cursor)}
        >
          <Bookmark fill={marker ? "currentColor" : "none"} />
        </button>
      </div>
      <section
        className="rv-strip"
        onScroll={(e) => {
          const el = e.currentTarget;
          el.toggleAttribute("data-left", el.scrollLeft > 3);
          el.toggleAttribute("data-right", el.scrollLeft + el.clientWidth < el.scrollWidth - 3);
        }}
        ref={rail}
        onFocus={(e) => {
          if (e.target.matches("button:focus-visible")) {
            const el = e.target;
            e.currentTarget.scrollLeft = el.offsetLeft - (e.currentTarget.clientWidth - el.clientWidth) / 2;
          }
        }}
        aria-label={previewing ? t("Solution preview", "Vista de la solución") : t("Game line", "Partida")}
      >
        {sheetMoves.map((m, index) => (
          <button
            key={label(m.before, san(m.san))}
            aria-current={!branch && index === ply ? "step" : undefined}
            onClick={() => go(index)}
          >
            {label(m.before, san(m.san))}
            {kindAt(index) && <Badge decorative kind={kindAt(index) ?? "uncertain"} lang={lang} size={18} />}
          </button>
        ))}
        <button
          aria-current={!branch && ply === main.length ? "step" : undefined}
          onClick={() => go(previewing ? ply : main.length)}
        >
          {previewing ? t("Return to game", "Volver a la partida") : game.result}
        </button>
      </section>
      {analysis && !branch && (
        <ReviewGraph
          report={analysis}
          lang={lang}
          notationLang={notationLang}
          ply={cursor}
          onChange={go}
          played={originalScore}
          alternative={solution && visibleScore ? { score: visibleScore, san: solution.san } : undefined}
        />
      )}
      <div className="rv-pair muted">
        <span>
          {branch
            ? t("Variation", "Variante")
            : previewing
              ? t("Solution", "Solución")
              : t("Position", "Posición") + " " + cursor + "/" + main.length}
        </span>
        <span aria-live="polite">
          {!analysis && !branch && visibleScore && t("Partial · ", "Parcial · ")}
          {visibleScore?.terminal
            ? terminalNames[visibleScore.terminal]
            : visibleScore
              ? `${t("White", "Blancas")} ${scoreText(visibleScore)} · D${visibleScore.depth} · ${fen.split(" ")[1] === "w" ? t("White to move", "Juegan blancas") : t("Black to move", "Juegan negras")}`
              : fen.split(" ")[1] === "w"
                ? t("White to move", "Juegan blancas")
                : t("Black to move", "Juegan negras")}
        </span>
      </div>
    </details>
  );
}

export function ReviewSheet({
  sheet,
  bookmarks,
  variations,
  jump,
}: {
  sheet: Sheet;
  bookmarks: number[];
  variations: Branch[];
  jump: Go;
}) {
  const { analysis, game, main, ply, section, lang, notationLang, branch } = sheet;
  const { sheetMoves, san, previewing, kindAt } = display(sheet);
  const t = tr(lang);
  const notation = useRef<HTMLDivElement>(null);
  const center = useCallback(() => {
    const sheet = notation.current;
    const active = sheet?.querySelectorAll<HTMLElement>("button")[ply];
    if (sheet && active) sheet.scrollTop = active.offsetTop - (sheet.clientHeight - active.clientHeight) / 2;
  }, [ply]);
  useEffect(center, [center]);
  return (
    <details onToggle={center} className="rv-sheet" open={section === "analysis"}>
      <summary>{t("Notation and downloads", "Notación y descargas")}</summary>
      <div className="panel stack">
        <strong>
          {previewing
            ? t("Solution preview", "Vista de la solución")
            : t("Game notation", "Notación de la partida")}
        </strong>
        <small className="muted">
          {t(
            "Select a move to see the preceding position. Use ← and → to navigate. Play on the board to explore branches.",
            "Elige una jugada para ver la posición previa. Usa ← y → para navegar. Juega en el tablero para explorar variantes.",
          )}
        </small>
        <div className="rv-notation" ref={notation}>
          {sheetMoves.map((m, index) => {
            const grade = analysis?.moves[index]?.grade;
            const kind = kindAt(index);
            const warning = kind !== "best" && (grade === "slip" || grade === "mistake" || grade === "major");
            return (
              <button
                key={label(m.before, san(m.san))}
                type="button"
                aria-pressed={!branch && ply === index}
                onClick={() => {
                  jump(index);
                }}
              >
                {label(m.before, san(m.san))}{" "}
                {grade && (
                  <small className={warning ? "rv-error" : ""}>
                    {kind ? (
                      <>
                        <Badge decorative kind={kind} size={20} lang={lang} />
                        {classNameFor(kind, lang)}
                      </>
                    ) : (
                      gradeText(grade, t)
                    )}
                  </small>
                )}
              </button>
            );
          })}
        </div>
        {bookmarks.length > 0 && (
          <div className="row">
            <Bookmark size={16} aria-label={t("Saved", "Guardadas")} />
            {bookmarks.map((n) => (
              <button key={n} type="button" onClick={() => jump(n)}>
                {main[n] ? label(main[n].before, san(main[n].san)) : game.result}
              </button>
            ))}
          </div>
        )}
        {variations.length > 0 && (
          <div className="stack rv-branches">
            <strong>{t("Session branches", "Variantes de esta sesión")}</strong>
            {variations.map((v) => (
              <div key={v.ply + v.moves.join(" ")} className="row">
                <button type="button" onClick={() => jump(v.ply)}>
                  <GitBranch />
                  {main[v.ply] ? label(main[v.ply].before, "") : game.result}
                </button>
                {v.moves.map((san, i) => (
                  <button
                    type="button"
                    key={v.moves.slice(0, i + 1).join(" ")}
                    onClick={() => {
                      jump(v.ply, v.moves.slice(0, i + 1));
                    }}
                  >
                    {renderSan(san, notationLang)}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
        <div className="row">
          <button type="button" onClick={() => download("original.pgn", game.pgn, "application/x-chess-pgn")}>
            <Download />
            {t("Original PGN", "PGN original")}
          </button>
          {analysis && (
            <>
              <button
                type="button"
                onClick={() =>
                  download("tempofoil.pgn", annotated(game, analysis, lang, t), "application/x-chess-pgn")
                }
              >
                <Download />
                {t("Annotated PGN", "PGN anotado")}
              </button>
              <button
                type="button"
                onClick={() =>
                  download(
                    "tempofoil.json",
                    JSON.stringify({ gameId: game.id, analysis, variations }, null, 2),
                    "application/json",
                  )
                }
              >
                <Download />
                JSON
              </button>
            </>
          )}
        </div>
      </div>
    </details>
  );
}
