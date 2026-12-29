import { expect, test } from "@playwright/test";
import { createServer } from "vite";
import type { AddressInfo } from "node:net";

// The fixture can only be installed by this isolated test server. No production query switch.
test("partial learning engine recognizes Bb5 without exposing the Italian answer", async ({ browser }) => {
  const vite = await createServer({
    server: { host: "127.0.0.1", port: 0, hmr: false, watch: null },
    plugins: [
      {
        name: "test-coach",
        enforce: "pre",
        transform(source, file) {
          if (!file.endsWith("src/infrastructure/integrations/learning-engine/index.ts")) return;
          return source.replace(
            "= undefined;",
            `= {version:1,methods:{
             generateTrainingPlan:({minutes,facts})=>({activities:facts.choices.slice(0,2).map(({id},i)=>({id,exerciseId:id,kind:"opening",title:"Plan de prueba "+minutes,reason:"Objetivo verificado "+i}))}),
             evaluateStudentMove:({move,uci})=>move==="Bb5" && uci==="f1b5" ? {verdict:"alternative",summary:"Variante de prueba verificada."}:{verdict:"retry",summary:"Bc4"}}};`,
          );
        },
      },
    ],
  });
  try {
    await vite.listen();
    const context = await browser.newContext({
      locale: "es-EC",
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const page = await context.newPage();
    if (!vite.httpServer) throw Error("test server");
    await page.goto("http://127.0.0.1:" + (vite.httpServer.address() as AddressInfo).port + "/#today");
    const move = async (sq: string) => {
      for (const s of ["f1", sq]) await page.locator('[data-square="' + s + '"]').tap();
    };
    await move("b5");
    await expect(page.locator(".tf-instruction")).toHaveText("Variante de prueba verificada.");
    await expect(page.locator(".tf-cue")).toContainText("Alternativa válida");
    await expect(page.locator(".tf-response")).not.toContainText(/c4/i);
    await expect(page.locator(".chess .arrows,.chess [data-key-square]")).toHaveCount(0);
    await move("e2");
    await expect(page.locator(".tf-cue")).toContainText("Vuelve a intentarlo");
    await expect(page.locator(".tf-response")).not.toContainText(/c4|de prueba/i);
    const fresh = await browser.newContext({
      locale: "es-EC",
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    });
    const home = await fresh.newPage();
    await home.goto(new URL("/#home", page.url()).href);
    await expect(home.locator(".home-copy h2")).toHaveText("Plan de prueba 5");
    await home.locator(".home-options summary").tap();
    await home.getByRole("button", { name: "10 min", exact: true }).tap();
    await expect(home.locator(".home-copy h2")).toHaveText("Plan de prueba 10");
    await home.locator(".home-begin").tap();
    await expect(home.locator(".count")).toHaveText("1 / 2");
    await home.reload();
    await expect(home.locator(".count")).toHaveText("1 / 2");
    await fresh.close();
    await context.close();
  } finally {
    await vite.close();
  }
});
