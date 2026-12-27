# License and attribution inventory

[Stockfish GPL-3.0](notices/Stockfish-GPL-3.0.txt) · [Corresponding source including neural network](../scripts/engine-source.tar.gz) · [Build instructions](engine.md)

The original Tempofoil code, board, piece drawings, move badges, logo, design, explanations and synthetic examples are visible as source. The author retains rights to the original work and has not selected a separate open-source license for it. Third-party material keeps its own terms. Provider names identify sources. There is no affiliation, endorsement or provider authentication.

The production build includes full runtime package notices at [licenses.txt](notices/dependencies.txt) and serves them at `/licenses.txt`. In a source-only checkout, run `npm ci && npm run build` to generate that file. [Notice generation](../scripts/offline.mjs) copies the installed license files, including the two runtime transitive packages. [Release verification](../scripts/verify-release.mjs) checks the direct package versions, engine license and engine file hashes.

| Component | Pinned release | Terms and use |
| --- | --- | --- |
| [React](https://github.com/facebook/react), react-dom, scheduler | 19.3.1, 19.3.1, 0.28.0 | MIT. Client rendering. |
| [chess.js](https://github.com/jhlywa/chess.js) | 1.4.0 | BSD-2-Clause. Rules, SAN and legal replay. |
| [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) and @open-spaced-repetition/srs-kit | 6.0.1 and 1.0.1 | MIT and BSD-3-Clause. Scheduling. |
| [idb](https://github.com/jakearchibald/idb) | 8.0.4 | ISC. IndexedDB adapter. |
| [Zod](https://github.com/colinhacks/zod) | 4.6.7 | MIT. Validation. |
| [Lucide React](https://lucide.dev/license) | 1.96.0 | ISC with the upstream MIT attribution for Feather-derived icons. |
| [DM Sans](https://fontsource.org/fonts/dm-sans) and [Manrope](https://fontsource.org/fonts/manrope) | Fontsource variable 6.0.0 | SIL OFL 1.1. Fonts served locally, copyright notices included. |
| [Stockfish.js](https://github.com/nmrugg/stockfish.js/tree/6ab3d63f7fe06d609b113f1caff2eac039542843) Lite single | 19.0.2 | GPLv3. Unmodified worker and embedded NNUE, engine copyright holders listed in the source. [License](notices/Stockfish-GPL-3.0.txt), [corresponding source](../scripts/engine-source.tar.gz), [hashes and build instructions](engine.md). |
| [Lichess opening data](eco.md) | 48a8c0e733fa | CC0. Strictly replayed canonical reference rows. |
| [Lichess standard database](curriculum.md) | November 2026 prefix | CC0. Aggregated move frequencies and links to sample games. |
| [Syzygy verification](exercises.md) | 2026-12-27 | Original study positions, public tablebase queries used to verify outcomes. No tablebase files bundled. |

Stockfish runs as a separate UCI command-driven program in a worker. Always keep the exact source archive including network and build scripts, the GPL text and the credits available with the corresponding JS and WASM. The release serves them at `/engine/source.tar.gz` and `/engine/Copying.txt`. Do not remove the source when redistributing a build. Before any external release, review the intended licensing of the combined distribution, obligations for modifications, third-party notices, naming and [provider agreements](providers.md). A local packaging check does not confer legal clearance.

No live player archives, personal accounts, private notes, production database, hosted services or analytics identifiers are part of the package. User imports remain subject to their own permissions. The [lockfile](../package-lock.json) also inventories development tools and type-only dependencies. Node, npm, test browsers and development dependencies are installed separately and are not shipped as runtime executables.
