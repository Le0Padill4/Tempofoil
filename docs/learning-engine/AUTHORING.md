# Writing educational content

Content lives in `src/content/pedagogy/`. Types are in `src/domain/pedagogy/{curriculum,concept,opening}.ts`. The rules below are enforced by `src/domain/pedagogy/quality.ts` and `scripts/pedagogy/verify.mjs`.

## Tools (Node 24, from the repository root)

| Command | Use |
| --- | --- |
| `node scripts/pedagogy/board.mjs "<fen or SAN from move 1>" [SAN...] --engine` | See the board, legal moves, and Stockfish 19 or tablebase output |
| `node scripts/pedagogy/lichess.mjs <theme> [count] [easiest\|easier\|normal\|harder]` | CC0 puzzles with a known unique solution. Pick good ones and set `source: "lichess:<id>"` |
| `node scripts/pedagogy/verify.mjs academy <module>` | Verify and store evidence. Results are cached, so run it often |
| `node scripts/pedagogy/verify.mjs openings [core\|extended]` | Same for opening profiles |
| `node scripts/pedagogy/verify.mjs concepts` | Same for concepts |

## Rules

1. Every sentence about a position must be true on that board. Name real pieces and squares. Check with `board.mjs`. Never call a move "best", "winning" or "forced" unless the engine, the tablebase or the legal moves show it.
2. Write original text. Do not copy lessons, courses or book prose.
3. Both languages are complete. Spanish is Latin American neutral, informal "tú", natural and not a literal translation. English is plain and short. The main reader is a Spanish speaker rated about 1200.
4. SAN uses English piece letters in data for both languages (`Nf3`, never `Cf3`). The display layer localizes it. Use Black moves as `…d5` in prose.
5. One idea per sentence. Explain a term the first time it appears in the lesson.
6. The prompt asks a question and never contains the answer. `idea` is the first hint: it points at the concept and never names the destination square or the move.
7. `explanation` says why the solution works on this board and, when useful, why the tempting alternative fails.
8. Tactical positions have one solution. When other sound moves exist, state the narrower goal in the prompt ("improve the knight", "keep the opposition") and set `unique: false`.
9. Never ask for knowledge that neither this lesson nor its prerequisites taught.
10. Order: `examples` (fully explained), `demonstration` (the student plays along), `guided`, `independent` (at least two), `assessment`, `transfer` (the same idea in a different looking position or phase). Do not reuse an explained position in a later stage.
11. For answers that are not moves use `squares` with a machine `rule`, or `options`. Give a `verdict` rule whenever an option claims who stands better, wins or draws.
12. Fix the content when the verifier complains. Do not hide a problem with `unique: false` or `mistakes`.

Each lesson needs at least one example, one demonstration, one guided, two independent, one assessment and one transfer exercise. Vary positions, sides to move and wording. Ids are `<lesson id>/<short name>`. Lesson ids start with the module name.
