import type { PieceSymbol } from "chess.js";
import type { ReactNode } from "react";
// Registries contain trusted SVG children only. Never inject untrusted SVG markup or remote URLs.
export type PieceSet = Record<PieceSymbol, ReactNode>;
export const forms = {
  p: <path d="M11 40q0-8 8-12l1-4a9 9 0 1 1 8 0l1 4q8 4 8 12z" />,
  n: (
    <>
      <path d="M9 41l3-6q10-3 12-13l-9 8-7-1-3-6 8-9 2-9 6 5 5-5 1 6q13 4 13 30z" />
      <path d="M29 16q6 6 6 17M12 24l-2 2" className="etch" />
      <circle cx="17" cy="17" r="1.8" className="eye" />
    </>
  ),
  r: (
    <>
      <path d="M8 7h7v6h6V7h6v6h6V7h7v12l-5 4 1 11 4 4v3H8v-3l4-4 1-11-5-4z" />
      <path className="etch" d="M12 19h24M15 23h18M14 34h20" />
    </>
  ),
  b: (
    <>
      <path d="M8 41v-4l10-5-2-4c-9-9 0-15 8-21 8 6 17 12 8 21l-2 4 10 5v4z" />
      <circle cx="24" cy="6" r="3.3" />
      <path className="etch" d="m31 13-8 9m-6 6h14m-12 4h10" />
    </>
  ),
  k: (
    <>
      <path d="M24 4v12M19 8h10" strokeWidth="3.5" />
      <path d="M11 40v-7C-4 12 14 10 21 19l3-5 3 5c7-9 25-7 10 14v7Q24 38 11 40Z" />
      <path className="etch" d="M13 32q11-4 22 0M13 36q11-4 22 0M24 17v10" />
    </>
  ),
  q: (
    <>
      <path d="M11 40v-5L5 13l11 11-1-15 6 13 3-16 4 16 6-13-1 15 10-11-6 22v5q-13-2-26 0Z" />
      <path className="etch" d="M13 31q11-4 22 0M13 35q11-4 22 0" />
      {[
        [5, 13],
        [15, 9],
        [24, 6],
        [34, 9],
        [43, 13],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.7" />
      ))}
    </>
  ),
};
export const pieceSets: Record<string, PieceSet> = { tempo: forms };
