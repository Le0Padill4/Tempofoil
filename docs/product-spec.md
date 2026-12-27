# Tempofoil product specification

Design targets · 2026-12-27 · See [research](competitive-analysis.md) for evidence, [implementation decisions](plan.md) for scope and the release acceptance matrix for actual verification. The requirements below describe intended behavior.

## Who this serves

The primary learner plays standard rapid or blitz on Chess.com around 1200, knows legal moves, has a phone and can spare ten minutes. A useful answer to “What should I practice now?” is a position they recognize, an idea they can explain and a chance to find the move unaided later. The working range is 800–1800 on Chess.com. A newer learner needs context before memorization. A stronger learner needs editable alternatives and more engine detail. These are design assumptions awaiting user research. Other platforms' ratings remain separate.

## First ten minutes

1. Start a guest session in Spanish or English. Choose a time goal and optional self-reported strength. A clearly marked local demo or an original lesson works without a history.
2. Enter a public username and platform or provide a PGN. Explain what will be fetched before import. No credentials from a chess provider. Show completion count, rejected records and latest successful sync.
3. Separate games by side, pick a frequent response and inspect the sample size and results. Open a completed game, orient the board and compare the first departure from preparation with later engine findings.
4. Jump to a supported missed opportunity. Inspect the relevant alternative, why it matters and how reliable the comparison is. Retry from the original position. Preserve a trace back to the game and move number.
5. Add the position to review once. Mix it with due cards and a relevant new branch. Record unassisted recall separately from a revealed answer. Return later, including offline, and see the next due date and progress.

## Product contracts

| Area | Acceptance behavior |
| --- | --- |
| Access and ownership | Guest learning, import, local analysis and full practical branches stay free. Optional accounts add cross-device progress. Clearly separate demo, linked public identity and authenticated sync. Allow export and deletion. |
| History | Accept completed standard games only. Keep provider metadata and exact move order. Validate size, legal moves, result and variant. Support bounded initial windows, incremental refresh, deduplication, cancellation and backoff. Empty and partial imports have distinct next steps. |
| Opening study | Find by name or ECO. Teach Italian and White alternatives against non-e5 defenses. Teach Caro-Kann, Queen’s Gambit Declined, London, English and Réti responses as Black. Include practical deviations, pawn structures, piece development, plans and motifs. Match positions through transpositions with honest fallback. |
| Active practice | Guide first, then rehearse from memory, select branches, recognize positions, alternate due topics, time a drill or spar. Allow tactics and basic endgames without personal data. Reveal why a move fits. Accept evidenced alternatives. |
| Personal repertoire | Maintain branches for both sides, preserve alternative paths and explain when two routes reach the same position. Expose notes, arrows, reversible edits, version history and PGN exchange. |
| Review | Load a local Stockfish worker on demand. Navigate, flip, inspect notation and variations, compare scores and alternatives, cancel, bookmark, replay and export. Show perspective, depth, uncertainty, phases, turning points and a documented independent score. |
| Personalization | Keep coverage, results, departures and verified errors distinct. Filter by game count, time control, dates, color and rated status. Use frequency, recency, severity, confidence and review history to prioritize practice. Show denominators and explain relevance. |
| Retention | Schedule by position, track difficulty, lapses and due dates. Offer 5, 10, 15 and 30 minute goals. Reward recall and milestones without restricting extra study or penalizing breaks. |
| Inclusive use | Provide touch and keyboard access, text alternatives to board color and arrows, readable light and dark themes, English and Spanish interface text, and installable offline lessons. Target WCAG 2.2 AA. Never equate a scan with certification. |
| Safety | No live assistance, data resale, external AI dependency, compulsory telemetry, guaranteed Elo or unverified weakness labels. Use local data by default. Make remote actions explicit and show recoverable storage and network failures. |

## Learning outcomes and release checks

The primary **proposed** measure is delayed recall. Divide unique due positions solved on the first unaided attempt by unique due positions attempted on a later local date. Report the denominator, unfinished attempts and hints separately. For transfer, track the first later occurrence of the same decision in the learner's completed games. Compare the selected move to the learner's saved acceptable responses and separately review any supported objective errors. Exclude missing observations from the denominator and show how many were missing. Do not infer ability changes from a small sample.

Validate that a guest can complete the route above online and continue a saved lesson offline, repeat import without duplicate games or cards, cancel an engine run, recover after reload and delete data. Include a Black-to-move error, an alternative legal book move and an opening transposition. Confirm that a learner with no reliable mistakes still gets an honest lesson. Use a local preview until explicitly authorized to publish. A successful scripted journey does not establish educational impact.
