import { expect, test, type Page } from "@playwright/test";
test.use({
  locale: "es-EC",
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
const button = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
const square = (p: Page, s: string) => p.locator('[data-square="' + s + '"]');
async function play(p: Page, uci: string) {
  await square(p, uci.slice(0, 2)).tap();
  await square(p, uci.slice(2)).tap();
}
const white = async (p: Page, target: string) =>
  expect(square(p, target)).toHaveAccessibleName(/blanc[oa], última jugada/);
const black = async (p: Page) =>
  expect(p.locator(".score-meter").first()).toHaveAttribute("data-orientation", "b");

test("Caro-Kann teaches both sides, plays White, checks recall and offers further Black lines", async ({
  page: p,
}) => {
  await p.goto("/#openings");
  await p.getByRole("link", { name: /Aprende con negras/ }).tap();
  await p.getByLabel("Primera jugada de blancas").selectOption("e4");
  await p.getByLabel("Buscar curso").fill("Caro-Kann");
  const course = p.locator(".ws-shelf li").filter({ hasText: "Defensa Caro-Kann" }).first();
  await expect(course.locator(".ws-spotlight")).toHaveAttribute("href", /^#study\/[^/]+\/b$/);
  await course.locator(".ws-long").tap();
  await black(p);
  await white(p, "e4");
  await expect(p.locator(".ws-plan")).toContainText("d5");
  await expect(p.locator(".ws-moment")).toContainText("Juega 1…c6");
  await expect(p.locator(".ws-reply p")).toContainText("d5");
  await play(p, "c7c5");
  await expect(p.locator(".ws-moment")).toContainText("legal");
  const moves = ["c7c6", "d7d5", "d5e4", "c8f5", "f5g6"];
  const replies = ["d4", "d2", "e4", "g3", "h4"];
  for (const [i, uci] of moves.entries()) {
    await play(p, uci);
    if (i !== 0) await button(p, "Continuar").tap();
    await white(p, replies[i]);
    await expect(p.locator(".ws-reply p")).not.toBeEmpty();
  }
  await button(p, "Practicar la línea").tap();
  await expect(p.locator(".workout")).toHaveAttribute("data-lesson", "recall");
  await white(p, "e4");
  for (const [i, uci] of moves.entries()) {
    await black(p);
    await expect(p.locator(".tf-cue")).toHaveText("Tu turno");
    await expect(p.locator(".chess .arrows")).toHaveCount(0);
    await play(p, uci);
    await white(p, replies[i]);
    if (i === 0) {
      await expect(p.locator("main")).toHaveAttribute("aria-busy", "false");
      await p.reload();
      await white(p, "d4");
      await expect(p.locator(".tf-step .count")).toHaveText("2 / 5");
    }
  }
  await expect(p.locator(".tf-cue")).toContainText("Blancas");
  await expect(p.locator("main")).toHaveAttribute("aria-busy", "false");
  await p.reload();
  await white(p, "h4");
  await expect(p.locator(".tf-cue")).toContainText("Blancas");
  await expect(p.getByText("Explicación completa", { exact: true })).toHaveCount(0);
  await button(p, "Terminar").tap();
  await button(p, "Has dejado libre e6").tap();
  await expect(p.locator(".lesson-reason [role=status]")).toContainText("d7");
  const branches = p.locator(".lesson-branches");
  await expect(branches).toContainText("Otras variantes con negras");
  const links = await branches.locator("a").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(links.length).toBeGreaterThan(1);
  expect(links.every((link) => link?.startsWith("#openings/black/"))).toBe(true);
  await branches.locator("a").first().tap();
  await expect(p.locator(".ws-heading")).toContainText("Variante");
  await white(p, "e4");
  await black(p);
  await p.getByRole("link", { name: "Volver a la línea principal" }).tap();
  await p.getByRole("link", { name: "Cursos con negras" }).tap();
  await expect(p.locator(".ws-shelf a").first()).toContainText("5/5 de memoria");
});

test("London as Black plays White automatically and pauses when revisiting a move", async ({ page: p }) => {
  await p.goto("/#openings/black/c10facbb8c987e48");
  await white(p, "d4");
  await expect(p.locator(".ws-plan")).toContainText("Controla e4");
  await play(p, "d7d5");
  await white(p, "f3");
  await button(p, "Retroceder una jugada").tap();
  await expect(p.locator(".ws-moment")).toContainText("Pulsa Continuar");
  await button(p, "Continuar").tap();
  await white(p, "f3");
  await button(p, "Lección guiada").tap();
  await white(p, "d4");
  await expect(p.locator(".lesson-purpose")).toContainText("Blancas");
  await expect(p.locator(".tf-cue")).toContainText("Juega d5");
  await play(p, "d7d5");
  await white(p, "f3");
  await expect(p.locator(".tf-cue")).toContainText("Juega Cf6");
  await p.locator("label.auto-reply").tap();
  await play(p, "g8f6");
  await expect(p.locator(".lesson-continue")).toContainText("blancas");
  await button(p, "Continuar").tap();
  await white(p, "f4");
  await expect(p.locator(".tf-cue")).toContainText("Juega c5");
});

test("Black studies the Duras error but is only asked to play the correction", async ({ page: p }) => {
  await p.goto("/#openings/black/e3a0ba24f855d474");
  await white(p, "e4");
  await expect(p.locator(".ws-risk")).toBeVisible();
  await expect(p.locator(".ws-moment")).toContainText("Stockfish prefiere e5");
  await button(p, "Lección guiada").tap();
  await expect(p.locator(".tf-cue")).toHaveText("Juega e5");
  await play(p, "e7e5");
  await button(p, "Terminar").tap();
  await button(p, "Repetir sin pistas").tap();
  await expect(p.locator(".tf-cue")).toHaveText("Tu turno");
  await play(p, "e7e5");
  await button(p, "Terminar").tap();
  await expect(p.locator(".lesson-branches")).toBeVisible();
});

test("A one-ply Zaragoza source opens a labelled teaching example with legal Black decisions", async ({
  page: p,
}) => {
  await p.goto("/#openings/black/58dec10983e828ae");
  await white(p, "c3");
  await expect(p.locator(".ws-plan")).toContainText("Ejemplo de Tempofoil");
  await button(p, "De memoria").tap();
  for (const move of ["g8f6", "c7c5", "d7d5"]) {
    await expect(p.locator(".tf-cue")).toHaveText("Tu turno");
    await play(p, move);
  }
  await button(p, "Terminar").tap();
  await expect(p.locator(".lesson-branches a")).toHaveCount(2);
  await expect(p.getByRole("link", { name: "Explorar la variante" })).toHaveAttribute(
    "href",
    "#openings/eco/b:58dec10983e828ae",
  );
});

test("Course exploration retains Black, including a paused reply across reloads", async ({ page: p }) => {
  await p.goto("/#openings/black/7e7241f125ffa9fd");
  await white(p, "e4");
  await p.getByRole("link", { name: "Explorar esta línea" }).tap();
  await expect(p.getByLabel("Entrenar con")).toHaveValue("b");
  await button(p, "Lección guiada").tap();
  await black(p);
  await p.locator("label.auto-reply").tap();
  await play(p, "c7c6");
  await expect(p.locator(".lesson-continue")).toBeVisible();
  await expect(p.locator("main")).toHaveAttribute("aria-busy", "false");
  await p.reload();
  await expect(p.getByRole("checkbox", { name: /Respuesta automática/ })).not.toBeChecked();
  await button(p, "Continuar").tap();
  await white(p, "d4");
  await expect(p.locator(".tf-cue")).toHaveText("Juega d5");
});
