import { createServer } from "vite";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { hash } from "./search.mjs";
import assert from "node:assert/strict";
export async function loadCatalog() {
  const vite = await createServer({
    configFile: false,
    envDir: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  const load = (path) => vite.ssrLoadModule("/src/" + path + ".ts");
  const eco = await load("infrastructure/eco");
  const { whiteBook, blackBook } = await load("infrastructure/whiteBook");
  const mains = new Map();
  for (const [color, b] of [
    ["w", whiteBook],
    ["b", blackBook],
  ])
    for (const { main } of b.families) mains.set(main.id, (mains.get(main.id) || "") + color);
  const all = [...eco.atlas, ...eco.examples];
  const target = (line) =>
    Math.max(
      line.moves.length + 6,
      mains.has(line.id) || line.moves.length >= 18 || /Sicilian Defense|Caro-Kann Defense/.test(line.name)
        ? 50
        : 40,
    );
  return { all, mains, target, ...eco, load, close: () => vite.close() };
}
if (process.argv.includes("--inventory")) {
  const { all, mains, totals, revision, target, through, exact, close } = await loadCatalog();
  const { rows } = JSON.parse(readFileSync("docs/catalog-coverage.json"));
  const old = new Map((rows || []).map((r) => [r.id, r]));
  const catalog = all.map((l) => {
    const n = l.moves.length;
    const overlap = through(l.fen);
    return {
      id: l.id,
      sourceId: l.sourceId,
      eco: l.eco,
      family: l.family,
      variation: l.name,
      source: l.source,
      pgn: l.pgn,
      plies: n,
      main: mains.get(l.id) || "",
      white: Math.ceil(n / 2),
      black: n >> 1,
      legacy: old.get(l.id) ? "docs/catalog-coverage.json#" + l.id : "local example",
      historical: l.warnings.flatMap((warning, i) => (warning ? [[i, warning[0]]] : [])),
      related: exact(l.moves)
        .filter((a) => a.id !== l.id)
        .map((a) => a.id),
      transpositions: overlap
        .filter((a) => a.moves.slice(0, n).join(" ") !== l.moves.join(" "))
        .map((a) => a.id),
      oldPv: l.principal.length,
      target: target(l),
      gap: Math.max(0, target(l) - n),
      verified: "legal source + original engine screen",
    };
  });
  const data = {
    revision,
    totals,
    selected: mains.size,
    shallowWhite: catalog.filter((l) => l.main.includes("w") && l.plies <= 10).length,
    catalog,
  };
  mkdirSync("docs/personal", { recursive: true });
  writeFileSync("docs/personal/inventory.json", JSON.stringify(data) + "\n");
  console.log({ ...data, catalog: catalog.length }, hash(JSON.stringify(data)), old.size);
  assert.equal(catalog.filter((l) => !l.sourceId).length, totals.rows);
  await close();
}
