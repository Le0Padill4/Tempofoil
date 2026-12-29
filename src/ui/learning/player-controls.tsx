import { type Color, type PieceSymbol, SQUARES, type Square } from "chess.js";
import { useRef, useState } from "react";
import { Eraser } from "lucide-react";
import type { Lang } from "../../domain/courses";
import { Piece } from "../Board";

const pieces = "KQRBNPkqrbnp";
const names = {
  en: ["king", "queen", "rook", "bishop", "knight", "pawn"],
  es: ["rey", "dama", "torre", "alfil", "caballo", "peón"],
};
function symbol(ch: string) {
  return {
    type: ch.toLowerCase() as PieceSymbol,
    color: ch === ch.toUpperCase() ? ("w" as const) : ("b" as const),
  };
}
function label(ch: string, lang: Lang) {
  if (!ch) return lang === "es" ? "vacía" : "empty";
  const i = pieces.indexOf(ch);
  return (
    names[lang][i % 6] + " · " + (lang === "es" ? (i < 6 ? "blancas" : "negras") : i < 6 ? "white" : "black")
  );
}

export function placements(draft: string | undefined) {
  const cells = (draft ?? "").replaceAll("/", "").replace(/[1-8]/g, (n) => ".".repeat(Number(n)));
  return /^[.kqrbnp]{64}$/i.test(cells) ? cells : ".".repeat(64);
}
export function place(cells: string, square: Square, ch: string) {
  const i = SQUARES.indexOf(square);
  return (
    (cells.slice(0, i) + (ch || ".") + cells.slice(i + 1))
      .match(/.{8}/g)
      ?.join("/")
      .replace(/\.+/g, (group) => String(group.length)) ?? ""
  );
}

// No underlying target position is mounted, including in accessible labels or DOM attributes.
export function EmptyGrid({
  lang,
  draft,
  color,
  edit,
  submit,
  disabled,
  rebuild,
}: {
  lang: Lang;
  draft?: string;
  color: Color;
  edit: (s: string) => void;
  submit: (s: string) => void;
  disabled: boolean;
  rebuild: boolean;
}) {
  const es = lang === "es";
  const cells = placements(draft);
  const [brush, pick] = useState("K");
  const holder = useRef<HTMLFieldSetElement>(null);
  const [cursor, focus] = useState(0);
  const squares = color === "w" ? SQUARES : [...SQUARES].reverse();
  return (
    <div className="academy-slate">
      <fieldset ref={holder} aria-label={es ? "Casillas" : "Squares"} className="chess">
        {squares.map((sq, i) => {
          const stored = cells[color === "w" ? i : 63 - i];
          const ch = stored === "." ? "" : stored;
          const name = sq + (rebuild ? ", " + label(ch, lang) : "");
          return (
            <button
              key={sq}
              type="button"
              className={"cell " + (((i % 8) + Math.floor(i / 8)) % 2 ? "deep" : "pale")}
              data-square={sq}
              aria-label={name}
              disabled={disabled}
              tabIndex={cursor === i ? 0 : -1}
              onFocus={() => focus(i)}
              onKeyDown={(e) => {
                const target =
                  e.key === "ArrowDown"
                    ? i + 8
                    : e.key === "ArrowUp"
                      ? i - 8
                      : e.key === "ArrowLeft" && i % 8 > 0
                        ? i - 1
                        : e.key === "ArrowRight" && i % 8 < 7
                          ? i + 1
                          : null;
                if (target === null) return;
                e.preventDefault();
                if (target >= 0 && target < 64) holder.current?.querySelectorAll("button")[target]?.focus();
              }}
              onClick={() => (rebuild ? edit(place(cells, sq, brush)) : submit(sq))}
            >
              {rebuild && ch && <Piece {...symbol(ch)} />}
              {i % 8 === 0 && (
                <span className="slate-rank" aria-hidden>
                  {sq[1]}
                </span>
              )}
              {i >= 56 && (
                <span className="slate-file" aria-hidden>
                  {sq[0]}
                </span>
              )}
            </button>
          );
        })}
      </fieldset>
      {rebuild && !disabled && (
        <>
          <div className="academy-brush">
            {[...pieces].map((c) => (
              <button
                type="button"
                key={c}
                aria-pressed={brush === c}
                aria-label={label(c, lang)}
                onClick={() => pick(c)}
              >
                <Piece {...symbol(c)} />
              </button>
            ))}
          </div>
          <div className="row">
            <button type="button" aria-pressed={!brush} onClick={() => pick("")}>
              <Eraser size={17} /> {es ? "Borrar" : "Erase"}
            </button>
            <button
              type="button"
              className="primary"
              disabled={!draft}
              onClick={() => draft && submit(draft)}
            >
              {es ? "Comprobar" : "Check"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
