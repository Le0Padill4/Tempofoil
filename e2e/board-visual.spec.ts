import { expect, test } from "@playwright/test";
test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, locale: "es-EC" });

test("a blocked vibration cannot swallow a legal move, profile piece and contrast choices persist", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "vibrate", {
      value: () => {
        document.body.setAttribute("data-vibration", "attempt");
        throw new DOMException("Denied", "NotAllowedError");
      },
    });
  });
  await page.goto("/#settings");
  await page.getByLabel("Vibración al mover").check();
  await page.getByLabel("Estilo de piezas").selectOption("club");
  await page.getByLabel("Tablero de alto contraste").check();
  await page.goto("/#repertoire");
  await expect(page.locator(".chess .piece")).toHaveCount(32);
  await expect(page.locator(".chess .shade")).toHaveCount(0);
  await expect(page.locator(".chess .cell.deep").first()).toHaveCSS("color", "rgb(255, 255, 255)");
  for (const square of ["e2", "e4"]) await page.locator(`[data-square="${square}"]`).tap();
  await expect(page.locator('[data-square="e4"]')).toHaveAccessibleName(/peón blanco/);
  await expect(page.locator("body")).toHaveAttribute("data-vibration", "attempt");
});

test("linen communicates every target and last move beyond color", async ({ page }) => {
  await page.goto("/#settings");
  await page.getByLabel("Colores del tablero").selectOption("linen");
  await page.goto("/#repertoire");
  const from = page.locator('[data-square="e2"]'),
    to = page.locator('[data-square="e4"]');
  await from.tap();
  await expect(from).toHaveCSS("background-color", "rgb(245, 215, 110)");
  await expect(from).toHaveAttribute("aria-pressed", "true");
  await expect(to).toHaveAccessibleName(/legal/);
  expect(await to.evaluate((el) => getComputedStyle(el, "::after").outlineStyle)).toBe("solid");
  await to.tap();
  for (const square of [from, to]) {
    await expect(square).toHaveCSS("background-color", "rgb(205, 217, 104)");
    await expect(square).toHaveAccessibleName(/última jugada/);
    expect(await square.evaluate((el) => getComputedStyle(el, "::before").borderBottomStyle)).toBe("solid");
  }
});

test("coordinates and interface colors stay legible in all 84 theme combinations", async ({ page }) => {
  await page.goto("/#repertoire");
  await expect(page.locator(".chess")).toBeVisible();
  // Cycle rendered theme attributes synchronously, without overwriting profile preferences.
  const failures = await page.evaluate(() => {
    function luminance(rgb: string) {
      const channels = rgb.match(/\d+/g)?.map((value) => Number(value) / 255);
      if (channels?.length !== 3) throw Error(rgb);
      const [r, g, b] = channels.map((value) =>
        value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
      );
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    function contrast(ink: string, background: string) {
      const [a, b] = [luminance(ink), luminance(background)].sort((x, y) => x - y);
      return (b + 0.05) / (a + 0.05);
    }
    function square(tone: string) {
      const cell = document.querySelector(".chess .cell." + tone);
      if (!cell) throw Error(tone);
      const color = getComputedStyle(cell.querySelector(".rank,.file") ?? cell).color;
      return contrast(color, getComputedStyle(cell).backgroundColor);
    }
    const probe = document.createElement("span");
    document.body.append(probe);
    function color(key: string) {
      probe.style.color = `var(--${key})`;
      return getComputedStyle(probe).color;
    }
    const violations: string[] = [];
    for (const palette of ["olive", "classic", "ocean"])
      for (const board of ["linen", "classic", "sage", "navy", "walnut", "jade", "blue"])
        for (const theme of ["dark", "light"])
          for (const high of ["true", "false"]) {
            Object.assign(document.documentElement.dataset, { palette, board, theme, contrast: high });
            const body = getComputedStyle(document.body);
            const ratios = {
              pale: square("pale"),
              deep: square("deep"),
              text: contrast(body.color, body.backgroundColor),
              secondary: contrast(color("muted"), color("soft")),
              emphasis: contrast(color("accent"), color("soft")),
              action: contrast(color("on-accent"), color("accent")),
            };
            for (const [key, value] of Object.entries(ratios))
              if (value < 4.5) violations.push([palette, board, theme, high, key, value].join(" "));
          }
    probe.remove();
    return violations;
  });
  expect(failures).toEqual([]);
});
