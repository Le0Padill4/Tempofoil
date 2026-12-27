import { createServer } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

// Generate a portable fixture. Never connect to the account database or a browser profile.
const vite = await createServer({
  configFile: false,
  appType: "custom",
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { demos } = await vite.ssrLoadModule("/src/infrastructure/demo.ts");
  const { initial, migrate } = await vite.ssrLoadModule("/src/application/profile.ts");
  const profile = migrate({ ...initial("en"), games: demos() });
  assert.equal(profile.games.length, 5);
  assert.ok(profile.games.every((g) => g.provider === "demo"));
  await mkdir("output", { recursive: true });
  await writeFile("output/tempofoil-demo.json", JSON.stringify(profile, null, 2) + "\n", { mode: 0o600 });
  console.log("Wrote five labeled demo games to output/tempofoil-demo.json");
} finally {
  await vite.close();
}
