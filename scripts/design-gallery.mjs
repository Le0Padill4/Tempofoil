import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
const dir = "docs/design/gallery/";
const rows = async (v) => JSON.parse(await readFile(dir + v + "/states.json", "utf8"));
const [before, after] = await Promise.all(["before", "after"].map(rows));
assert.equal(before.length, 14);
assert.equal(after.length, 14);
const titles = {
  home: ["Hoy", "Invitado · Italiana · juegan blancas"],
  lesson: ["De memoria", "Caro-Kann · Avance · juegan negras"],
  miss: ["Error", "1…e5 es legal y se aparta de la variante"],
  hint: ["Pista", "Primera ayuda solicitada tras 1…e5"],
  retry: ["Reintento", "1…c6 correcto después de la pista"],
  review: ["Análisis", "Maple contra Demo · antes de 3…Nf6 · negras abajo"],
  insights: ["Tendencias", "Cinco partidas de ejemplo · sin filtros · una analizada"],
};
const samples = before.map((a, i) => {
  const b = after[i];
  for (const key of ["device", "width", "height", "name", "locale", "theme", "orientation", "fen", "sans"])
    assert.equal(a[key], b[key], key + " / " + a.name);
  assert.ok(!b.scrollNeeded && !b.overflow);
  return [a, b];
});
for (const [a] of samples)
  for (const v of ["before", "after"]) {
    const file = await readFile(dir + v + "/" + a.device + "-" + a.name + ".png");
    assert.equal(file.readUInt32BE(16), a.width);
    assert.equal(file.readUInt32BE(20), a.height);
  }
const page = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tempofoil · Antes y después</title>
<style>
:root{font:16px/1.45 system-ui,sans-serif;background:#101718;color:#eef6f2;color-scheme:dark}
*{box-sizing:border-box}body{margin:0 auto;padding:24px;max-width:1660px}
header,section,.options,nav,figcaption{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
header,section,figcaption{justify-content:space-between}h1,h2,p{margin:0}
h1{font-size:1.4rem;letter-spacing:-.05em}b,a{color:#69e6c3}a:focus-visible,button:focus-visible{outline:3px solid #ffd186}
nav{padding:20px 0;border-bottom:1px solid #3f5152}button{padding:8px 14px;min-height:44px;border-radius:8px;border:1px solid #39494c;font:inherit;font-weight:650;cursor:pointer;background:#1e2b2d}
[aria-pressed=true]{background:#69e6c3;color:#092320}small,figcaption span,footer{color:#b5c8c6}
section{margin:18px auto 12px}h2{font-size:1.24rem}#frames{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin:auto}
[data-size=phone] #frames{max-width:805px}
figure{margin:0}figcaption{font-size:.875rem;padding-bottom:8px}img{display:block;width:100%;outline:1px solid #39494c;border-radius:7px}
footer{display:grid;gap:12px;font-size:.9rem;margin-top:22px;overflow-wrap:anywhere}footer p{max-width:92ch}code{display:block;color:#acdbcc;margin-block:5px}
@media(max-width:639px){body{padding:14px}#frames{grid-template-columns:1fr}nav{gap:6px}button{font-size:.9rem;padding:6px 9px}figcaption{margin-top:10px}}
</style></head>
<body>
<header><h1><b>Tempofoil</b> · Antes y después</h1><div class="options"><button data-size="phone">390 × 844</button><button data-size="wide">1440 × 900</button></div></header>
<nav aria-label="Escenas">${Object.entries(titles)
  .map(([k, v]) => '<button data-scene="' + k + '">' + v[0] + "</button>")
  .join("")}</nav>
<section aria-live="polite"><h2 id="caption"></h2><small>Español · Oscuro · Chromium · 27 dic 2026</small></section>
<div id="frames"></div>
<footer><p id="note"></p><details><summary>Posición y rutas</summary><code id="fen"></code><p id="routes"></p></details>
<p>Las imágenes muestran el área visible inicial. El porcentaje indica qué parte de esa superficie ocupa el tablero. Abre una captura para verla al tamaño original.</p>
<p><a href="before/states.json">Mediciones originales</a> · <a href="after/states.json">Mediciones actuales</a> · <a href="../directions/estudio-390.png">Propuesta Estudio</a> · <a href="../directions/ritmo-390.png">Propuesta Ritmo</a></p></footer>
<script>
const samples=${JSON.stringify(samples)},titles=${JSON.stringify(titles)};
const id=k=>document.getElementById(k);
function paint(){
 const [size,scene]=location.hash.slice(1).split('/');
 const pair=samples.find(([r])=>r.device===size&&r.name===scene)||samples[0];
 const [a,b]=pair;
 document.body.dataset.size=a.device;
 document.querySelectorAll("button").forEach(btn=>{
  btn.setAttribute("aria-pressed",String(btn.dataset.size===a.device||btn.dataset.scene===a.name));
  btn.onclick=()=>location.hash=(btn.dataset.size||a.device)+"/"+(btn.dataset.scene||a.name);
 });
 id("caption").textContent=titles[a.name][1];
 id("frames").replaceChildren(...pair.map((r,i)=>{
 const f=document.createElement("figure"),l=document.createElement("a"),img=document.createElement("img"),cap=document.createElement("figcaption"),label=document.createElement("strong"),extra=document.createElement("span");
 label.textContent=i?"Después":"Antes";
 extra.textContent=r.boardWidth?r.boardWidth+" px · "+r.boardAreaPercent.toLocaleString("es")+" %":"5 partidas";
 cap.append(label,extra);img.alt=label.textContent+" · "+titles[r.name][1];
 img.src=(i?"after/":"before/")+a.device+"-"+a.name+".png";l.href=img.src;l.target="_blank";l.rel="noopener";l.append(img);f.append(cap,l);return f;
 }));
 id("note").textContent=a.name==="insights"?"El informe identifica el intervalo, los ritmos y la posición de la práctica sugerida.":(a.name==="review"?"Controles del tablero. ":"Acción principal. ")+(a.scrollNeeded?"Antes, la barra cubría "+(a.actionBottom-a.visibleEnd)+" px. ":"Antes quedaban "+(a.visibleEnd-a.actionBottom)+" px libres. ")+"Ahora quedan "+(b.visibleEnd-b.actionBottom)+" px libres hasta el límite visible.";
 id("fen").textContent=a.fen||"Informe sin posición activa";
 id("routes").textContent=a.route+" → "+b.route;
}
addEventListener("hashchange",paint);paint();
</script></body></html>`;
await writeFile(dir + "index.html", page);
console.log("Verified 14 matched pairs and 28 PNG dimensions");
