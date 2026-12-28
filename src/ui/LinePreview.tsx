import { Chess } from "chess.js";
import { useState } from "react";
import { numbered } from "../application/whiteCourse";
import type { Lang } from "../domain/courses";
import { Diagram } from "./Board";

export function LinePreview({
  fen,
  lines,
  lang,
  notationLang = lang,
  ply,
}: {
  fen: string;
  lines: [string, string[]][];
  lang: Lang;
  notationLang?: Lang;
  ply: number;
}) {
  const [cursor, select] = useState([0, 0]);
  const board = new Chess(fen),
    color = board.turn();
  const [index, step] = cursor;
  const moves = lines[index][1].slice(0, step + 1);
  for (const move of moves) board.move(move);
  const label = moves.map((san, i) => numbered(san, ply + i, notationLang)).join(" ");
  return (
    <details className="line-contrast">
      <summary>{lang === "es" ? "Comparar variantes" : "Compare variations"}</summary>
      <div>
        <Diagram fen={board.fen()} color={color} label={label} />
        <div>
          {lines.map(([name, path], i) => (
            <section key={name}>
              <small>{name}</small>
              <div>
                {path.map((san, j) => (
                  <button
                    type="button"
                    key={path.slice(0, j + 1).join(" ")}
                    aria-pressed={index === i && step === j}
                    onClick={() => select([i, j])}
                  >
                    {numbered(san, ply + j, notationLang)}
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      <small aria-live="polite">{label}</small>
    </details>
  );
}
