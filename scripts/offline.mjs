import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const pkg = JSON.parse(readFileSync("package.json"));
const parts = [
  "Tempofoil. Original teaching text, vector chess set and board.",
  "ECO data — https://github.com/lichess-org/chess-openings (CC0)",
  "Frequencies — https://database.lichess.org (CC0), standard 2026-11, prefix sample.",
  "Master statistics and references — Lichess Broadcasts, https://database.lichess.org/#broadcast · CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/ · selection and aggregates by Tempofoil under the same licence.",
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
writeFileSync("dist/offline-inventory.txt", JSON.stringify(urls));
urls.push("/offline-inventory.txt");
// The document and worker must identify the very same build, even when
// the offline step is run twice without another Vite build.
const page = readFileSync("dist/index.html", "utf8").replace(
  /<meta name="tempofoil-version" content="tempofoil-[a-f0-9]{14}">\n?/g,
  "",
);
const hash = createHash("sha256");
for (const f of urls) hash.update(f).update(f === "/index.html" ? page : readFileSync("dist" + f));
hash.update(readFileSync("scripts/offline.mjs"));
const integrity = Object.fromEntries(
  urls
    .filter((file) => file !== "/index.html")
    .map((file) => [
      file,
      "sha256-" +
        createHash("sha256")
          .update(readFileSync("dist" + file))
          .digest("base64"),
    ]),
);
const version = "tempofoil-" + hash.digest("hex").slice(0, 14);
writeFileSync(
  "dist/index.html",
  page.replace("</head>", '<meta name="tempofoil-version" content="' + version + '">\n</head>'),
);
writeFileSync(
  "dist/sw.js",
  `
const current=${JSON.stringify(version)}
const urls=${JSON.stringify(urls)}
const integrity=${JSON.stringify(integrity)}
const engineCache='tempofoil-stockfish-19-lite-single'
const enginePath='/engine/stockfish-19-lite-single.'
async function restoreMissing(cache) {
 const saved=new Set((await cache.keys()).map(req=>new URL(req.url).pathname))
 const missing=urls.filter(path=>!saved.has(path))
 if(!missing.length)return
 const html=await fetch('/index.html',{cache:'no-store',redirect:'error'})
 if(!html.ok||!(await html.clone().text()).includes('name="tempofoil-version" content="'+current+'"'))throw Error('Release changed')
 const files=missing.filter(path=>path!=='/index.html').map(path=>new Request(path,{cache:'no-store',integrity:integrity[path],redirect:'error'}))
 if(files.length)await cache.addAll(files)
 if(missing.includes('/index.html'))await cache.put('/index.html',html)
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(current)
 try{
   await restoreMissing(cache)
 }catch(error){
   // Do not evict the working release if a download is interrupted.
   if(!(await cache.match('/index.html')))await caches.delete(current)
   throw error
 }
})()))
self.addEventListener('message',event=>{
 if(event.data?.type==='TEMPOFOIL_REPAIR'&&event.data.version===current&&event.ports[0]){
   event.waitUntil(caches.open(current).then(restoreMissing).then(()=>event.ports[0].postMessage(true),()=>event.ports[0].postMessage(false)))
 }
 if(event.data?.type==='TEMPOFOIL_VERSION')event.ports[0]?.postMessage(current)
 if(event.data?.type==='TEMPOFOIL_ACTIVATE'&&event.data.version===current)event.waitUntil(self.skipWaiting())
})
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const previous=(await caches.keys()).filter(key=>/^tempofoil-[a-f0-9]{14}$/.test(key)&&key!==current)
 const engines=await caches.open(engineCache)
 // Older releases stored the lazy engine in the app cache. Move only
 // these versioned resources so a lesson stays playable offline.
 for(const suffix of ['js','wasm']){
   const path=enginePath+suffix
   if(await engines.match(path))continue
   const saved=await caches.match(path)
   if(saved)await engines.put(path,saved).catch(()=>{})
 }
 // Other tabs may still request a lazy chunk referenced by the old HTML.
 const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true})
 if(tabs.length>1)previous.pop()
 await Promise.all(previous.map(key=>caches.delete(key)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 const u=new URL(req.url)
 if(u.origin!==location.origin||req.method!=='GET'||u.pathname.startsWith('/api/'))return
 const path=req.mode==='navigate'&&u.pathname==='/'?'/index.html':u.pathname
 if(path==='/index.html'&&u.searchParams.has('tempofoil-update'))return
 if(path.startsWith(enginePath)&&u.searchParams.has('offline-verify'))return
 const engine=path.startsWith(enginePath)
 if(!engine&&!urls.includes(path)){
   if(path.startsWith('/assets/'))event.respondWith(caches.match(path).then(hit=>hit||fetch(req)))
   return
 }
 event.respondWith((async()=>{
 const cache=await caches.open(engine?engineCache:current)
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
