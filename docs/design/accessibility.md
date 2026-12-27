# Accessibility stress check

27 December 2026 · Chromium via Playwright · compiled local build · synthetic players

All 72 sampled states passed the scripted checks on the revised build. The run took about eight seconds.

Run `node scripts/design-access.mjs http://127.0.0.1:4261` against a running build. The script creates disposable contexts and saves measurements in `output/playwright/access/results.json` with companion screenshots. No provider, account or external chess data is needed.

- English and Spanish each run six layouts. A 320 × 568 or 640 × 400 CSS viewport approximates the layout space available at doubled desktop zoom. Separate 320 × 568 and 390 × 844 phone cases set the root font to 200%. Chromium emulates safe insets on 390 × 844 and 844 × 390 phones. The script checks the CSS environment values for 47 px above and 34 below in portrait, 47 on both sides and 21 below in landscape.
- Each layout exercises the initial Italian position, a legal Bb5 outside the repertoire, hint, Bc4 retry, game history and review. Arrow keys and Enter submit moves. Tab reaches the hint, Continue, review controls and Analyze. Focus checks use the rendered outline or shadow and hit-test the element center. The synthetic PGN includes an unbroken 120-character opponent name, rating 9999 and clock 99999999+99999999. The other game omits player, date, rating and clock tags.
- The initial pass found a 23 px horizontal overflow at 320 px with enlarged type, a four-line wordmark at 390 px and a feedback animation despite reduced motion. The revised header and motion rules removed those failures. Enlarged text can require vertical scrolling between the board and lesson controls. The check allows that fallback and verifies keyboard reachability.
- Browser emulation does not cover physical safe areas, OS font settings, real browser zoom controls or screen reader output. The [board review](board-qa.md) covers input and promotion.
