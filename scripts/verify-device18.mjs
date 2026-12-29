import { expect, chromium, webkit } from "@playwright/test";
import { once } from "node:events";
import { createApp } from "../server/index.mjs";
if (!process.argv[2]) throw Error("Provide the directory of a device demo build.");
const server = createApp({ dataDir: ":memory:", dist: process.argv[2] });
server.listen(0, "127.0.0.1");
await once(server, "listening");
try {
  for (const engine of [chromium, webkit]) {
    const b = await engine.launch();
    try {
      const p = await b.newPage({
        locale: "es-EC",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        baseURL: "http://127.0.0.1:" + server.address().port,
      });
      const endpoints = [];
      p.on("request", (r) => {
        if (r.url().includes("/api/")) endpoints.push(new URL(r.url()).pathname);
      });
      await p.goto("/");
      const btn = (name) => p.getByRole("button", { name, exact: true });
      for (const x of ["1200", "Continuar", "Empezar sin cuenta"]) await btn(x).tap();
      await expect(p.locator(".chess [data-square]")).toHaveCount(64);
      await p.waitForFunction(() => !!navigator.serviceWorker.controller);
      await p.goto("/#settings");
      await expect(p.getByRole("heading", { name: "Tu perfil" })).toBeVisible();
      await expect(p.getByLabel("Usuario de Tempofoil")).toHaveCount(0);
      await p.goto("/#social");
      await expect(p.getByRole("heading", { name: "Aprender", exact: true })).toBeVisible();
      await expect(p.locator('[href^="#social"],[href^="#share"]')).toHaveCount(0);
      await p.goto("/#study/f21db3f039822f3d/w");
      await expect(p.locator(".ds .chess [data-square]")).toHaveCount(64);
      await btn("Mostrar 1.e4").tap();
      await expect(p.locator(".ds")).toHaveAttribute("data-ply", "1");
      await p.context().setOffline(true);
      await p.reload();
      await expect(p.locator(".ds .chess [data-square]")).toHaveCount(64);
      await p.goto("/#today");
      await p.reload();
      await expect(p.locator(".chess [data-square]")).toHaveCount(64);
      expect(endpoints).toEqual([]);
      console.log(engine.name(), "guest + settings + local fallback + offline reload verified");
    } finally {
      await b.close();
    }
  }
} finally {
  server.close();
}
