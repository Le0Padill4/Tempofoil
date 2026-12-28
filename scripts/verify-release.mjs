import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
const read = (path) => readFileSync(path, "utf8");
const manifest = JSON.parse(read("dist/manifest.webmanifest"));
assert.equal(manifest.display, "standalone");
for (const icon of manifest.icons) assert.ok(readFileSync("dist" + icon.src).length > 0);
const licenses = read("dist/licenses.txt");
const pkg = JSON.parse(read("package.json"));
for (const dep of Object.keys(pkg.dependencies))
  assert.ok(licenses.includes(dep + " " + pkg.dependencies[dep]));
for (const [name, expected] of [
  ["source.tar.gz", "2c17fe01cea3030f3c136fbee5689fd774a71519fc747fb3b2abe9e0a1b45083"],
  ["stockfish-19-lite-single.js", "2ecba87750dc4dbd47085c1975610980f0cedba87ebab2e47a91f43ba5c3404c"],
  ["stockfish-19-lite-single.wasm", "ee4f115bdb2d32cadf96cada104a05b5ec257d7ad6f57582190b49bc71f096de"],
]) {
  assert.equal(
    createHash("sha256")
      .update(readFileSync("dist/engine/" + name))
      .digest("hex"),
    expected,
    name,
  );
}
assert.match(read("dist/engine/Copying.txt"), /GNU GENERAL PUBLIC LICENSE/);
const sw = read("dist/sw.js");
assert.ok(sw.includes("startsWith('/api/')"));
const version = read("dist/index.html").match(
  /<meta name="tempofoil-version" content="(tempofoil-[a-f0-9]{14})">/,
);
assert.ok(
  version && sw.includes('const current="' + version[1] + '"'),
  "Document and worker versions must agree",
);
for (const path of readdirSync("dist/assets")) assert.ok(sw.includes("/assets/" + path));
for (const path of readdirSync("dist", { recursive: true }))
  assert.doesNotMatch(path, /\.sqlite|\.env|\.pem|\.map$/);
for (const dir of ["domain", "application"]) {
  for (const f of readdirSync("src/" + dir).filter((f) => f.endsWith(".ts"))) {
    const body = read("src/" + dir + "/" + f);
    assert.doesNotMatch(body, /from ["'](react|idb|\.\.\/(infrastructure|ui)\/)/);
    if (dir === "domain") assert.doesNotMatch(body, /from ["']\.\.\/application\//);
  }
}
console.log(
  "Verified PWA manifest, cache inventory, release confinement, dependency notices, layer boundaries and engine hashes.",
);
