# Opening library and line exercises

The [official Lichess A–E source](https://github.com/lichess-org/chess-openings/tree/48a8c0e733facfdc9a3723fe882e51ec28014074) is pinned in [catalog/revision](../catalog/revision). [The five unchanged tables](../catalog/48a8c0e733facfdc9a3723fe882e51ec28014074/) include their [CC0 dedication](../catalog/48a8c0e733facfdc9a3723fe882e51ec28014074/COPYING.txt). The generated index records file hashes and original row numbers. A literal family is the name before its first colon. Equal names and ECO codes can have different move orders.

## Reproduce or update

Use Node 24 from the repository root after `npm ci`. Verification is offline.

```sh
node scripts/eco-build.mjs --check
node scripts/catalog-coverage.mjs --check
npx vitest run test/eco.test.ts test/catalog.test.ts test/explorer.test.ts
```

Run `node scripts/eco-build.mjs` to regenerate the index from the saved tables. Use `--fetch` to retrieve the pinned tables, or `--update <40-character-official-commit>` to import a revision after checking its license. Review all changes on a separate Git branch.

```sh
node scripts/eco-build.mjs --update "$(gh api repos/lichess-org/chess-openings/commits/HEAD --jq .sha)"
node scripts/catalog-engine.mjs
node scripts/catalog-coverage.mjs --resume
node scripts/eco-build.mjs --check
node scripts/catalog-coverage.mjs --check
npm run check
```

Commit reviewed data together. Roll back a dedicated data update with `git revert <update-commit>` and run the two checks again. For a different schema roll back its importer and data together. No player database rewrite is required. A stable ID uses the first 16 hexadecimal digits of SHA-256 of the UCI sequence. In case of duplicates it additionally uses ECO and name, then occurrence. Ordinary name corrections preserve identity. Existing cards retain their FEN, bilingual text and solutions. Removed sequences and changed move orders must be reviewed before explicitly remapping favorites. Never infer identity from a family label.

## Data and teaching

Every source ply is replayed in strict SAN with chess.js. Parent-linked nodes preserve exact prefixes, SAN, UCI and full FEN. A second graph joins paths by board, legal side, castling and capturable en passant. The starting position is included. Continuation counts measure paths in the catalog. They do not estimate popularity, strength or win rate. The [lookup interface](../src/infrastructure/eco.ts) indexes English and Spanish names, ECO, SAN in either notation and UCI. A curated Spanish glossary retains proper names and original identifiers. Difficulty estimates study load from half-moves plus twice the number of forcing moves, with level boundaries at 7 and 17.

The [teaching functions](../src/domain/education.ts) use the actual position, piece geometry, legal recaptures, checks, pawn structure, blocked lines, development and alternative branches. [Pattern rules](../src/domain/catalog-patterns.ts) specialize strategic effects. Geometric pressure may include pinned defenders. The board and engine must still validate tactical exchanges. Content is generated on demand in both languages. These are original rule-based lessons with shared chess concepts, without editorial certification of every variation.

[Offline engine screening](../scripts/catalog-engine.mjs) runs bundled Stockfish 19.0.2 Lite single-thread at depth 10 and verifies score drops of at least 100 centipawns or mate candidates at depth 14. It compares the unrestricted and played-only searches from the same root. We flag newly conceded or missed mate, or at least 155 centipawns and a difference of at least 0.18 in the logistic estimate `1/(1+exp(-cp/210))` from the mover's perspective. Up to four legal principal-variation plies are available at line endings. This is a limited-depth screen. It can miss tactical resources and its recommendations can change at greater depth. These data are separate from full game review. The offline builder resumes raw searches in `output`. The validated engine snapshot is tracked in `catalog/engine.json`.

Guided and recall cards normally ask for the exact next move. For 82 historical prefixes across 99 lines, the source remains visible for analysis but the player trains a safer response at the same position. Later cards return to the original historical path. Applied exercises select one to three decisions according to Elo and prioritize corrections, mates, forcing play and branch recognition. Mate-in-one exercises accept every legal mating move. Twenty one-ply lines have no black decision. Mate endings never gain fictional replies.

## Coverage

[Machine-readable report](catalog-coverage.json) includes a source row, route, bilingual content digests, legal and search checks, correction SAN and exercise plies for each sequence. At an Elo of 1,200, the pinned release has 3,865 sequences, 3,177 full names, 149 literal families, 500 ECO codes, 37,700 half-move occurrences, 8,801 nonempty prefixes, 7,983 positions and 8,192 edges. There are 7,710 eligible line and side pairs. The 90,426 card instances comprise 37,700 guided, 37,700 recall and 15,026 applied decisions. They share positions across variants and modes. Counts are computed from source rows and real lesson returns. `--resume` checkpoints batches of 100 against an input digest. `--check` always runs fresh. Rebuild the report after modifying the teaching code or data.
