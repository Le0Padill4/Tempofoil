import { defineConfig } from "vitest/config";
import { courses, replay } from "./src/domain/courses.ts";
import { positionKey } from "./src/domain/eco.ts";
import { through } from "./src/infrastructure/eco.ts";
import { bookEstimate } from "./src/application/lessonPath.ts";

// Bundle only the few board scores needed by the lightweight starter courses.
// Catalog changes rebuild these automatically, without bundling the whole index.
function courseScores() {
  const result: Record<string, number> = {};
  for (const course of courses) {
    for (const move of replay(course.moves)) {
      for (const fen of [move.before, move.after]) {
        const key = positionKey(fen);
        if (key in result) continue;
        const cp = bookEstimate(fen, through(fen)[0]);
        if (cp !== undefined) result[key] = cp;
      }
    }
  }
  return result;
}

export default defineConfig({
  define: { __COURSE_SCORES__: JSON.stringify(courseScores()) },
  server: {
    fs: { deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/data/**", "**/*.sqlite*"] },
    proxy: { "/api": "http://127.0.0.1:4173" },
  },
  build: { assetsInlineLimit: 0, target: "es2022", chunkSizeWarningLimit: 900 },
  test: { include: ["test/**/*.test.{ts,mjs}"], testTimeout: 30000 },
});
