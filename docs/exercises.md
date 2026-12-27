# Tactical and endgame studies

These ten original positions are single-decision drills. Each starts with three to five pieces and a zero half-move clock. The objective is to preserve the best possible result. All equally winning moves count. In drawn positions all drawing moves count. The exercises do not require an engine, paid service or tablebase download during practice.

The links below reproduce the exact [Lichess Syzygy lookup](https://github.com/lichess-org/lila-tablebase#http-api) for each study. A child labeled `loss` means the opponent loses after the proposed move. None of the lookups returned an unknown or ambiguous outcome.

| Study and lookup | Goal | All accepted moves | Legal moves |
| --- | --- | --- | ---: |
| [Two targets](https://tablebase.lichess.ovh/standard?fen=q3k3/8/8/3N4/5P2/8/7K/8_w_-_-_0_1) | Win by knight fork | Nc7+ | 13 |
| [Shield on the seventh](https://tablebase.lichess.ovh/standard?fen=8/q4k2/7K/8/8/8/8/6R1_w_-_-_0_1) | Win by rook skewer | Rg7+ | 17 |
| [Rescue on a diagonal](https://tablebase.lichess.ovh/standard?fen=8/8/4Q3/3K4/8/1k6/8/5b2_b_-_-_0_1) | Draw by bishop skewer | Bc4+ | 14 |
| [Open the file](https://tablebase.lichess.ovh/standard?fen=k7/3q4/8/8/N7/8/8/R6K_w_-_-_0_1) | Win by double check | Nb6+ | 15 |
| [Key squares](https://tablebase.lichess.ovh/standard?fen=8/4k3/8/8/4K3/4P3/8/8_w_-_-_0_1) | Escort the pawn to victory | Kd5, Ke5, Kf5 | 7 |
| [Direct opposition](https://tablebase.lichess.ovh/standard?fen=8/8/8/3k4/8/4K3/4P3/8_b_-_-_0_1) | Hold the draw | Ke5 | 6 |
| [The final blockade](https://tablebase.lichess.ovh/standard?fen=8/4k3/4P3/4K3/8/8/8/8_b_-_-_0_1) | Hold the draw | Ke8 | 3 |
| [Inside the square](https://tablebase.lichess.ovh/standard?fen=8/8/8/5k2/P7/8/7K/8_b_-_-_0_1) | Draw by catching the pawn | Ke4, Ke5, Ke6 | 8 |
| [The extra tempo](https://tablebase.lichess.ovh/standard?fen=8/8/8/8/6k1/8/P7/7K_w_-_-_0_1) | Win a pawn race | a4 | 5 |
| [Leave an escape](https://tablebase.lichess.ovh/standard?fen=8/k1P5/2K5/8/8/8/8/8_w_-_-_0_1) | Win without stalemate | c8=R, Kd7, Kd6 | 9 |

On 2026-12-27, `VERIFY_SYZYGY=1 npx vitest run --reporter=verbose test/extras.test.ts` passed all four checks in 12.22 seconds. This optional verification sends only the ten fixed study positions, serially with a one-second pause. It compared the outcome for **all 97 legal choices**, including the 16 accepted solutions, against the published tablebase API. It stops on a failed request. If rate limited, wait at least a minute before retrying.

Run `npx vitest run test/extras.test.ts` offline for three deterministic checks. Chess.js compares the recorded partitions to all legal moves, plays each correct answer, checks every tactical reply for an immediate queen capture, and verifies that the queen promotion stalemates while the rook gives Black exactly one escape. Full game-theoretic outcomes come from the recorded tablebase queries.
