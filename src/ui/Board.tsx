import type { ReviewKind as Classification } from "../domain/classification";
import { MoveClassificationBadge, classNameFor } from "./MoveClassificationBadge";
import { SQUARES, type Move, type PieceSymbol, type Square } from "chess.js";
import { memo, useCallback, useContext, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Lang, Color } from "../domain/courses";
import { boardPosition, readMove } from "../domain/board";
import { useBoardMotion } from "./boardMotion";
import "./board.css";

import { PieceTheme, pieceSets } from "./pieceSet";
import { knock } from "./pieceSound";
export function Piece({ type, color, set }: { type: PieceSymbol; color: Color; set?: string }) {
  const theme = useContext(PieceTheme);
  return (
    <svg className={"piece " + color} viewBox="0 0 48 48" aria-hidden="true">
      {(pieceSets[set ?? theme] ?? pieceSets.tempo)[type]}
    </svg>
  );
}
const names = {
  en: { p: "pawn", n: "knight", b: "bishop", k: "king", q: "queen", r: "rook" },
  es: { p: "peón", n: "caballo", b: "alfil", k: "rey", q: "dama", r: "torre" },
};
function pieceName(lang: Lang, type: PieceSymbol, color: Color) {
  const name = names[lang][type];
  if (lang === "en") return (color === "w" ? "white " : "black ") + name;
  const feminine = type === "q" || type === "r";
  return name + (color === "w" ? " blanc" : " negr") + (feminine ? "a" : "o");
}

const reversed = [...SQUARES].reverse();
function squares(color: Color) {
  return color === "w" ? SQUARES : reversed;
}
function squareTone(i: number) {
  return ((i % 8) + Math.floor(i / 8)) % 2 ? "deep" : "pale";
}

export const Diagram = memo(function Diagram({
  fen,
  color = "w",
  label,
  last,
}: {
  last?: string;
  fen: string;
  color?: Color;
  label?: string;
}) {
  const { pieces } = boardPosition(fen);
  return (
    <span className="diagram" role="img" aria-label={label} aria-hidden={!label}>
      {squares(color).map((sq, i) => {
        const p = pieces[color === "w" ? i : 63 - i];
        return (
          <span key={sq} className={squareTone(i)} data-trace={last?.includes(sq) || undefined}>
            {p && <Piece type={p.type} color={p.color} />}
          </span>
        );
      })}
    </span>
  );
});

type Props = {
  fen: string;
  color: Color;
  onMove?: (san: string) => void;
  last?: string;
  arrows?: string[];
  relations?: { from: string; to: string; kind: string; label: string }[];
  demonstration?: boolean;
  marks?: string[];
  lang: Lang;
  onAnnotation?: (uci: string) => void;
  onArrow?: (uci: string) => void;
  classification?: Classification;
  feedback?: { move: string; kind: "correct" | "retry" };
};

function Promotion({
  options,
  lang,
  choose,
}: {
  options: Move[];
  lang: Lang;
  choose: (move?: Move) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const title = useId();
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="promotion"
      aria-labelledby={title}
      onCancel={(e) => {
        e.preventDefault();
        choose();
      }}
    >
      <strong id={title}>
        {lang === "en" ? "Promote on " : "Coronar en "}
        {options[0].to}
      </strong>
      <div>
        {(["q", "r", "b", "n"] as const).map((type) => {
          const move = options.find((m) => m.promotion === type);
          return (
            move && (
              <button
                key={type}
                type="button"
                aria-label={names[lang][type] + " · " + move.san}
                onClick={() => choose(move)}
              >
                <Piece type={type} color={move.color} />
                <span>{type.toUpperCase()}</span>
              </button>
            )
          );
        })}
      </div>
      <button type="button" onClick={() => choose()}>
        {lang === "en" ? "Cancel" : "Cancelar"}
      </button>
    </dialog>
  );
}

function Arrows({ arrows, color }: { arrows: string[]; color: Color }) {
  const id = useId();
  function point(square: string) {
    const x = square.charCodeAt(0) - 96.5,
      y = 8.5 - Number(square[1]);
    return color === "w" ? [x, y] : [8 - x, 8 - y];
  }
  return (
    <svg className="arrows" aria-hidden="true" viewBox="0 0 8 8">
      <defs>
        <marker
          id={id}
          markerUnits="userSpaceOnUse"
          markerWidth=".55"
          markerHeight=".55"
          viewBox="0 0 10 10"
          refX="6.6"
          refY="5"
          orient="auto"
        >
          <path
            d="M1 1L9 5 1 9Z"
            fill="currentColor"
            stroke="var(--arrow-edge)"
            strokeWidth=".7"
            strokeLinejoin="round"
          />
        </marker>
      </defs>
      {[...new Set(arrows.map((a) => a.slice(0, 4)))].map((a) => {
        const [x, y] = point(a),
          [u, v] = point(a.slice(2));
        if (x === u && y === v) return null;
        const distance = Math.hypot(u - x, v - y);
        // A one-square instruction needs room for a visible shaft between
        // the original piece and the arrow head on a phone-sized board.
        const scale = (distance === 1 ? 0.13 : 0.29) / distance;
        const dx = (u - x) * scale,
          dy = (v - y) * scale;
        const line = { x1: x + dx, y1: y + dy, x2: u - dx, y2: v - dy, strokeLinecap: "round" as const };
        return (
          <g key={a} style={{ transformOrigin: `${x * 12.5}% ${y * 12.5}%` }}>
            <line {...line} stroke="var(--arrow-edge)" strokeWidth=".195" />
            <line {...line} stroke="currentColor" strokeWidth=".13" markerEnd={"url(#" + id + ")"} />
          </g>
        );
      })}
    </svg>
  );
}

function nextIndex(i: number, key: string) {
  const row = i - (i % 8);
  switch (key) {
    case "ArrowUp":
      return i >= 8 ? i - 8 : i;
    case "ArrowDown":
      return i < 56 ? i + 8 : i;
    case "ArrowLeft":
      return i > row ? i - 1 : i;
    case "ArrowRight":
      return i < row + 7 ? i + 1 : i;
    case "Home":
      return row;
    case "End":
      return row + 7;
  }
}

export function Board({
  fen,
  color,
  onMove,
  last,
  arrows = [],
  relations,
  demonstration,
  marks,
  lang,
  onArrow,
  onAnnotation,
  feedback,
  classification,
}: Props) {
  const board = useMemo(() => boardPosition(fen), [fen]);
  const right = useRef<Square | undefined>(undefined);
  const [selected, select] = useState<Square>();
  const [invalid, reject] = useState<Square>();
  const [promote, setPromote] = useState<Move[]>();
  const [cursor, setCursor] = useState(52);
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const mate = useMemo(
    () =>
      !!board.check &&
      board.pieces.every((p) => p?.color !== board.turn || board.targets(p.square).length === 0),
    [board],
  );
  const editable = !!((onMove && !mate) || onArrow);
  const legal = selected && !onArrow ? board.targets(selected) : [];
  const targets = [...new Set(legal.map((m) => m.to))];
  const key = [fen, color, editable, !!onArrow].join("/");
  const previous = useRef(key);
  const result = feedback?.kind === "correct" ? last : feedback?.move;
  const marked = useMemo(
    () => result && (/^[a-h][1-8][a-h][1-8]/.test(result) ? result.slice(2, 4) : readMove(fen, result)?.to),
    [fen, result],
  );

  function commit(move?: Move) {
    setPromote(undefined);
    select(undefined);
    reject(undefined);
    if (move) {
      if (document.documentElement.dataset.audio === "true") knock(!!move.captured);
      if (document.documentElement.dataset.haptics === "true" && navigator.userActivation?.isActive) {
        try {
          navigator.vibrate?.(move.captured ? 16 : 8);
        } catch {
          // A denied optional actuator must never cancel a legal move.
        }
      }
      submitted.current = move.after;
      onMove?.(move.san);
    }
  }

  function drop(from: Square, to: Square) {
    reject(undefined);
    if (onArrow) {
      select(undefined);
      onArrow(from + to);
      return;
    }
    const choices = board.targets(from).filter((m) => m.to === to);
    if (choices.length > 1) {
      setPromote(choices);
    } else if (choices.length) commit(choices[0]);
    else {
      select(from);
      reject(to);
    }
  }
  const dragSelect = useCallback((square?: Square) => {
    reject(undefined);
    select(square);
  }, []);
  const { boardRef, capture, pawn, submitted, down, cancel, suppressClick, events } = useBoardMotion(
    fen,
    color,
    last,
    {
      select: dragSelect,
      drop,
    },
    demonstration,
  );
  useLayoutEffect(() => {
    if (previous.current === key) return;
    previous.current = key;
    right.current = undefined;
    cancel();
    select(undefined);
    reject(undefined);
    setPromote(undefined);
  }, [key, cancel]);

  function activate(sq: Square, own: boolean) {
    if (!editable || promote) return;
    reject(undefined);
    if (selected === sq) select(invalid && invalid !== sq ? sq : undefined);
    else if (onArrow && !selected) select(sq);
    else if (!onArrow && own) {
      select(sq);
      if (!board.targets(sq).length) reject(sq);
    } else if (selected) drop(selected, sq);
    else reject(sq);
  }

  const turn = mate
    ? ""
    : board.turn === "w"
      ? t("Turn for White", "Turno de blancas")
      : t("Turn for Black", "Turno de negras");
  const check = board.check
    ? (mate ? t("Checkmate on ", "Jaque mate en ") : t("Check on ", "Jaque en ")) + board.check
    : "";
  const instructions = editable
    ? t(
        "Chessboard. Arrow keys to move, Enter to select, Escape to cancel.",
        "Tablero. Flechas para moverte, Enter para seleccionar, Escape para cancelar.",
      )
    : t(
        "Chessboard. Use arrow keys to inspect the position.",
        "Tablero. Usa las flechas para explorar la posición.",
      );
  const message = invalid
    ? selected && selected !== invalid
      ? selected +
        " → " +
        invalid +
        t(". Illegal move. Try a marked square.", ". Jugada ilegal. Prueba una casilla marcada.")
      : invalid +
        (selected
          ? t(". No legal moves for this piece.", ". Esta pieza no tiene jugadas legales.")
          : t(". Select a piece. ", ". Selecciona una pieza. ") + turn)
    : selected
      ? selected +
        t(" selected. ", " seleccionada. ") +
        (onArrow
          ? t("Choose the end of the arrow.", "Elige el final de la flecha.")
          : t("Legal moves: ", "Jugadas legales: ") + targets.join(", "))
      : [last, editable ? turn : "", check].filter(Boolean).join(". ");
  return (
    <fieldset
      ref={boardRef}
      className="chess"
      {...events}
      aria-label={[instructions, turn, check].filter(Boolean).join(" ")}
    >
      {squares(color).map((sq, i) => {
        const p = board.pieces[color === "w" ? i : 63 - i];
        const own = p?.color === board.turn;
        const movable = !!onArrow || (!!onMove && !mate && own);
        const option = legal.find((m) => m.to === sq);
        const mark = option ? (option.captured ? "capture" : "legal") : "";
        const piece = p ? pieceName(lang, p.type, p.color) : t("empty", "vacía");
        const moved = last?.slice(0, 2) === sq || last?.slice(2, 4) === sq;
        const checked = board.check === sq;
        const verdict =
          invalid === sq ? "illegal" : feedback && marked === sq && !selected ? feedback.kind : "";
        const badge = checked ? (mate ? "#" : "!") : verdict;
        const label = [
          sq,
          piece,
          moved && t("last move", "última jugada"),
          marks?.includes(sq) && t("key square", "casilla clave"),
          checked && (mate ? t("checkmate", "jaque mate") : t("check", "jaque")),
          classification && sq === last?.slice(2, 4) && classNameFor(classification, lang),
          mark === "legal" && t("legal", "legal"),
          mark === "capture" &&
            (option?.isEnPassant() ? t("en passant", "al paso") : t("capture", "captura")),
          verdict === "illegal" && t("illegal", "ilegal"),
          verdict === "retry" && t("try again", "inténtalo de nuevo"),
          verdict === "correct" && t("correct", "correcta"),
        ]
          .filter(Boolean)
          .join(", ");
        return (
          <button
            type="button"
            key={sq}
            data-square={sq}
            data-key-square={marks?.includes(sq) || undefined}
            aria-label={label}
            aria-pressed={editable ? selected === sq : undefined}
            aria-disabled={!editable || undefined}
            tabIndex={cursor === i ? 0 : -1}
            onFocus={() => setCursor(i)}
            className={[
              "cell",
              squareTone(i),
              selected === sq ? "chosen" : moved ? "moved" : "",
              mark,
              movable ? "movable" : "",
              onArrow ? "annotate" : "",
              checked ? "check" : "",
              verdict,
            ]
              .filter(Boolean)
              .join(" ")}
            onContextMenu={(e) => {
              if (onAnnotation) e.preventDefault();
            }}
            onPointerDown={(e) => {
              right.current = undefined;
              if (e.button === 2 && onAnnotation) {
                e.preventDefault();
                right.current = sq;
                e.currentTarget.setPointerCapture(e.pointerId);
                return;
              }
              down(e, sq, movable, !!onArrow);
            }}
            onPointerUp={(e) => {
              if (!right.current || !onAnnotation || e.button !== 2) return;
              const from = right.current;
              right.current = undefined;
              const cell = document
                .elementFromPoint(e.clientX, e.clientY)
                ?.closest<HTMLElement>("[data-square]");
              if (cell?.dataset.square && boardRef.current?.contains(cell) && cell.dataset.square !== from)
                onAnnotation(from + cell.dataset.square);
            }}
            onPointerCancel={() => {
              right.current = undefined;
            }}
            onClick={(e) => {
              if (e.detail && suppressClick.current) return;
              setCursor(i);
              activate(sq, own);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                cancel();
                select(undefined);
                reject(undefined);
              }
              if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault();
              const target = nextIndex(i, e.key);
              if (target !== undefined) {
                e.preventDefault();
                e.stopPropagation();
                (boardRef.current?.children[target] as HTMLElement)?.focus();
              }
            }}
          >
            {i % 8 === 0 && <span aria-hidden="true" className="rank" data-coordinate={sq[1]} />}
            {i >= 56 && <span aria-hidden="true" className="file" data-coordinate={sq[0]} />}
            {p && <Piece type={p.type} color={p.color} />}
            {classification && sq === last?.slice(2, 4) && (
              <MoveClassificationBadge kind={classification} lang={lang} />
            )}
            {badge && (
              <span className="board-badge" aria-hidden="true">
                {checked ? (
                  badge
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path
                      d={
                        badge === "illegal"
                          ? "M4 4l8 8m0-8-8 8"
                          : badge === "retry"
                            ? "M2 2v5h5M2 7a5.5 5.5 0 1 1 1 5"
                            : "M2 8l4 4 8-8"
                      }
                    />
                  </svg>
                )}
              </span>
            )}
          </button>
        );
      })}
      {capture && (
        <span
          className="captured-piece"
          aria-hidden="true"
          data-captured={capture.square}
          style={{
            animationDuration: capture.duration + "ms",
            left: (squares(color).indexOf(capture.square) % 8) * 12.5 + "%",
            top: Math.floor(squares(color).indexOf(capture.square) / 8) * 12.5 + "%",
          }}
        >
          <Piece type={capture.type} color={capture.color} />
        </span>
      )}
      {pawn && (
        <span
          className="promoting-pawn"
          aria-hidden="true"
          data-promoting={pawn.square}
          style={{
            transform: `translate3d(${pawn.x}px,${pawn.y}px,0)`,
            animationDuration: pawn.duration + "ms",
            left: (squares(color).indexOf(pawn.square) % 8) * 12.5 + "%",
            top: Math.floor(squares(color).indexOf(pawn.square) / 8) * 12.5 + "%",
          }}
        >
          <Piece type="p" color={pawn.color} />
        </span>
      )}
      {arrows.length > 0 && <Arrows arrows={arrows} color={color} />}
      {relations?.slice(0, 3).map((a) => (
        <span key={a.from + a.to + a.kind} className="guide-ray" data-role={a.kind}>
          <Arrows arrows={[a.from + a.to]} color={color} />
        </span>
      ))}
      {promote && <Promotion options={promote} lang={lang} choose={commit} />}
      <span className="board-message" aria-live="polite" aria-atomic="true">
        {message}
      </span>
    </fieldset>
  );
}
