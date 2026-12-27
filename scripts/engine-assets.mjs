import { copyFile, mkdir, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const src = join(root, "node_modules/stockfish");
const out = join(root, "public/engine");
const version = JSON.parse(await readFile(join(src, "package.json"), "utf8")).version;
if (version !== "19.0.2")
  throw Error("Update corresponding source and engine version before changing Stockfish.");
const archive = join(root, "scripts/engine-source.tar.gz");
const hash = createHash("sha256")
  .update(await readFile(archive))
  .digest("hex");
if (hash !== "2c17fe01cea3030f3c136fbee5689fd774a71519fc747fb3b2abe9e0a1b45083") {
  throw Error("Unexpected Stockfish source checksum.");
}
await mkdir(out, { recursive: true });
await copyFile(join(src, "Copying.txt"), join(out, "Copying.txt"));
await copyFile(archive, join(out, "source.tar.gz"));
for (const ext of ["js", "wasm"]) {
  const file = "stockfish-19-lite-single." + ext;
  await copyFile(join(src, "bin", file), join(out, file));
}
