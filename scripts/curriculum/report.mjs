import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
import { Chess } from "chess.js";
const read = (s) => JSON.parse(readFileSync(s));
const { summary: s, rows, pipeline } = read("docs/personal/coverage.json");
const manifest = read("src/infrastructure/study-manifest.json");
const { catalog, revision, totals } = read("docs/personal/inventory.json");
const original = rows.filter((r) => !r.id.startsWith("tf-"));
assert.equal(manifest.pipeline, pipeline);
assert.equal(rows.length, catalog.length);
assert.equal(original.length, totals.rows);
const byId = new Map(catalog.map((l) => [l.id, l]));
const keys = new Set(),
  ex = new Set(),
  engineOrigins = {},
  stops = {};
const coverage = {
  pipeline,
  revision,
  ...s,
  eco: totals.codes,
  courseWhite: 0,
  courseBlack: 0,
  following: 0,
  excluded: 0,
  withSample: 0,
  masterExamples: 0,
  repaired: 0,
  verifiedAlternatives: 0,
};
for (const item of manifest.packs) {
  const pack = JSON.parse(gunzipSync(readFileSync("public/study/" + item.id + ".gz")));
  for (const id of item.lines) {
    const r = pack.lines[id],
      chess = new Chess(),
      example = !!byId.get(id).sourceId;
    for (const [san, , origin, moves] of r.steps) {
      const key = chess.fen().split(" ").slice(0, 4).join(" ");
      (example ? ex : keys).add(key);
      chess.move(san, { strict: true });
      if (!example) {
        engineOrigins[origin] = (engineOrigins[origin] || 0) + 1;
        coverage.verifiedAlternatives += moves.length - 1;
      }
    }
    if (!example && r.stop) stops[r.stop] = (stops[r.stop] || 0) + 1;
  }
}
for (const r of original) {
  assert(
    r.verified &&
      r.practiceWhite > 0 &&
      r.practiceBlack > 0 &&
      r.explained === r.plies &&
      r.es === r.en &&
      r.es === r.plies,
  );
  if (r.main.includes("w")) coverage.courseWhite++;
  if (r.main.includes("b")) coverage.courseBlack++;
  if (r.references.length) coverage.withSample++;
  if (r.rescue) coverage.repaired++;
  coverage.masterExamples += r.references.length;
  coverage.excluded += r.skippedHistorical;
  coverage.following += r.plies - r.original;
}
const result = {
  ...coverage,
  coursesIncludingExamples: {
    white: catalog.filter((l) => l.main.includes("w")).length,
    black: catalog.filter((l) => l.main.includes("b")).length,
  },
  positionsOfficial: keys.size,
  extraPositions: [...ex].filter((k) => !keys.has(k)).length,
  stops,
  engineOrigins,
};
assert.equal(result.uniquePositions, result.positionsOfficial + result.extraPositions);
assert.equal(result.verifiedAlternatives, s.alternatives);
assert.equal(result.exercises, s.practiceWhite + s.practiceBlack);
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const html =
  `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Tempofoil · Cobertura de aperturas</title>
<style>body{background:#f8f7f2;color:#162922;font:16px/1.5 system-ui;margin:0 auto;max-width:1220px;padding:2vw}header{max-width:80ch}h1{font-size:clamp(1.6rem,5vw,2.9rem);line-height:1.1}main{display:grid;grid-template-columns:minmax(0,1fr);gap:.55rem;overflow-wrap:anywhere}input{box-sizing:border-box}details{background:white;border:1px solid #d9e3df;border-radius:10px;padding:1rem}summary{cursor:pointer;font-weight:bold;color:#155337}h2{font-size:1.15em}a{color:#155337}code{overflow-wrap:anywhere}article{border-top:1px solid #d9e3df;padding:1.2rem 0}input{padding:.8rem;font:inherit;width:min(32rem,85%);background:white;border:1px solid #5f7469;border-radius:6px}strong{color:#134d34}.muted{color:#51635b}p{margin:.6em 0}small{font-size:.9em}</style>
<header><p><strong>TEMPOFOIL</strong> / Estudio personal</p><h1>Cobertura de aperturas</h1>
<p>${s.sequences} secuencias oficiales, ${s.names} nombres distintos, ${s.families} familias, ${totals.codes} códigos ECO. Se ofrecen ${result.coursesIncludingExamples.white} cursos con blancas y ${result.coursesIncludingExamples.black} con negras. Los ${s.examples} ejemplos propios se detallan al final y quedan fuera de los totales oficiales.</p>
<p>${s.plies} medias jugadas, incluidas ${s.original} de catálogo y ${result.following} adicionales. Se verificaron y explicaron las ${keys.size} posiciones distintas previas a la decisión en las líneas oficiales extendidas. Hay ${s.editorial} notas con apoyo editorial y ${s.generated} derivadas de reglas. Las dos lenguas cubren ${s.explained} movimientos cada una.</p>
<p>${s.main20} de ${s.main} principales alcanzan 20 jugadas completas. ${s.variations15} de ${s.sequences - s.main} variantes secundarias alcanzan 15. En total ${s.advanced25} llegan a 25 o más. ${s.terminal} terminan antes del objetivo asignado. Hay ${s.incomplete} incompletas sin desenlace, ${s.missing} explicaciones ausentes y ${s.failed} fallos de validación.</p>
<p>${s.exercises} decisiones practicables en la ruta de recuerdo con correcciones. ${s.practiceWhite} con blancas y ${s.practiceBlack} con negras. ${s.alternatives} alternativas contrastadas. Los recuentos suman apariciones en cada línea, sin multiplicar por modos ni idiomas. Una posición puede repetirse en distintas secuencias.</p>
<p>Las jugadas añadidas son material de estudio. Las búsquedas acotadas de Stockfish no demuestran una única solución. Cada referencia es un ejemplo por posición, sin inferencias de popularidad global. Las notas con apoyo editorial pueden contener también datos calculados. La comprobación automática no equivale a una revisión pedagógica humana de cada frase.</p>
<p><a href="https://github.com/lichess-org/chess-openings/tree/${revision}">Catálogo Lichess CC0</a> · <a href="https://database.lichess.org/#broadcast">Lichess Broadcasts</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · selección y cálculos de Tempofoil · partidas estándar CC0.</p>
<label>Buscar por familia, variante, ECO, jugadas o identificador<br><input type="search" id="term"></label> <output id="n">${rows.length}</output><p><a href="coverage.json">Datos completos</a> · <a href="inventory.json">Inventario de origen</a></p></header><main>` +
  rows
    .map((r) => {
      const l = byId.get(r.id);
      return `<details id="${r.id}"><summary>${esc(r.eco)} · ${esc(r.name)} · ${r.original} → ${r.plies}</summary>
  <p>Familia ${esc(r.family)} · <code>${r.id}</code> · paquete ${r.pack} · ${r.main ? "principal " + { w: "blancas", b: "negras", wb: "ambos colores" }[r.main] : "variante"}</p>
  <p>${l.sourceId ? "Ejemplo adicional de Tempofoil" : '<a href="' + esc(r.source) + '">Original Lichess</a>'} · ${esc(l.pgn)}</p>
  <p>Objetivo de ${r.target} medias jugadas. La línea tiene ${r.white} jugadas blancas y ${r.black} negras. ${r.terminal ? "Fin reglamentario por " + (r.terminal === "mate" ? "mate" : "tablas (" + esc(r.terminal) + ")") + "." : "Transición al medio juego disponible."} ${r.rescue ? "La corrección comienza en el paso " + (r.correctionAt + 1) + " y la ruta corregida tiene " + r.rescue + " medias jugadas." : ""}</p>
  <p>${r.explained} explicadas · ES ${r.es} · EN ${r.en} · con edición ${r.editorial} · por reglas ${r.generated}.</p>
  <p>${r.exercises} ejercicios · blancas ${r.practiceWhite} · negras ${r.practiceBlack} · ${r.skippedHistorical} decisiones de contexto omitidas en práctica. ${r.alternatives} alternativas.</p>
  <p>${esc(r.engine)} · legalidad y cálculo verificados · profundidad ${r.depth.sort((a, b) => a - b).join(", ")}. ${Object.entries(
    r.origins,
  )
    .map(
      ([key, v]) =>
        ({
          source: "Catálogo",
          example: "Ejemplo",
          engine: "Motor",
          graph: "Árbol",
          master: "Maestros",
          practical: "Aficionados",
          lesson: "Lección",
        })[key] +
        " " +
        v,
    )
    .join(" · ")}.</p>
  <p>${r.references.length} referencias de maestros ${r.references.map((url, i) => '<a href="' + esc(url) + '">' + (i + 1) + "</a>").join(" · ")}. ${r.practical} jugadas presentes en la muestra práctica.</p>
  <small>Alcance limitado a los datos disponibles y a las profundidades indicadas. ${r.references.length ? "" : "Sin coincidencias de maestros."}</small></details>`;
    })
    .join("\n") +
  `</main><script>const items=Array.from(document.querySelectorAll("details"),e=>[e,e.textContent.toLowerCase()]);document.querySelector("#term").oninput=e=>{let count=0; const q=e.target.value.toLowerCase().trim(); for(const [el,x] of items){el.hidden=!x.includes(q); if(!el.hidden)count++}document.querySelector("#n").value=count};const hit=document.getElementById(location.hash.slice(1));if(hit)hit.open=true</script></html>\n`;
for (const [file, text] of [
  ["summary.json", JSON.stringify(result, null, 2) + "\n"],
  ["coverage.html", html],
]) {
  const name = "docs/personal/" + file;
  if (process.argv.includes("--check")) assert(readFileSync(name, "utf8") === text, name);
  else writeFileSync(name, text);
}
console.log(result);
