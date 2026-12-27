# Tempofoil • delivery log

- [x] Inspect workspace, preserve mirror, allocate a dedicated repo and workstreams.
- [x] Research alternatives and validate core platform choices. Track provider restrictions separately.
- [x] First offline board, annotated practical curriculum and position reviews.
- [x] Official imports and private account sync. Local analysis and source-linked drills.
- [x] Responsive bilingual experience, accessible board, progress, repertoire and export.
- [x] QA, independent review, fix and retest. Package local demo, documentation and evidence.

## ADR 1 — local computation
A Vite React SPA works from the cache, needs no rendering server and can keep PGN, study and CPU use in the browser. Domain functions take serializable inputs. A small optional Node 24 service serves built assets and account snapshots. This avoids mandatory cloud credentials and eliminates vendor quotas for local study. It makes backup, update and storage handling important.

## ADR 2 — evidence before coaching
Only import completed results. A book choice is a study preference. Engine mistakes need a comparable evaluation and a legal alternative. Group memory by legal position rather than move number. Use independently licensed data, write the teaching text in house and show denominators. Do not infer rating.

## ADR 3 — scope of release
Use a loopback build, no external distribution, analytics, LLM or payment. Delegate market research, engine/ECO and providers/accounts in parallel, then UI and independent QA. Keep tests and acceptance evidence under version control.

## ADR 4 — decisions after testing
Direct provider requests failed in the production browser test. The default server now reconstructs a limited set of archive queries, discards cookies and rejects redirects. Both live imports then worked. The opening explorer returned HTTP 401, so common replies come from a dated, reproducible sample of the public Lichess database. No login dependency is hidden in the workout.

A local compare-and-swap transaction guards separate browser tabs. An explicit account upload or download transfers snapshots to avoid silently replacing progress. The production service worker precaches lesson resources, excludes APIs and caches the engine after the first use. A failed build of the worker led to an additional JavaScript syntax gate and an offline cold reload regression.

## Release checkpoint · 2026-12-27

The repository now contains the application, server, source and notices for the engine, fixtures, browser and domain tests, CI definition and [acceptance evidence](acceptance.md). A clean archive at 7bc7bd4 installed, built and passed the local checks. A separate opt-in run covered both public providers and all study tablebase partitions. Raw results and distinctions between runs are in [the test record](evidence/checks.txt).

## ADR 5 — retention and recovery

Explicit actions control destructive changes. Reject duplicate line IDs on restore. Warn before discarding unsaved repertoire edits, removing example games or replacing evidence with an analysis that cannot support existing drills. Guided revisits preserve existing recall dates. Keep bounded JSON and gzip restoration, and label an oversized raw export as rescue-only. Prefer recoverable conflicts over automatic merging of two learners' data.

## Remaining external validation

- [ ] Authorize and review any intended hosting or distribution, provider terms and access control.
- [ ] Test on physical iOS and Android devices, including screen readers and real device transfer.
- [ ] Verify the remote CI run, load and production operations in the authorized environment.
