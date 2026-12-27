// Explicit network opt-in. Uses the production CSP and public API adapters,
// without storing personal data or requiring a Tempofoil account.
import { once } from "node:events";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { chromium } from "@playwright/test";
import { build } from "vite";
import { createApp } from "../server/index.mjs";

const dist = await mkdtemp(join(tmpdir(), "tempofoil-cors-"));
const server = createApp({ dist, dataDir: ":memory:" });
let browser;
try {
  await build({
    configFile: false,
    logLevel: "error",
    build: {
      outDir: dist,
      emptyOutDir: false,
      target: "es2022",
      lib: { entry: "src/infrastructure/providers.ts", formats: ["es"], fileName: () => "providers.js" },
    },
  });
  await writeFile(
    join(dist, "index.html"),
    '<title>Public game smoke test</title><script type="module" src="/run.js"></script><output></output>',
  );
  await writeFile(
    join(dist, "run.js"),
    `
 import {importGames} from './providers.js'
 const results=[]
 for(const [provider,user] of [['chess.com','erik'],['lichess','thibault']]){
   const start=performance.now()
   try{
     const report=await importGames(provider,user,{limit:3})
     results.push({provider,count:report.games.length,ms:Math.round(performance.now()-start),issues:report.issues})
   }catch(e){results.push({provider,error:e.message})}
 }
 document.querySelector('output').textContent=JSON.stringify(results)
 `,
  );
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  const output = await page.locator("output:not(:empty)").textContent({ timeout: 120000 });
  const results = JSON.parse(output);
  console.log(browser.version(), results);
  for (const r of results) assert.ok(r.count > 0, `${r.provider} failed`);
} finally {
  await browser?.close();
  server.close();
  await rm(dist, { recursive: true, force: true });
}
