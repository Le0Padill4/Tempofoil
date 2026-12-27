# Local review and precision

## Design and release record · 2026-12-27

The game page passes a finished, validated game to the analysis adapter. Importing finished games starts a local analysis queue. The application loads a same-origin classic worker on demand for that queue, manual review or a training opponent. Computer practice uses the same adapter. There is no live provider feed, remote evaluator, paid key or LLM. Each adapter accepts at most one simultaneous operation. The background queue yields to interactive analysis and play. We selected [Stockfish.js 19.0.2](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2) Lite single-thread for its size, independent UCI message interface and lack of dependency on cross-origin isolation. The embedded neural evaluation is smaller than the full native network. Search results will differ from a desktop multi-thread build.

| Preset | Target depth | ms per search | Max lines |
| --- | ---: | ---: | ---: |
| Background | 6 | 100 | 1 |
| Quick | 7 | 150 | 1 |
| Standard | 11 | 650 | 2 |
| Deep | 16 | 2,400 | 3 |

The controls may also lower or raise these targets. The adapter accepts depths 1–22, 25–10,000 ms and 1–3 lines. For a game with N plies the first pass uses at most 2N+1 searches. Each critical decision can add another two and, for a potential fork, one search for the opponent’s defenses. A move time is an engine budget, not a hard wall-clock guarantee. Timeouts clean up an unresponsive worker. The worker uses an 8 MiB hash, plus executable memory, network, stacks, JS and browser overhead. No shared memory is required. There is no measured universal device minimum. WebAssembly and Worker support are required. A weak device can use Quick or a lower depth and one line. Failed analysis is retryable. Lessons remain usable without analysis.

Successful searches are kept in a 512-entry, in-memory LRU keyed by engine and model version, full starting FEN with reversible move history, target depth, line count, time and optional root restriction. An irreversible pawn move or capture trims the preceding history. Each search starts a fresh UCI game so previous hash entries do not contaminate comparisons. Cancel and pause both terminate an active worker. Resume replays cached searches, so especially long reviews can require recomputation after eviction. Completed reviews and bookmarks are in the learner profile. Explored side variations are session-only and included in JSON export. The game page limits these explorations to 100 plies per path.

## Interpretation

* The graph plots every independent position evaluation from White's perspective using a bounded display curve. Selecting a move in notation shows the board immediately **before** it. Arrows and candidate lines refer to this root. Scores shown as decimals are in pawns. Signed M values encode mate distance. Checkmate itself is terminal with distance zero. Positive favors White.
* For each played move compare the best and played moves at the **same root and completed depth**. Reuse exact MultiPV scores where present. Otherwise run a second search restricted to the actual move and use the deepest common depth. Discard upper and lower bounds. A terminal result after a legal move is exact. Never subtract adjacent graph points to grade a move. Adjacent searches can have different depths and horizons.
* Chess.js checks legal continuations, castling, promotion, en passant, mate, stalemate, insufficient material and repetition. Threefold repetition and the 50-move rule are treated as claimed on the final board, allowing archived games to continue past earlier claim opportunities. A drawn or resigned game can stop at a non-terminal board. Its agreed result does not overwrite the board evaluation.
## Classification model `tempofoil-wdl/2`

[Source](../src/domain/classification.ts) · [Stockfish adapter](../src/infrastructure/engine.ts) · [Reference for the ordinary cutoffs](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc)

This is Tempofoil’s independent scoring model. It uses Stockfish’s engine estimates. It does not predict the result of a game between two humans or replicate a proprietary rating model. Existing reports without a `classifier` keep their original assessments until reanalyzed.

* We request `UCI_ShowWDL`. The stored win, draw and loss counts are normalized for White. For the mover use `(wins + draws / 2) / total`, exchanging wins and losses for Black. Forced mate has value 1 for the mating side and 0 for the other. Terminal draws have value 0.5. If WDL is absent use `1 / (1 + exp(−c / 210))` for mover-relative centipawns c.
* Expected loss equals the nonnegative difference between best and played expected scores. The profile also stores this in points out of 100 for prior consumers. Centipawn loss uses a mover-relative difference and is omitted for mate. Equal-depth MultiPV alternatives within 40 centipawns and below 0.02 expected loss are accepted in decision exercises. Other winning mates are accepted. A losing mate must preserve the distance to mate. Repertoire recall remains exact.
* The leading or verified equivalent move is Best. Otherwise the intervals are Excellent below 0.02, Good from 0.02, Inaccuracy from 0.05, Mistake from 0.10 and Blunder from 0.20. The upper end of each band is excluded. Book membership uses an actual normalized position and SAN edge from the opening graph. It gets the primary badge only below 0.05 loss in the absence of a stronger special distinction. An error on a historical line still shows the error.
* A potential loss of at least 0.05, a conflicting restricted score, a forced mating line beyond immediate checkmate, important gaps between lines, top checks or captures, potential sacrifices and candidate forks trigger another search. The second target is two plies deeper, at least depth 8 and at most 22, with at least two candidate lines and double the time budget clamped to 200–10,000 ms. The actual common depth is recorded. At the depth ceiling we accept a repeated depth 22. If no deeper result is obtained for a loss below the ceiling, we withhold the significant grade and the exercise. Results below depth 5 or with conflicting scores are also uncertain. A forced legal move is excluded from accuracy.
* Each special distinction requires a verified search at depth 8 or greater. **Brilliant** requires the top non-pawn sacrifice actually accepted in the principal variation, a deficit of at least two material points through the next own move and a check or forced mating sequence. The player must retain at least 0.48 expected points with the runner-up below 0.85. **Great** requires a top move scoring at least 0.40 with a gap of 0.15 or more above the runner-up. **Tricky** requires a new non-capture fork of two more valuable targets, loss from 0.02 to below 0.10, and a separate search with a gap of at least 0.15 between defensive replies. The best move must not create the same kind of fork. **Miss** requires a concrete forced win or advantage of at least two material points in the examined line, an expected score from 0.90 dropping to at most 0.66 and at least 0.20 loss. These conservative tests can miss some creative ideas. Only one primary classification counts.
* Tactical descriptions use legal replays of the observed principal variations. The material balance covers up to the first six half-moves of the played line. Pawn, knight, bishop, rook and queen values are 1, 3, 3, 5 and 9. A temporary material gain does not guarantee the result. Engine PV length is capped at sixteen plies.
* Accuracy is the rounded mean of `100 × exp(−loss / 18)` over graded decisions for that color using loss in points out of 100. It is absent without a sample. Endgame is estimated from combined non-pawn, non-king material of 20 or less. Otherwise the first 20 plies count as opening for the generic phase breakdown. This measure is independent of exact catalog recognition.

## Reproduction and calibration

Run `BENCH=1 npx vitest run test/engine.test.ts test/analysis.test.ts test/classification.test.ts --reporter=verbose`. Local Stockfish 19 Lite observations with Node 24.14.0 on 2026-12-27 follow. They cover specific tactical extremes, with no claim of population calibration. The tests also distinguish an accepted queen sacrifice and a subsequent rook check in a forced mating line. The fork test uses synthetic distributions to isolate the classification rule.

| Line | White | Black | Decision and depth | Expected loss in points |
| --- | ---: | ---: | --- | ---: |
| 1. f3 e5 2. g4 Qh4# | 41 | 100 | 2.g4 · Blunder · 9 | 40.95 |
| 1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# | 95 | 68 | 3…Nf6 · Blunder · 9 | 52.45 |
| 1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 | 65 | 64 | 4.Qd1 · Miss · 8 | 99.75 |

The first two used depth 7 with a 500 ms search budget. The third used the background setting and produced the retry on the board immediately before Qd1 with Qxf7# as solution.

Run `npx playwright install chromium webkit` followed by `node scripts/engine-browser.mjs`. The isolated review fixture covers the production CSP, startup, practice callback, bookmark, flip, legal variation, annotated PGN reload, pause, resume and cancellation. During integration a local 390 × 844 four-ply sample measured 213 ms cold and 58 ms cached in Chromium 161.0.8219.4 with pointer controls, and 192 ms cold and 19 ms cached in WebKit 27.2 with keyboard activation. The WebKit fixture uses keyboard input because synthetic pointer hit tests intermittently intercepted controls at the HTML element. These figures include automation overhead and do not measure physical phones.

## Corresponding source and attribution

The adapter talks to the unmodified Stockfish 19 Lite WASM program by UCI messages. Stockfish and its contributors are credited in the upstream AUTHORS file. See [upstream notices](https://stockfishchess.org/about/) and [Stockfish.js build instructions](https://github.com/nmrugg/stockfish.js/tree/6ab3d63f7fe06d609b113f1caff2eac039542843). The npm engine package is GPL-3.0. The app's settings link to both `/engine/Copying.txt` and `/engine/source.tar.gz`. Keep those paths available with every binary distribution.

`node scripts/engine-assets.mjs` stages the JS worker (28,360 bytes), WASM (1,845,971 bytes), license and source. The committed `scripts/engine-source.tar.gz` contains the [19.0.2 release source](https://github.com/nmrugg/stockfish.js/commit/6ab3d63f7fe06d609b113f1caff2eac039542843) and the [exact embedded lite network](https://tests.stockfishchess.org/api/nn/nn-61e7af4bb97d.nnue) at `src/nn-61e7af4bb97d.nnue`. The source includes build scripts. Extract on Linux, install Emscripten 6.0.9 and Node, enter the extracted directory, run `npm install --ignore-scripts` then `npm run build-single-lite`. This delivery stages the original npm binaries. It does not claim an independent byte-for-byte rebuild.

| Artifact | SHA-256 |
| --- | --- |
| Worker | 2ecba87750dc4dbd47085c1975610980f0cedba87ebab2e47a91f43ba5c3404c |
| WASM | ee4f115bdb2d32cadf96cada104a05b5ec257d7ad6f57582190b49bc71f096de |
| Source including network | 2c17fe01cea3030f3c136fbee5689fd774a71519fc747fb3b2abe9e0a1b45083 |
| Network | 61e7af4bb97d51eeeb25d322916f86513b5cd3a827ce189c98c6e31946f99e5b |
