import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const pkg = JSON.parse(readFileSync("package.json"));
const parts = [
  "Tempofoil. Original teaching text, vector chess set and board.",
  "ECO data — https://github.com/lichess-org/chess-openings (CC0)",
  "Frequencies — https://database.lichess.org (CC0), standard 2026-11, prefix sample.",
  "Stockfish.js 19.0.2 Lite Single — Stockfish authors and Nathan Rugg, GPLv3. See /engine/Copying.txt and /engine/source.tar.gz on this server.",
];
for (const name of [...Object.keys(pkg.dependencies), "scheduler", "@open-spaced-repetition/srs-kit"]) {
  const path = "node_modules/" + name + "/";
  const file = readdirSync(path).find((v) => /^licen[sc]e(\..*)?$/i.test(v));
  if (!file) throw Error(name);
  parts.push(
    name +
      " " +
      JSON.parse(readFileSync(path + "package.json")).version +
      "\n" +
      readFileSync(path + file, "utf8"),
  );
}
writeFileSync("dist/licenses.txt", parts.join("\n\n"));
const urls = [
  "/index.html",
  "/192.png",
  "/512.png",
  "/icon.svg",
  "/manifest.webmanifest",
  "/licenses.txt",
  ...readdirSync("dist/assets").map((s) => "/assets/" + s),
];
const hash = createHash("sha256");
for (const f of urls) hash.update(f).update(readFileSync("dist" + f));
hash.update(readFileSync("scripts/offline.mjs"));
const version = "tempofoil-" + hash.digest("hex").slice(0, 14);
writeFileSync(
  "dist/sw.js",
  `
const current=${JSON.stringify(version)}
const urls=${JSON.stringify(urls)}
self.addEventListener('install',event=>event.waitUntil(caches.open(current).then(c=>c.addAll(urls))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('tempofoil-')&&key!==current)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 const u=new URL(req.url)
 if(u.origin!==location.origin||req.method!=='GET'||u.pathname.startsWith('/api/'))return
 const path=req.mode==='navigate'&&u.pathname==='/'?'/index.html':u.pathname
 const engine=path.startsWith('/engine/stockfish-19-lite-single.')
 if(!engine&&!urls.includes(path))return
 event.respondWith((async()=>{
 const cache=await caches.open(current)
 const hit=await cache.match(path)
 if(hit)return hit
 const r=await fetch(req)
 if(engine&&r.ok&&r.status===200)await cache.put(path,r.clone()).catch(()=>{})
 return r
 })())
})
`,
);
console.log(version, urls.length, "offline resources");
