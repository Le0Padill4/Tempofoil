# Public histories and PGN

> Para la edición personal actual, consulta [sincronización, análisis por etapas y límites](review/README.md) y [métricas de rendimiento](review/performance.md). El texto que sigue documenta la versión anterior.

## 1.4 review build

The guest, PGN and public import paths work without credentials. During onboarding choose Import from Chess.com, Lichess or Paste PGN. Returning users can jump from Games to the import form below their history. Every monthly Chess.com archive is sorted by the supplied end time before limiting the eligible sample. A test deliberately reverses the input order across two archives. It checks the exact 100 retained PGNs out of 102, the player's 64 king-pawn decisions and the 64 Sicilian replies. The corresponding [release evidence](V14-QA-REPORT.md) separates fixtures and live results.

Chess.com sign-in needs approved application access. Public import makes no identity claim and has no password field. The optional Lichess flow uses the persistent Node server, its configured origin and client identifier. No OAuth login was attempted with private credentials. The device build relies on the archive adapter for public requests and leaves server accounts, multi-device synchronization, provider token handling and hosted sharing to the Node deployment.

Checked 2026-12-27 UTC. Tempofoil is an independent study tool. Chess.com and Lichess are referenced only as sources. Linking a name loads public games and establishes no identity. No provider passwords, tokens, OAuth, browser extensions, scraping, live feeds, webhooks, background polling or account actions are involved.

## API decisions and release boundary

- The [Chess.com Published Data API](https://www.chess.com/news/view/published-data-api) documents completed monthly archives by end date, an ascending array of archive URLs, ascending end times within a month and serial access. Data may lag by 12 hours. The [PubAPI help center](https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it) describes public read-only access, distinguishes independent applications from extensions, and explains the developer contact process. The broader [User Agreement, especially section 4D](https://www.chess.com/legal/user-agreement) restricts automation and certain uses of service content in educational, competitive and AI products. Treat this implementation as private, user-initiated study. The technical tests establish connectivity only. Obtain provider clarification or written permission for any public or commercial launch involving that data. Never harvest a corpus, redistribute histories or use provider data for model training.
- The [Lichess export specification](https://github.com/lichess-org/api/blob/master/doc/specs/tags/games/api-games-user-username.yaml) gives an anonymous base export speed of 25 games/s, with variable throttling. The [API guidance](https://lichess.org/page/api-tips) requires serial requests and at least a minute of rest on HTTP 429. Its [terms](https://lichess.org/terms-of-service) and [fair play rules](https://lichess.org/page/fair-play) apply. The API returns public records subject to provider access and licensing rules. Keep original attribution and review any redistribution separately.
- Public history differs from the separately licensed opening catalog. No imported public archive ships in the app or repository. Demo games are explicitly labeled synthetic samples. No claim of endorsement or transfer of provider rights is made.

## Flow and data handling

`Games → Public profile` accepts a platform, a public name and a requested window of 20, 50, 100 (default), 200 or 500. The browser sends an anonymous same-origin GET to the local Node service with `X-Tempofoil: 1`. It strips all caller cookies and credentials, identifies the client as Tempofoil and reconstructs one of these exact HTTPS paths. See [relay](../server/archives.mjs), [adapter](../src/infrastructure/providers.ts) and [UI](../src/ui/Games.tsx).

| Local GET prefix | Provider target | Selection |
| --- | --- | --- |
| `/api/public/chess` | `https://api.chess.com/pub/player/{name}/games/archives` | Newest month first. Only validated lists for the same player are accepted. |
| `/api/public/chess` | `https://api.chess.com/pub/player/{name}/games/{YYYY}/{MM}` | Completed standard chess only. The current-game and daily-in-progress endpoints are unreachable through this relay. |
| `/api/public/lichess` | `https://lichess.org/api/games/user/{name}` | Stream NDJSON. Force finished true, ongoing false, PGN and moves included, clocks and provider evaluations excluded. Limit to standard time controls and recheck status and variant per record. |

Validation permits 2–32 ASCII letters, digits, underscores and hyphens, normalized to lowercase. A missing or unavailable public user produces an error. Name changes or aliases can cause a participant mismatch. A syntactically valid name alone cannot authenticate anyone. The provider receives the public query and server IP. The browser and local server see the public name and game records. The relay streams through memory without retaining a corpus, following redirects or logging request paths. A hosted reverse proxy can see this data, so disable request-path logs. The service worker excludes all API routes. A successful archive response is private-cacheable for 60 seconds. A static-only build can set `VITE_DIRECT_IMPORT=1` at build time, exposing the browser IP to the provider. Direct CORS access failed in the tested headless environment. Use the included Node server for the verified path.

A sync rechecks the last two days before the previous successful fetch, allowing for stale provider caches, then de-duplicates against the existing games. Changing a completed window size requests that full window again. An incremental request looks for one additional eligible game to detect overflow. Incomplete results retain the prior cursor. Retry with a larger window or supply older PGNs. For Chess.com the importer visits the published months in reverse order until the eligible sample is full or the archive ends. The local relay permits 60 requests per provider per minute. Retry partial imports after a cooldown. Response sizes are bounded at 32 MiB and NDJSON records at 512 KiB. Lichess streams newest first and applies its own timestamp filter. Correspondence games started outside the overlap can be missed, as can unusually delayed updates. Reimport a wider window or the original PGN for these cases. This is bounded synchronization, not an archival guarantee.

A single server process admits one upstream request at a time per provider and at most 60 requests/minute per provider. The browser uses same-origin Web Locks where available, a per-instance lock otherwise, a 45-second request deadline and at most two retries after transient failures (600/1,200 ms pauses). The server bounds upstream time to 42 seconds. HTTP 429 triggers a cooldown of at least one minute. The UI supports cancellation and source-specific fallback messages. A failure after a partial response returns the valid subset and marks the import incomplete. No cursor advances on a hard failure.

## PGN semantics and limits

[Parser](../src/infrastructure/import.ts) and [game contract](../src/domain/game.ts) enforce standard chess, 1–1,000 legal plies per record, a 131,072-character per-game cap and a 5 MiB, 500-record file/text cap. The PGN file/text path parses inside a dedicated browser worker. Conventional Event-tagged multi-PGNs, individually pasted moves, comments, annotations, variations and FEN starts are supported. Headerless batches and non-standard PGN dialects may require splitting or correction. Review uses only the main line. Comments are inert text kept with the original PGN for local export. Avoid importing private annotations that should not appear in backups. Only validated Chess.com and Lichess game links are clickable.

A result marker after legal moves is required and must agree with the Result header when present. A marker in a comment or variation is insufficient. Mate with a contradictory result is rejected. A manually supplied resignation or adjudication cannot be independently authenticated. Never paste a game still in progress. Dates are UTC in milliseconds. Missing dates are stored as zero and excluded from monthly charts. Provider games use completion time when supplied. PGNs use UTCDate or Date and UTCTime or StartTime where available. Missing rating status remains unknown. Time buckets for filters use base seconds plus 40 increments, with boundaries at 180, 600 and 1,800 seconds. Per-move correspondence controls form their own bucket. These are app groupings and may differ from provider labels.

Repeated imports use a stable content identifier over player names, timestamp, source game tag when present, initial position, result and canonical SAN. Original comments do not affect that identity. Anonymous PGNs with otherwise identical metadata and moves collapse to one record. Altered metadata can produce distinct entries. A new provider import can enrich a matching local PGN. The chart groups each side separately, counts each game once, computes scores as wins plus half the draws over total games, and explicitly reports small samples. First recurring opening errors and first repertoire departures are separate signals keyed by normalized position and played SAN.

## Reproduce verification

Run the fixture suites without a network request.

```sh
npx vitest run test/import.test.ts test/import-insights.test.ts test/providers.test.ts test/account.test.mjs
```

Run the optional public checks separately, serially, only where permitted. No provider credentials are used. Live profiles, response times, game order and search results change over time.

```sh
PUBLIC_SMOKE=1 npx vitest run test/providers-live.test.ts --reporter=verbose --silent=false
node test/providers-browser.mjs
npm run build
PUBLIC_SMOKE=1 E2E_PORT=4188 npx playwright test e2e/live.spec.ts --output=output/live-results
```

On 2026-12-27, Node 24.14.0 returned three validated records from each public sample (127 ms Chess.com, 606 ms Lichess). The production-CSP browser adapter check returned three per source (124 and 681 ms) using the supplied Node server. The Chromium 161.0.8219.4 production UI walkthrough passed both tests in 9.2 seconds. The initial 20-game import took 334 ms for the public Chess.com example and 1,333 ms for the public Lichess example. These are individual local timings, not service guarantees. Screenshots are generated locally in `output/playwright/live-{chess.com,lichess}-{history,insights,review,lesson}.png`. Do not commit them or publish identifiable records without permission.

### Walkthrough for a 1200-rated learner

1. Set your estimated Elo to 1200 in the profile. Go to Games, select Chess.com and enter your own public username. Choose 20 games and import. Check the skipped count, time and profile. A public profile can be studied without an account.
2. Look at Insights for the frequency of opposing lines. In the tested Chess.com example (`erik`), the app observed 10 games per side, with the Pirc Defense in 7 of 10 Black games. A suggested Caro-Kann response was a study alternative to the same early position.
3. Return to Games and review a completed game. Choose Analyze game. In that sample, the first game had no qualifying turning point in Quick. The second showed a 5.6-point drop for White's 9.O-O at depth 7. This is a shallow engine estimate. Recheck deeper before drawing a conclusion.
4. Select the turning point and Practice position. The lesson reopens the position before the played move. Try the improvement on the board or reveal a hint. Source game takes you back to the exact position. The mobile Lichess run (`thibault`, 390×844) reached the same flow for Black's 16…Ne7. These examples do not imply a 1200 rating for either public account.
