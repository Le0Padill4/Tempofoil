// Build a separate, device-only deployment. Neither local account files nor project sources go to the host.
import { cpSync, mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { build } from "vite";
const output = resolve("output");
mkdirSync(output, { recursive: true });
const stage = mkdtempSync(join(output, "phone-"));
const deploy = join(stage, "deploy");
const dist = join(stage, "dist");
process.env.VITE_DEVICE_DEMO = "1";
process.env.VITE_DIRECT_IMPORT = "0";
await build({ build: { outDir: dist } });
for (const entry of ["package.json", "node_modules", "scripts", "src"])
  symlinkSync(resolve(entry), join(stage, entry));
for (const script of ["scripts/offline.mjs", "scripts/verify-release.mjs"]) {
  execFileSync(process.execPath, [resolve(script)], { cwd: stage, stdio: "inherit" });
}
mkdirSync(join(deploy, "api"), { recursive: true });
mkdirSync(join(deploy, "server"));
cpSync(dist, join(deploy, "public"), { recursive: true });
for (const file of ["vercel-archive.mjs", "archives.mjs", "http-error.mjs"])
  cpSync(join("server", file), join(deploy, "server", file));
writeFileSync(join(deploy, "api/archive.js"), 'export {default} from "../server/vercel-archive.mjs";\n');
writeFileSync(
  join(deploy, "package.json"),
  JSON.stringify({ private: true, type: "module", engines: { node: "24.x" } }),
);
writeFileSync(join(deploy, "public/robots.txt"), "User-agent: *\nDisallow: /\n");
cpSync("scripts/vercel-demo.json", join(deploy, "vercel.json"));
console.log("Deploy this directory only", deploy);
