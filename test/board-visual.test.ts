import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { REVIEW_KINDS } from "../src/domain/classification";
import { MoveClassificationBadge, classNameFor } from "../src/ui/MoveClassificationBadge";
import { PieceTheme } from "../src/ui/pieceSet";
import { Piece } from "../src/ui/Board";

function luminance(hex: string) {
  return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const value = Number.parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return sum + weight * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  }, 0);
}
test("every classification badge has distinct geometry, bilingual names and high-contrast ink", () => {
  const glyphs = new Set<string>();
  for (const kind of REVIEW_KINDS) {
    const markup = renderToStaticMarkup(
      createElement(MoveClassificationBadge, { kind, lang: "es", size: 18 }),
    );
    expect(markup).toContain(`aria-label="${classNameFor(kind, "es")}"`);
    expect(classNameFor(kind, "en")).not.toBe(classNameFor(kind, "es"));
    const face = markup.match(/fill="(#[0-9a-f]{6})"/i)?.[1];
    const ink = markup.match(/stroke="(#[0-9a-f]{6})"/i)?.[1];
    const glyph = markup.match(/<path d="([^"]+)" fill="[^"]+" stroke=/)?.[1];
    if (!face || !ink || !glyph) throw Error(kind);
    glyphs.add(glyph);
    const [dark, light] = [luminance(face), luminance(ink)].sort((a, b) => a - b);
    expect((light + 0.05) / (dark + 0.05), kind).toBeGreaterThanOrEqual(4.5);
  }
  expect(glyphs.size).toBe(REVIEW_KINDS.length);
});
test("both original SVG sets are scoped to the active profile without reading global DOM state", () => {
  for (const type of ["p", "n", "b", "r", "q", "k"] as const) {
    const piece = createElement(Piece, { type, color: "b" });
    const tempo = renderToStaticMarkup(piece);
    const club = renderToStaticMarkup(createElement(PieceTheme.Provider, { value: "club" }, piece));
    expect(club).not.toBe(tempo);
    expect(club).not.toContain('class="shade"');
    expect(tempo).toContain('class="shade"');
  }
});
