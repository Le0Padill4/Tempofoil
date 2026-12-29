import { createServer } from "vite";
import { Chess } from "chess.js";
import assert from "node:assert/strict";
// Explicit read-only smoke check using the same public sources as providers-live.test.ts.
// Never write returned games, identifiers or PGNs to the repository or test artifacts.
assert.equal(process.env.PUBLIC_SMOKE, "1");
const vite = await createServer({
  configFile: false,
  appType: "custom",
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { importGames } = await vite.ssrLoadModule("/src/infrastructure/providers.ts");
  for (const [provider, sample] of [
    ["chess.com", "erik"],
    ["lichess", "thibault"],
  ]) {
    const at = Date.now();
    try {
      const { games, incomplete, skipped } = await importGames(provider, sample, {
        limit: 100,
        signal: AbortSignal.timeout(90000),
      });
      let correct = 0;
      for (const game of games) {
        const board = new Chess(game.fen);
        for (const move of game.moves) board.move(move, { strict: true });
        if ((game.color === "w" ? game.white : game.black).toLowerCase() === sample && game.result !== "*")
          correct++;
      }
      console.log({
        provider,
        count: games.length,
        unique: new Set(games.map((g) => g.id)).size,
        correct,
        incomplete,
        skipped,
        elapsedMs: Date.now() - at,
      });
      assert.equal(correct, games.length);
      assert.ok(games.length > 0);
      assert.equal(new Set(games.map((g) => g.id)).size, games.length);
    } catch (error) {
      console.log(provider, error.name);
      process.exitCode = 1;
    }
  }
} finally {
  await vite.close();
}
