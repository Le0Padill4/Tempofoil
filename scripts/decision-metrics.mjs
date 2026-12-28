import { createServer } from "vite";
import { writeFile, readFile } from "node:fs/promises";
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const use = (s) => server.ssrLoadModule("/src/" + s + ".ts");
try {
  const { atlas } = await use("infrastructure/eco");
  const { lesson } = await use("domain/education");
  const { positionKey } = await use("domain/eco");
  const { questionKey, exerciseKey } = await use("domain/courses");
  const positions = new Set(),
    answers = new Set(),
    questions = new Set(),
    cards = new Set();
  let instances = 0,
    corrections = 0,
    sides = 0;
  for (const line of atlas)
    for (const side of ["w", "b"]) {
      const items = lesson(line, side, "puzzle", 1200);
      if (items.length) sides++;
      for (const q of items) {
        instances++;
        if (q.correction) corrections++;
        const fen = positionKey(q.fen);
        positions.add(fen);
        answers.add(JSON.stringify([fen, [...new Set(q.solutions)].sort()]));
        questions.add(questionKey(q));
        cards.add(exerciseKey(q));
      }
    }
  const data =
    JSON.stringify(
      {
        elo: 1200,
        source: atlas.length,
        sides,
        instances,
        corrections,
        positions: positions.size,
        withSolutions: answers.size,
        questions: questions.size,
        cards: cards.size,
      },
      null,
      2,
    ) + "\n";
  console.log(data);
  const path = "docs/decision-counts.json";
  if (process.argv.includes("--check")) {
    if (data !== (await readFile(path, "utf8"))) throw Error("Decision counts changed");
  } else await writeFile(path, data);
} finally {
  await server.close();
}
