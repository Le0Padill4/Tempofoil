// Complete client+HTTP test, isolated credentials and injected educational fixtures only.
import { chromium, webkit, expect } from "@playwright/test";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { createApp } from "../server/index.mjs";
import { fixture } from "../test/contests-fixture.mjs";
const dir = "output/leo/social/";
mkdirSync(dir, { recursive: true });
const btn = (p, name) => p.getByRole("button", { name, exact: true });
const text = (p, name) => p.getByText(name, { exact: true });
for (const engine of [chromium, webkit]) {
  const server = createApp({
    archiveServices: true,
    dataDir: ":memory:",
    dist: process.env.VISUAL_DIST,
    competitionPolicy: fixture(),
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const baseURL = "http://127.0.0.1:" + server.address().port;
  const browser = await engine.launch();
  const errors = [];
  const open = async () => {
    const page = await browser.newPage({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 844 },
      baseURL,
      locale: "es-EC",
      timezoneId: "America/Guayaquil",
    });
    page.setDefaultTimeout(8000);
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("dialog", (d) => d.accept());
    return page;
  };
  const shot = async (page, name) => {
    await page.evaluate(() => scrollTo(0, 0));
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(
      1,
    );
    await page.screenshot({ path: dir + engine.name() + "-" + name + ".png", animations: "disabled" });
  };
  const register = async (p, username) => {
    await p.goto("/#progress");
    await p.locator('a[href="#social"]').first().tap();
    await btn(p, "Entrar o crear cuenta").tap();
    await btn(p, "Registrarme").tap();
    const pw = randomUUID();
    await p.getByLabel("Usuario de Tempofoil").fill(username);
    await p.getByLabel("Contraseña de Tempofoil").fill(pw);
    await btn(p, "Crear cuenta").tap();
    await text(p, "Amigos y comunidad").waitFor();
    return pw;
  };
  try {
    const a = await open(),
      b = await open(),
      third = await open();
    const pw = await register(a, "marfil");
    await text(a, "Código de recuperación").tap();
    await a.getByLabel("Contraseña actual", { exact: true }).fill(pw);
    await btn(a, "Generar código").tap();
    const code = await a.locator("details output").innerText();
    expect(code.length).toBe(32);
    await btn(a, "Ocultar").tap();
    await btn(a, "Salir").tap();
    await text(a, "¿Olvidaste tu contraseña?").tap();
    await a.getByLabel("Nombre de cuenta", { exact: true }).fill("marfil");
    await a.getByLabel("Código de un solo uso").fill(code);
    const next = randomUUID();
    await a.getByLabel(/Nueva contraseña/).fill(next);
    await btn(a, "Cambiar contraseña").tap();
    await a.getByText(/Contraseña cambiada/).waitFor();
    await a.getByLabel("Usuario de Tempofoil").fill("marfil");
    await a.getByLabel("Contraseña de Tempofoil").fill(next);
    await btn(a, "Iniciar sesión").tap();
    await text(a, "Amigos y comunidad").tap();
    await a.locator(".friend-editor summary").tap();
    await a.getByLabel("Nombre visible").fill("Marfil");
    await a.getByLabel(/Aparecer en búsquedas/).check();
    await btn(a, "Guardar perfil").tap();
    await a.getByText("Perfil guardado.").waitFor();
    for (const [p, name] of [
      [b, "olivo"],
      [third, "torre"],
    ]) {
      await register(p, name);
      await text(p, "Amigos y comunidad").tap();
      await p.locator(".friend-editor summary").waitFor();
    }
    await b.locator("#friend-search").fill("marfil");
    await btn(b, "Buscar").tap();
    await btn(b, "Enviar solicitud").tap();
    await btn(b, "Cancelar solicitud").waitFor();
    await btn(a, "Actualizar").tap();
    await btn(a, "Aceptar").tap();
    await a.getByText(/Mis amigos · 1/).waitFor();
    await shot(a, "amigos");
    const contests = async (p) => {
      await p.locator('a[href="#social/contests"]').tap();
      await btn(p, "Tabla").waitFor();
    };
    await contests(a);
    await a.locator(".tf-contest-privacy summary").tap();
    await a.locator(".tf-contest-privacy select").selectOption("friends");
    await expect(a.locator(".tf-contest-privacy select")).toHaveValue("friends");
    await a
      .locator("article")
      .filter({ hasText: "Italiana de prueba" })
      .getByRole("button", { name: "Inscribirme" })
      .tap();
    await btn(a, "Empezar").tap();
    await expect(a.locator(".tf-contest-game [data-square]")).toHaveCount(64);
    await shot(a, "reto");
    for (const square of ["e2", "e4"]) await a.locator('[data-square="' + square + '"]').tap();
    await btn(a, "Enviar respuesta").tap();
    await btn(a, "Historial").tap();
    await a.getByText(/Correcta · 28/).waitFor();
    await shot(a, "resultado");
    for (const p of [b, third]) {
      await contests(p);
      await btn(p, "Tabla").tap();
      if (p === third) {
        await p.getByText(/Sin resultados compartidos/).waitFor();
        await expect(p.locator(".tf-contests")).not.toContainText("@marfil");
      } else {
        await expect(p.locator(".tf-contests tbody")).toContainText("@marfil");
        await shot(p, "clasificacion");
        await p.setViewportSize({ width: 1440, height: 900 });
        await shot(p, "escritorio");
      }
    }
    await a.context().setOffline(true);
    await a.getByRole("heading", { name: "Sin conexión" }).waitFor();
    await shot(a, "offline");
    await a.context().setOffline(false);
    await btn(a, "Jugar").waitFor();
    await expect(a.locator(".tf-social>header")).toContainText("@marfil");
    expect(errors).toEqual([]);
    console.log(
      engine.name(),
      "account recovery, friendship, event, answer, opt-in ranking, isolation, reconnection passed",
    );
  } finally {
    await browser.close();
    server.close();
  }
}
