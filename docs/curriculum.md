# What the learner can practice

Release 0.1 · 2026-12-27

## Starting repertoire

The [bilingual course](../src/domain/courses.ts) has 12 groups with **38 original branches**. There are 19 for each side, 212 learner turns and 144 distinct decision positions after normalization. Each branch contains a short sequence, a plan, and a recurring danger. Teaching text is shared by related branches. The aim is to reach playable positions with a reason for the next few moves. This is an introductory selection. It cannot cover all natural replies, and other legal moves can be good.

| Side | Group | Lines | Branches |
| --- | --- | ---: | --- |
| White | Italian Game | 4 | Giuoco Piano, Two Knights, Hungarian, early …d6 |
| White | Other open games | 2 | Petroff, Philidor |
| White | Sicilian | 3 | Alapin with …d5, …Nf6 or …e6 |
| White | French | 2 | Advance, early exchange |
| White | Caro-Kann | 2 | Short setup, early …c5 |
| White | Scandinavian | 3 | …Qa5, queen retreat, Modern |
| White | Flexible defenses | 3 | Pirc, Modern, Alekhine |
| Black | Caro-Kann | 7 | Advance, Classical, Exchange, Panov, Two Knights, Fantasy, quiet development |
| Black | Queen’s Gambit Declined | 4 | Orthodox, Exchange, early Nf3, Catalan setup |
| Black | London | 3 | Early Bf4, knight first, Jobava |
| Black | English | 2 | Four Knights, fianchetto |
| Black | Réti | 3 | Pressure on d5, kingside fianchetto, transposition |

The separate [ECO reference](eco.md) contains 3,865 named positions with replayable lines. It uses canonical English names and standard SAN. The 3,865 entries are not 3,865 authored courses. The library supports both guided study and unaided play, branch points after common prefixes, recognition, timed recall and sparring. Study of a particular path tests that preference. The recommendation engine aggregates alternatives at matching repertoire positions. A departure carries no engine grade by itself.

To expand the course add a bilingual group or branch to `units`. Preserve existing IDs, currently based on version and order. Append or explicitly migrate IDs when reorganizing. Use strict SAN. Run `npx vitest run test/courses.test.ts test/eco-library.test.ts test/plan.test.ts test/learning.test.ts` and inspect the library on both sides. Position questions use verified board features. Recognition and plan quiz results last for the round. The linked board practice records recall.

There are also six mate-in-one positions and [ten original tablebase studies](exercises.md) covering forks, skewers, double check, promotion and pawn endings. Drills are single decisions. The learner can continue against a local opponent. The three opponent settings use depth and candidate selection, with no rating calibration. Imported games add their own practice pool.

## Where common replies come from

[The Lichess open database](https://database.lichess.org/) provides CC0 rated standard games. We took a fixed 16 MiB **compressed** prefix of the November 2026 archive. The reducer accepted 46,451 records with two ratings, a completed result, at least two plies and recognized move tokens. It counts move prefixes, without fully re-adjudicating source games. No usernames or game histories are distributed with the sample. The public example link uses an observed game identifier from a record of at least 50 plies. Examples illustrate a sequence and may contain mistakes.

| Mean of both Lichess ratings | Games |
| --- | ---: |
| Under 1400 | 12,134 |
| 1400 to under 1800 | 16,670 |
| 1800 or higher | 17,647 |

For each exact move order the denominator is all continuations at that prefix. Keep up to the six most frequent replies, through ply 12, only where at least five continuations were seen. The library lets the learner choose a band. Order and sample links are descriptive. A short chronological slice has time-of-day and player-selection bias. Do not generalize to the entire rating pool, convert these numbers to Chess.com ratings or treat frequency as move quality. Transpositions count separately in this frequency table. Opening identification and scheduling use normalized positions.

Rebuild in an isolated checkout with curl and zstd. The expected prefix SHA-256 is `fd03d80a49fe10f770d5001c1d2b983a33e3b8fc519ba6e633e8a3c45df19733`. Stop on an HTTP or checksum error. The decoder reports an incomplete final frame by design. Compare the saved output before accepting any future change.

```sh
curl --fail --location --range 0-16777215 --max-filesize 16777216 https://database.lichess.org/standard/lichess_db_standard_rated_2026-11.pgn.zst -o sample.zst
shasum -a 256 sample.zst
zstd -dc sample.zst | node scripts/sample.mjs
git diff --exit-code -- src/infrastructure/stats.json
```

## From games to a daily workout

[Reports and scheduling](../src/domain/learning.ts) search the first 40 plies for an opening and measure rehearsal coverage over the learner’s turns within 20 plies. Saved personal decisions have priority over course defaults. Recommendations combine the first departure or a known continuation with [engine-supported errors](engine.md) across all phases. They count a position once per game and keep the highest observed loss. The same position can have several plausible answers. Source exercises preserve the actual game ID, position, side and half-move index. A new analysis cannot silently remove an older linked drill if the new search lacks sufficient evidence.

The heuristic score is `10 log₂(1 + games) + min(40, loss) × min(1, depth / 10) + 10 / (1 + ageInDays / 30) + personalBonus`. The bonus is six points for personal material. A card scheduled in the future gets one tenth of the score. Depth is a coarse confidence signal. Win rate is absent from the score. The dashboard shows the sample and supports filtering. Demo records are a fallback for recommendations when the selected public name and personal PGNs have no games. Study history belongs to the local learner across profile selections.

For 5, 10, 15 or 30 minutes, budget approximately one decision per minute. Begin with up to 60% due cards rounded up, then favor new material, remaining due work and a varied fallback pool. The final mix depends on availability. An in-progress daily queue stays stable during practice. The date, goal, changes to games, repertoire and analysis can reset the queue. Extra practice is unrestricted.

FSRS-7 runs locally with 90% target retention, one and ten minute learning steps, a ten minute relearning step and no fuzz. Eligible engine errors enter the due pool with no invented attempts. A first unaided correct answer on a new or due card earns 10 XP and Good. Misses use Again. Assisted first exposure schedules an early retry without XP. Correct guided or hinted repeats leave existing memory intact. Early successful repeats cannot increase the interval or earn XP. The streak counts local calendar days with unaided success. Milestones use 1, 10 and 50 distinct solved positions and an interval of at least 14 days marks a stable card. These measure app activity, with no claim of a rating change.
