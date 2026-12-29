import { readFileSync } from "node:fs";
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

// Read the existing validation report once during the build. Opening cards
// need three counts, not a download of the lessons, moves or engine.
function lessonSizes() {
  const file = new URL("./docs/personal/coverage.json", import.meta.url);
  const coverage = JSON.parse(readFileSync(file, "utf8")) as {
    rows: { id: string; plies: number; practiceWhite: number; practiceBlack: number }[];
  };
  return Object.fromEntries(coverage.rows.map((r) => [r.id, [r.plies, r.practiceWhite, r.practiceBlack]]));
}

export default defineConfig({
  plugins: [
    {
      name: "study-byte-transport",
      configureServer({ middlewares }) {
        // A study pack is a digest-verified binary asset. Dev middleware otherwise
        // advertises Content-Encoding: gzip and browsers inflate before verification.
        middlewares.use((req, res, next) => {
          const path = req.url?.match(/^\/study\/(\d{1,5})\.gz(?:\?|$)/);
          if (!path || (req.method !== "GET" && req.method !== "HEAD")) return next();
          try {
            const pack = readFileSync(new URL("./public/study/" + path[1] + ".gz", import.meta.url));
            res.setHeader("Content-Type", "application/gzip");
            res.setHeader("Content-Length", pack.length);
            res.end(req.method === "HEAD" ? undefined : pack);
          } catch {
            res.statusCode = 404;
            res.end();
          }
        });
      },
    },
  ],
  define: {
    __LESSON_SIZES__: JSON.stringify(lessonSizes()),
    __COURSE_SCORES__: JSON.stringify(courseScores()),
  },
  server: {
    fs: { deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/data/**", "**/*.sqlite*"] },
    proxy: { "/api": "http://127.0.0.1:4173" },
  },
  build: { assetsInlineLimit: 0, target: "es2022", chunkSizeWarningLimit: 900 },
  test: { include: ["test/**/*.test.{ts,mjs}"], testTimeout: 30000 },
});
