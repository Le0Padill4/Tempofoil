# Architecture and storage

Tempofoil 1.8 RC1 · [Decision log](ARCHITECTURE-DECISIONS.md) · [Learning and persistence](V14-LEARNING-SYSTEM.md)

```mermaid
flowchart TB
    UI["Presentation • hash routes, React, accessible SVG board"] --> C["Composition • main.tsx"]
    C --> A["Application • profile validation, learner updates"]
    A --> D["Domain • rules, position keys, grades, FSRS, recommendations"]
    C --> L["Browser adapters"]
    L --> D
    L --> I[(IndexedDB)]
    L --> W["PGN worker and Stockfish UCI worker"]
    L --> S["Same-origin Node service on loopback"]
    S --> R["Finished public archives only"]
    S --> B[(SQLite accounts and community)]
    S --> T["Optional trusted competition provider"]
    A --> E["Versioned learning port"]
    E --> X["Optional local educational exports"]
    P["Service worker"] --> K["Cache Storage • app shell, lessons, optional engine"]
```

The arrows show calls or data access. The composition root constructs the browser store and engine and supplies them to the app. The infrastructure layer depends on domain contracts. The domain has no UI, runtime storage, networking or provider clients. The [build check](../scripts/verify-release.mjs) rejects cross-layer imports into domain/application for UI, infrastructure, React and idb. It is a guard for this source layout, with no formal proof of the complete import graph.

## Choices

- [React client application](https://react.dev/learn/build-a-react-app-from-scratch) and [Vite production build](https://vite.dev/guide/build) fit a private interactive PWA. Server rendering would add deployment requirements without improving offline play. Strict TypeScript plus [Zod](https://zod.dev/) at data boundaries. No provider keys, hosted authentication service or model calls are needed.
- [chess.js](https://github.com/jhlywa/chess.js) supplies legal positions, replay and SAN. The [domain](../src/domain) implements opening matching, course and repertoire decisions, import rules, engine grades, [FSRS](https://github.com/open-spaced-repetition/ts-fsrs) scheduling and history insights. An opening lookup function is supplied to reporting. Position keys ignore clocks. The engine key additionally respects reversible history.
- [Application](../src/application) validates portable profiles, scopes public histories, removes orphaned analysis when games disappear and applies a completed review with its saved exercises in one logical update. A new uncertain review that would remove prior work needs explicit consent. Existing attempts do not become fabricated successes on import.
- [Browser adapters](../src/infrastructure) implement [IndexedDB through idb](https://github.com/jakearchibald/idb), same-origin accounts, worker-based file parsing, provider clients and a bounded UCI adapter. [Feature views](../src/ui) bind controls to these operations. The shell uses an asynchronous save port, engine injection and feature callbacks. Some feature components call browser adapters directly for files, account sessions and imports. This is a modular single client with an optional service.
- The [server](../server) runs on Node 24 with Zod and chess.js. It shares the validated study and challenge formats with the UI. [Node SQLite](https://nodejs.org/download/release/latest-v24.x/docs/api/sqlite.html) supports a small, single-host deployment. Same-origin delivery also avoids an observed browser CORS problem with archive imports. See [provider contracts](providers.md), [account endpoints](backend.md) and [engine protocol and budgets](engine.md). There is no Supabase or database RLS policy. Application queries scope rows to authenticated user IDs and are covered by isolation tests.

## Opening and review pipeline

- The [importer](../scripts/eco-build.mjs) builds a prefix tree and stable identifiers. A [lazy browser adapter](../src/infrastructure/eco.ts) indexes legal position keys, exact order, normalized continuations, ECO and bilingual queries. Only a results page is rendered at once. The UI imports [educational rules](../src/domain/education.ts) as needed.
- The [explorer use cases](../src/application/explorer.ts) preserve exact line identity, side and learner state. [Review recognition](../src/application/theory.ts) receives only the moves through the cursor. Replay, notation, graphs, suggestions and retries use the same ply. The full line is preserved when returning from a branch.
- Imported standard games are deduplicated and associated with a provider and side. [Queue policy](../src/application/batch.ts) takes up to 100 recent eligible games for the selected source, promotes the current game, ignores removed games and rejects stale results. Each completed game goes through the same profile update as a manual review. A paused game may need to restart from the last cached position. Closing the page suspends the browser worker.
- [Statistics](../src/domain/personal-stats.ts) attribute choices by mover. [Training plans](../src/application/plan.ts) combine experience, frequency, sample results and errors. [Practice](../src/application/practice.ts) records the first attempt only. A saved plan also supplies positions to the daily session alongside due cards. [Separate corrections](../src/application/repertoireReview.ts) protect manually entered lines against identified major errors without rewriting source moves.

## Data contracts

| Location | Key | Value and invariants |
| --- | --- | --- |
| IndexedDB `tempofoil` v1, store `profiles` | `local` | Wrapper of monotonically increasing revision and profile. Serial writes compare the revision and put the new value in the same read/write transaction. A stale tab shows a conflict and can export its unsaved state. |
| Profile v2 | Preferences and optional sync cursor | Language, theme, contrast, estimated Elo, daily goal and engine settings. Last public platform, username, limit, timestamp and incomplete flag. A public handle confers no identity. |
| Optional v2 fields | `batch`, `trainingPlan`, `favorites`, `recent`, rating, board and sound choices | New profiles begin with Elo selection. Older v2 records can omit these fields. Source IDs survive renaming and reordering. In-progress exercises carry their FEN and accepted SAN. |
| `games[]` | Stable content ID | Original PGN, canonical moves and FEN, side, players, optional ratings, result, date, time control, optional rated status, source and optional validated URL. Only completed standard games. |
| `lines[]` | Unique branch ID | Version, name, side, SAN path, per-ply notes and arrows. Transposition graph derived from paths. [Limits and PGN interchange](repertoire.md). |
| `analyses` and `bookmarks` | Game ID | Position evaluations, legal candidates, move assessments, explanations and precision by side. Bookmarked plies stored separately. Exploratory variations are session-only unless exported. |
| `study.memory` and `study.history` | Normalized position or source ID plus ply and position for atlas drills, append-only attempts within a profile | FSRS state, stability, difficulty, repetitions, lapses, review dates, exercise and solutions. Attempts contain time, position, correctness, assistance, due flag and XP. |
| `saved`, optional `session` and `drill` | Exercise source and progress | FEN, validated answers, bilingual copy, optional branch or game reference. The daily workout and latest drill carry a local date, items, index and optional attempt. The application saves the first answer and FSRS result in one profile revision. The drill also records mode and origin. Older profiles can omit these fields. |
| `academy` in the v2 profile | Lesson ID + version | Active lesson, saved items, attempts and hints, solved exercises, recent concepts and optional provider mastery or review time. Merge keeps distinct versions, unions completed exercise IDs and retains the latest cursor. |
| SQLite schema v2 | Unique username, numeric account ID and session digest | [DDL and constraints](../server/schema.sql). Password verifier, revision, optional JSON snapshot, expiring sessions with delete cascade and indexes. The [second migration](V18-MIGRATION.md) adds recovery, friendships, moderation and event history. Upload is opt-in. |
| Cache Storage | Versioned static paths | [Build script](../scripts/offline.mjs) hashes the shell and assets. Installation precaches the build. Activation removes older Tempofoil caches. Engines are cached on first successful use. API requests stay outside the service worker. |

Opening the profile migrates v1 with current defaults. Restore rejects unsupported versions, duplicate IDs, invalid references, mismatched mainlines and illegal drill solutions. The server holds an opaque snapshot. Neither schema validation nor a legal move proves that an edited backup contains authentic engine scores. Use only your own backups. A failed local read offers recovery export and a temporary session. A failed write shows a warning and the in-memory version can be downloaded.

The app keeps one learner per origin and browser profile. Account switching leaves local data intact. Explicit upload or download replaces a whole snapshot. The server rejects stale revisions without merging. See [synchronization, erasure and recovery](backend.md). Device storage is subject to browser quotas and eviction. In-memory caches and worker resources are bounded, but a learner's persisted history can grow. Back up before major imports or browser cleanup.

## Verification tools

[Vitest](https://vitest.dev/guide/) exercises domains and contracts. [Playwright](https://playwright.dev/docs/ci) drives the production build in Chromium, with additional WebKit checks. [Biome](https://biomejs.dev/guides/getting-started/) checks formatting and lint. The [lockfile](../package-lock.json) records dependency versions and integrity values. All implementation and tests are local. See the [acceptance matrix](acceptance.md) for test coverage and unresolved device checks.

## Changes through 1.8

An explicit route wins over recovery. Without it, an unfinished onboarding choice wins over the home screen. Home prioritizes a checkpoint from the last active workout and offers the remaining sessions under Change training. Pending persistence blocks application updates. A session switch invalidates account views in other tabs without sending any personal data through the channel. The server independently checks the acting account.

The [learning port](LEARNING-ENGINE-CONSUMER-CONTRACT.md) accepts independently optional methods. The browser validates inputs and outputs, drops stale responses, and never awards educational credit on its own for provider exercises. The instructor view runs separate legal hypothetical lines. The game record is immutable. Daily plans bind only to available local activities, known games or supported provider lessons.

The application preserves move order and normalized position identity independently. Annotations belong to the branch. A practice simulation can open an ephemeral game review without adding a game to the imported sample. The engine scheduler and storage paths are described in [PWA behavior](LEO-PWA.md).

The [social router](../server/social.mjs) accepts same-origin JSON, validates the session after reading the body and runs each operation synchronously in one transaction. A public study is a separate sanitized copy. It has no live relationship with its author's personal repertoire. [Competition policies](LEO-CONTESTS.md) run only in the server process. Study history, self-reported XP and offline attempts are never ranked.
