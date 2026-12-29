// Test historical services on loopback with a temporary build and a private
// in-memory database. Keep them out of the normal PWA and its offline cache.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { build } from "vite";
import { createApp } from "../server/index.mjs";

if (process.env.VITE_ARCHIVE_SERVICES !== "1" || !process.env.PORT)
  throw Error("Use the archive Playwright project");
const dir = mkdtempSync(join(tmpdir(), "tempofoil-archive-test-"));
const dist = join(dir, "dist");
process.once("exit", () => rmSync(dir, { recursive: true, force: true }));
for (const signal of ["SIGTERM", "SIGINT"]) process.once(signal, () => process.exit(0));

await build({ logLevel: "error", build: { outDir: dist, emptyOutDir: false } });
mkdirSync(join(dir, "scripts"));
for (const file of ["scripts/offline.mjs", "package.json"]) copyFileSync(file, join(dir, file));
symlinkSync(resolve("node_modules"), join(dir, "node_modules"), "junction");
execFileSync(process.execPath, ["scripts/offline.mjs"], { cwd: dir });
createApp({ archiveServices: true, dist, dataDir: ":memory:" }).listen(Number(process.env.PORT), "127.0.0.1");
