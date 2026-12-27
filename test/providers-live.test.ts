import { expect, it } from "vitest";
import { importGames } from "../src/infrastructure/providers";

// Explicit opt-in only. No public game or player data enters the repository.
it.runIf(process.env.PUBLIC_SMOKE === "1")(
  "official completed public samples",
  async () => {
    for (const [provider, name] of [
      ["chess.com", "erik"],
      ["lichess", "thibault"],
    ] as const) {
      const started = performance.now();
      const result = await importGames(provider, name, { limit: 3 });
      console.log({
        provider,
        count: result.games.length,
        issues: result.issues,
        skipped: result.skipped,
        ms: Math.round(performance.now() - started),
      });
      expect(result.games.length).toBeGreaterThan(0);
      for (const game of result.games) {
        expect(game.provider).toBe(provider);
        expect(game.moves.length).toBeGreaterThan(0);
        expect((game.color === "w" ? game.white : game.black).toLowerCase()).toBe(name);
        expect(game.date).toBeGreaterThan(0);
      }
    }
  },
  90000,
);
