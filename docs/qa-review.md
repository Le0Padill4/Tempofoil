# Independent QA and browser measurements

Review date 2026-12-27. A second agent examined the app shell, storage and scheduling, account and archive service, importers, curriculum, and analysis implementation written by the other contributors. The same reviewer authored the repertoire editor, so the editor observations below are self-tests. This is a scoped engineering review. Production hosting, external penetration testing and formal WCAG conformance remain unverified.

## Findings and retests

| Priority | Original observation | Resolution and check |
|---|---|---|
| High | In two tabs an obsolete tab confirmed a local erase even though the IndexedDB revision check rejected the transaction. This could leave information behind on a shared device. | The shell now awaits a durable write before replacing state and announcing success. The production build passed the two-tab regression. The first tab saved 15 minutes, the stale delete produced a warning without success, reload retained 15, and a fresh erase returned to 5 after reload. |
| High | A full incremental provider window could silently skip games by advancing its cursor. | Provider code requests an extra record on incremental updates, marks overflow incomplete and preserves the cursor. Fixture tests passed. Very old correspondence games and a window too large for the configured limit may still require manual PGN import. |
| High | Restored analysis could supply a first move illegal on the displayed board. Some invalid custom start positions passed parsing. | Reviewed mainline replay against the saved PGN, strict SAN and UCI agreement on interactive candidates, answer membership, and updated king checks. Import, profile and analysis tests passed. Treat backups as personal trusted files. Validation cannot authenticate arbitrary edited scores or prove every continuation in an edited PV. |
| Medium | A fractional URL move number could select a nonexistent analysis entry. | The view now checks for integers. Production Chromium rendered review after reload with four malformed or out-of-range indices. |
| Medium | Shared opening prefixes yielded repeated branch prompts. A drill from an imported game could display a different course move order. | The branch test now checks distinct legal decisions within each family. Source-based practice suppresses the course prefix. The benchmark checked linkage to the actual source game and ply. |
| Medium | Reports combined different public users and examples. Removing lines could retain obsolete exercises. | The shell scopes reports to the current provider and username plus personal PGN, uses demos as fallback and filters stale memory when lines or games change. Checked by code review. A local learner's study history remains shared across their public profile selections. |
| Medium | The production CSP blocked inline font assets. Chrome ignored the invalid username pattern. Decorative ranks interfered with accessible name checks. | The build emits separate font files and the pattern now rejects a space. The production smoke found no CSP or invalid pattern errors on the tested path. In the editor the full axe scan was clean after moving decorative labels to CSS. |
| Low | Offline attributions omitted a transitive scheduling package. | Confirmed the offline script includes `@open-spaced-repetition/srs-kit`. |

The account service uses parameterized SQLite statements, salted scrypt password verification, session digests, HttpOnly SameSite cookies, bounded JSON, request origin checks and revision-conditional writes scoped to the account. Account tests include user isolation and removal. Upload and restore are explicit whole-snapshot operations. Signing out leaves local guest storage intact. Account storage and the public archive relay require a trusted host. Check HTTPS cookie mode and proxy rate limits before exposing it. In-process limits use the socket peer and can pool clients behind a proxy. The relay rebuilds provider paths, refuses redirects and bounds responses. Provider observations from other contributors are separate in [provider notes](providers.md).

No known unresolved high or critical data-integrity or security issue emerged in this scope after fixes. This does not rule out undiscovered defects.

## Reproduce

Use the repository's Node and dependency setup and installed Playwright Chromium. The integrity smoke needs a fresh application build. It uses a temporary loopback server, in-memory account database and disposable browser profile. The benchmark builds a separate component harness into a temporary directory. Both avoid public provider requests and existing browser data.

```sh
npm run build
node test/performance-integrity.mjs
node test/performance.mjs
npx vitest run test/account.test.mjs test/providers.test.ts test/import.test.ts test/learning.test.ts test/profile.test.ts test/analysis.test.ts test/eco-library.test.ts test/engine.test.ts test/import-insights.test.ts
npm audit --audit-level=high
```

The targeted run passed 47 tests across nine files. The dependency audit reported zero known vulnerabilities at run time. Node printed its experimental SQLite warning. Separate local editor checks covered saving and reloading, branching, annotations, deletion and undo, PGN import and download, plus Spanish layout and axe checks at 320, 375, 768 and 1366 CSS pixels. Those spot checks do not cover physical device ergonomics, VoiceOver or TalkBack.

## Measured browser work

Apple M4, macOS arm64, Node 24.14.0 and headless Chromium 161.0.8219.4 at 390 × 844 CSS pixels. One run per scenario, rounded milliseconds. Each archive used ten deterministic legal trajectories with distinct headers, 60 plies per game. The synthetic repeat structure makes this a reproducible regression case with limited diversity. The worker figure includes startup and message transfer. Ranking includes report construction and opening identification. Reopen includes IndexedDB read and validation. All counts survived a duplicate merge, save, stale-write rejection and reload.

| Games | Plies | Bytes | CPU setting | Worker import | Duplicate merge | Reports + rank | Write | Reopen | Final page JS heap |
|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| 100 | 6,000 | 35,058 | normal | 208 | <1 | 128 | 1 | 196 | 11 MiB |
| 500 | 30,000 | 176,178 | normal | 946 | <1 | 616 | 2 | 949 | 11 MiB |
| 100 | 6,000 | 35,058 | 4× renderer slowdown | 214 | 1 | 485 | 3 | 812 | 11 MiB |

Each case also ran the local Stockfish WASM worker on the synthetic completed game `1. f3 e5 2. g4 Qh4#`. Quick mode reached depth 7 and reported 43.7 points of loss on the [bounded advantage index](engine.md) for White's second move. A second call returned an identical cached result. The original analysis generated a drill linked to that move. After a miss, JSON save/restore and advancing the test clock 61 seconds, the drill returned. A clean retry yielded ten XP on the same card with two reviews. A separate Deep search of a 60-ply game was interrupted after 60 ms. The restarted engine produced two candidate lines.

| Games and CPU setting | Quick (ms) | Cached (ms) | Abort rejection (ms) | Restart + two lines (ms) |
|---|---:|---:|---:|---:|
| 100 normal | 91 | 2 | <1 | 49 |
| 500 normal | 74 | 2 | <1 | 42 |
| 100 at 4× | 89 | 7 | 1 | 51 |

These are component timings. They exclude full application render, network history downloads and long archive engine analysis. DevTools throttling targets the renderer and may leave workers near native speed. The final page JS heap excludes worker and WASM memory and does not capture peaks. Cancellation measures caller feedback only. The benchmark provides no battery, sustained-load or physical low-end phone measurements.

The most visible scaling risk is synchronous report creation and replay on reopen. Memoization avoids rebuilding reports for unrelated renders. A large import still incurs substantial work. Before raising limits, measure diverse annotated archives on physical devices and consider incremental report indexes and off-thread validation.

## Follow-up review before packaging

An additional reviewer reproduced a shallow reanalysis removing saved drills, duplicate branch identifiers merging on edits, successful guided practice shortening a known card's interval and a draft being lost on in-app navigation. The release now asks before replacing incomplete evidence, rejects duplicate identifiers, preserves existing memory for assisted successes and guards dirty editor navigation. See `test/learner.test.ts`, `test/profile.test.ts`, `test/learning.test.ts` and `e2e/repertoire-guard.spec.ts`. Cancellation of Back or Forward restores the editor URL and may replace the traversed history entry. Normal cancelled links do not change history.

A generated 420-game profile with long comments (53,459,262 bytes) compressed to 135,618 bytes and restored all 420 games in an isolated Node test. The unusual compression ratio reflects repetitive synthetic comments. The [storage adapter](../src/infrastructure/storage.ts) also reads older recovery envelopes. The file and expanded-data guards in `test/backup.test.ts` use smaller injected budgets for speed. Raw rescue-only downloads are labeled and destructive operations warn if the local profile exceeds the normal file budget.

A localization change invalidated the route-title assertions in the Chromium layout sweep. English and Spanish page titles now have explicit assertions. The [fresh clean build](evidence/checks.txt) passed all 13 scripted Chromium tests including the added draft navigation guard, and all eight WebKit probes. This summary supplements the earlier targeted run.
