# Board interaction review

27 December 2026 · synthetic guest and repertoire positions · local Vite server · Playwright 1.66.1

## What changed

- The original Spanish daily exercise opens directly after 2...Nc6. A Chromium touch drag from f1 to c4 moved the page 168 CSS pixels and left the prompt unchanged. The same exercise now accepts Bc4 without scrolling. The repertoire test also starts a scroll on an empty square, ensuring that touch input still pans the page.
- The original mouse drag outside the board left the bishop selected. Right from h1 wrapped to a8. Dropping outside, cancelling, resizing or losing capture now releases the drag. Arrow keys stop at the edge. Home and End move along a rank. Enter and Space activate a square. Escape cancels selection or promotion.
- Illegal f1–c5 previously cleared selection silently. The new board keeps legal destinations visible, marks the invalid square with a dashed edge and ×, and announces the problem in Spanish or English. Illegal moves never call the grading callback. Legal moves outside a line are graded by the lesson and marked ↺. The board never derives an answer from the exercise.
- Filled dots show legal empty squares. Rings identify captures including en passant. A corner wedge marks each end of the previous move. An exclamation marks the checked king. Promotion opens a keyboard-accessible modal with the four pieces, cancellation and focus return.
- The gestures skill informed pointer capture and direct transform updates during tracking. The Playwright skill informed testing actual pointer and keyboard input on both orientations. The board uses the existing project SVG pieces. Static diagrams expose no interactive controls. No board-specific asset download, sound or new dependency was added.

## Checks

The [domain tests](../../test/board.test.ts) passed 3/3. The [Playwright suite](../../e2e/board.spec.ts) passed 8/8 on Chromium 161.0.8219.4 and 7/7 applicable checks on WebKit 27.2. The remaining WebKit case uses the Chromium-only DevTools touch protocol. WebKit ran the emulated tap, mouse drag, keyboard, rotation, annotation, check, castling, en passant, reduced motion, engine and promotion cases. Promotion at h8 and a1 used both orientations and all four piece choices across scenarios.

Axe found no violations in the promotion dialog or the selected board after an illegal move on Chromium at 320, 390 and 1440 CSS pixels. Inspected focus and live-region text. The default coordinate color #102a27 has contrast ratios of 5.41 to 1 on #68a5a0 and 12.73 to 1 on #dfefe4. The selection, check, capture, previous move and retry cues also differ by shape.

During integration the first daily board had 64 visible square centers, no board clipping and no horizontal page overflow in Chromium at the following viewports. Measurements concern the board. Outer controls and final route layouts are tracked separately in the [gallery](gallery/).

| CSS viewport | Board side in CSS pixels |
| --- | ---: |
| 320 × 568 | 304 |
| 375 × 667 | 359 |
| 390 × 844 | 374 |
| 430 × 932 | 414 |
| 768 × 1024 | 618 |
| 844 × 390 | 338 |
| 1366 × 768 | 548 |
| 1440 × 900 | 650 |
| 1920 × 1080 | 650 |

## Stockfish load probe

Twenty clicks entered ten half-moves on the repertoire board while an independent local Stockfish Lite worker searched the starting position. The worker did not receive the player's moves. Timing begins at the capture-phase click listener and ends at the next animation frame callback, before paint. These are local samples, not end-to-end input latency or a performance guarantee.

| Engine | Search depth reached | Median | 95th percentile | Maximum | Long tasks observed |
| --- | ---: | ---: | ---: | ---: | --- |
| Chromium | 20 | 13.25 ms | 13.9 ms | 35.9 ms | 0 |
| WebKit | 21 | 13 ms | 14 ms | 14 ms | API unavailable |

## Reproduce

With dependencies and Playwright browsers installed, run the following from the repository root. The board suite does not use remote providers or require an account.

```sh
npx vitest run test/board.test.ts
npm run dev -- --port 4198 --strictPort
```

In another terminal, run each browser separately.

```sh
PLAYWRIGHT_TEST_BASE_URL=http://127.0.0.1:4198 npx playwright test --config=e2e board.spec.ts --browser=chromium
PLAYWRIGHT_TEST_BASE_URL=http://127.0.0.1:4198 npx playwright test --config=e2e board.spec.ts --browser=webkit
```

Phone cases use browser emulation. Physical iOS and Android touch ergonomics, browser chrome, VoiceOver and TalkBack remain unverified.
