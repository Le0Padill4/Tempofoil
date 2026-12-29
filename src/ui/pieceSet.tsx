import type { PieceSymbol } from "chess.js";
import { createContext, type ReactNode } from "react";

// A context also refreshes memoized diagrams when a different profile opens.
export const PieceTheme = createContext<"tempo" | "club">("tempo");

// Registries contain trusted SVG children only. Never inject untrusted SVG markup or remote URLs.
export type PieceSet = Record<PieceSymbol, ReactNode>;

// Original Tempofoil drawings on a 48-unit grid. Keep the outline unbroken and
// use separate inlays so small pieces remain legible in both wood finishes.
export const forms = {
  p: (
    <>
      <path d="M10 42v-2q0-4 6-7l3-6q-4-1-1-4a8.6 8.6 0 1 1 12 0q3 3-1 4l3 6q6 3 6 7v2Z" />
      <path className="shade" d="M26 10a7 7 0 0 1 2 13l-1 3 4 8q6 2 6 7H11v-2h21q0-2-4-4l-3-12q8-6 1-13Z" />
      <path className="etch" d="M19 27h10M16 34h16" />
    </>
  ),
  n: (
    <>
      <path d="M8 42v-2c0-5 4-8 9-11 3-2 5-4 6-8l-5 3-5 5-5-1-3-5 8-11 2-2 1-6 5 4 6-4-1 5c11 3 15 14 13 28l1 3v2Z" />
      <path className="shade" d="M26 10q15 5 12 27l1 4H9v-2h25q2-20-8-29Z" />
      <path className="etch" d="M28 14q7 6 6.5 18M11 36.5h27M21 22q4-1 4-5M9 24l1-1" />
      <path className="eye" d="M14 16q2-4 6-2c-1 3-4 5-6 2Z" />
    </>
  ),
  r: (
    <>
      <path d="M8 42v-4l4-5 1-12-5-4V7h7v5h6V7h6v5h6V7h7v10l-5 4 1 12 4 5v4Z" />
      <path className="shade" d="M36 8h3v9l-5 4 1 12 4 5v3H9v-2h25l-3-6-1-13 6-4Z" />
      <path className="etch" d="M10 17h28M14 21h20M13 33h22M10 37.5h28" />
    </>
  ),
  b: (
    <>
      <path d="M8 42v-3q1-3 6-4l3-5c-10-8-5-15 7-23 12 8 17 15 7 23l3 5q5 1 6 4v3Z" />
      <path className="shade" d="M26 10q16 12 4 20l3 6q6 1 6 5H9v-2h25l-5-3-3-7q11-8 0-19Z" />
      <circle cx="24" cy="6.5" r="3.35" />
      <path className="etch" d="m30.5 13-8 10M17 30h14M14 35h20M19 23h10" />
    </>
  ),
  k: (
    <>
      <path d="M22 15V9h-4V5.5h4V2h4v3.5h4V9h-4v6Z" />
      <path d="M9 42v-4l3-5C-4 12 13 9 20 17q4-10 8 0c7-8 24-5 8 16l3 5v4Z" />
      <path className="shade" d="M37 15c7 3 4 11-2 18l3 5v3H10v-2h23l-3-7q11-11 7-17Z" />
      <path className="etch" d="M20 17q4 4 4 10 0-6 4-10M13 32q11-4 22 0M11 37q13-4 26 0" />
    </>
  ),
  q: (
    <>
      <path d="M9 42v-4l3-5-7-19 11 9-2-13 7 12 3-15 3 15 7-12-2 13 11-9-7 19 3 5v4Z" />
      <path className="shade" d="M41 17 35 33l3 5v3H10v-2h23l-3-7 4-10Z" />
      <path className="etch" d="M12 32q12-4 24 0M11 37q13-4 26 0" />
      {[
        [5, 14],
        [14, 9],
        [24, 5.5],
        [34, 9],
        [43, 14],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.9" />
      ))}
    </>
  ),
} satisfies PieceSet;

// Club uses a higher crown, round bases and a continuous knight silhouette.
// The broad, unshaded contours remain legible on small boards.
const plinth = (
  <>
    <path d="M12 33h24l4 5v5H8v-5Z" />
    <path className="etch" d="M10 38H38" />
  </>
);
const club: PieceSet = {
  p: (
    <>
      <path d="M14 34q6-5 6-14a8 8 0 1 1 8 0q0 9 6 14Z" />
      <path className="etch" d="M18 23h12" />
      {plinth}
    </>
  ),
  n: (
    <>
      <path d="M12 34c0-8 14-10 13-17l-9 5-4 6-7-3 1-6 9-10 2-6 6 5 6-4 1 6c8 4 10 14 8 24Z" />
      <path className="etch" d="M27 11q9 5 6 19M10 23l2-2" />
      <circle className="eye" cx="18" cy="14" r="1.6" />
      {plinth}
    </>
  ),
  b: (
    <>
      <path d="M14 34l4-8c-10-6-2-15 6-21 8 6 16 15 6 21l4 8Z" />
      <circle cx="24" cy="5.5" r="3" />
      <path className="etch" d="m30 12-7 8M17 26h14M16 30h16" />
      {plinth}
    </>
  ),
  r: (
    <>
      <path d="M13 34l2-13-6-5V6h7v5h5V6h6v5h5V6h7v10l-6 5 2 13Z" />
      <path className="etch" d="M10 16h28M15 21h18" />
      {plinth}
    </>
  ),
  k: (
    <>
      <path d="M22 17v-7h-5V6h5V2h4v4h5v4h-5v7Z" />
      <path d="M12 33c3-11-14-11-5-19q6-5 13 3 4-9 8 0 7-8 13-3c9 8-8 8-5 19Z" />
      <path className="etch" d="M20 17q4 5 4 8 0-3 4-8M13 29q11-4 22 0" />
      {plinth}
    </>
  ),
  q: (
    <>
      <path d="M12 33 6 14l10 9-2-14 7 12 3-16 3 16 7-12-2 14 10-9-6 19Z" />
      <path className="etch" d="M12 29q12-4 24 0" />
      {[
        [6, 14],
        [14, 9],
        [24, 5],
        [34, 9],
        [42, 14],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.5" />
      ))}
      {plinth}
    </>
  ),
};
export const pieceSets: Record<string, PieceSet> = { tempo: forms, club };
