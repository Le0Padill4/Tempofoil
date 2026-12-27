# Mobile WebKit QA

On 2026-12-27, Playwright WebKit 27.2 passed eight scenarios using its iPhone 13 profile on macOS, a 390 × 664 CSS pixel viewport, a 390 × 844 emulated screen and device scale factor 3. This is a browser simulation. Physical iPhone Safari, VoiceOver and iOS home-screen installation remain unverified.

Run `npm run build`, then `node scripts/webkit.mjs`. The script copies the current build into a temporary directory, starts a random-port loopback server with an in-memory account database and disables upstream archive requests. It uses isolated browser contexts. Screenshots go into `output/playwright/webkit-*.png`.

| Scenario | Observed behavior |
| --- | --- |
| Touch workout | Browser events on f1 and c4 were trusted pointerdown with pointerType touch and trusted touchstart. WebKit also generated a click. Bc4 was accepted. The simulator reported zero maxTouchPoints despite the event trace. |
| Offline reload | The service worker restored item 2 of 5 and the progress screen showed 10 XP and a one-day streak. |
| Offline PGN | The module worker imported one completed PGN with the browser network disabled. |
| Keyboard | Enter selected f1. Three pairs of up and left arrows reached c4. Enter solved the position and focus stayed on c4. |
| Demo history and insights | Five sample games loaded. History filters, opening families and variation summaries expanded. |
| Review | Next and previous moved through a game. Stockfish produced the precision panel. A turning point opened a better-move lesson. |
| Offline engine | After an online review and offline page reload, the local computer responded to e4. |
| Preferences | Spanish and the light theme survived a reload. The guest session check returned the expected HTTP 401. |

All 18 measured states had a document width of 390 CSS pixels. No tested visible controls extended beyond the viewport. No page exceptions or external requests were recorded. Initial screenshots showed a native select overlapping the clock, and the theme select measured only 26 pixels high. After the shared select styling change the theme control measured 44 pixels high. Fresh daily, filter and settings screenshots confirmed the overlap was gone.
