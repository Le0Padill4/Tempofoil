import type { AddressInfo } from "node:net";
import { expect, test } from "@playwright/test";
import { createServer } from "vite";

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
            "= localTeacher;",
            `= {version:1,methods:{
             detectMistakePatterns:({facts})=>({concepts:facts.lessons?.[0]?.completed?.length?[{id:"sample",summary:"Patrón del guion"}]:[]}),
             calculateConceptMastery:({conceptId})=>({conceptId,mastery:27}),
             generatePersonalExercise:()=>({id:"one",kind:"single",version:"q1",difficulty:3,fen:"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",objective:"Decisión personal del guion"}),
             listLessons:()=>({lessons:[{id:"external-1",title:"Taller de prueba",version:"v1",objective:"Prueba de integración",difficulty:2,concepts:["fixture"],category:"fundamentals"}]}),
             generateLesson:()=>({id:"external-1",title:"Taller de prueba",version:"v1",objective:"Prueba de integración",difficulty:2,concepts:["fixture"],category:"fundamentals",exercises:[{id:"q",kind:"single",objective:"Jugada de prueba",fen:"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"}]}),
             generateTrainingPlan:({minutes,facts})=>({activities:facts.choices.slice(0,2).map(({id},i)=>({id,exerciseId:id,kind:"opening",title:"Plan de prueba "+minutes,reason:"Objetivo verificado "+i}))}),
             evaluateStudentMove:({move,uci,lessonId})=>(lessonId==="external-1"||lessonId?.startsWith("personal-"))&&move==="e4"?{verdict:"correct",summary:"Respuesta de prueba",complete:true,mastery:43}:move==="Bb5" && uci==="f1b5" ? {verdict:"alternative",summary:"Variante de prueba verificada."}:{verdict:"retry",summary:"Bc4"}}};`,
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
    for (const minutes of [15, 30, 10]) {
      const duration = home.getByRole("button", { name: minutes + " min", exact: true });
      await duration.tap();
      await expect(duration).toHaveAttribute("aria-pressed", "true");
      await expect(home.locator(".home-copy h2")).toHaveText("Plan de prueba " + minutes);
    }
    await home.locator(".home-begin").tap();
    await expect(home.locator(".count")).toHaveText("1 / 2");
    await home.reload();
    await expect(home.locator(".count")).toHaveText("1 / 2");
    await home.goto(new URL("/#academy", page.url()).href);
    await home.getByLabel("Dificultad", { exact: true }).selectOption("2");
    await home.locator(".academy-open").filter({ hasText: "Taller de prueba" }).tap();
    for (const sq of ["e2", "e4"]) await home.locator('[data-square="' + sq + '"]').tap();
    await home.getByRole("button", { name: "Terminar" }).tap();
    await expect(home.locator(".academy")).toContainText("43%");
    await expect(home.locator("main")).toHaveAttribute("aria-busy", "false");
    await home.reload();
    await expect(home.locator(".academy")).toContainText("1/1");
    await home.getByRole("button", { name: "Ver todos los temas" }).tap();
    await home.getByText("Tus temas de práctica").tap();
    await home.getByRole("button", { name: "Patrón del guion" }).tap();
    await expect(home.locator(".academy")).toContainText("27%");
    await home.getByRole("button", { name: "Preparar ejercicio" }).tap();
    await home.getByRole("button", { name: "Practicar este tema" }).tap();
    await expect(home.locator("main")).toContainText("Decisión personal del guion");
    await expect(home.locator("main")).toHaveAttribute("aria-busy", "false");
    await home.reload();
    await expect(home.locator("main")).toContainText("Decisión personal del guion");
    for (const sq of ["e2", "e4"]) await home.locator('[data-square="' + sq + '"]').tap();
    await home.getByRole("button", { name: "Terminar" }).tap();
    await expect(home.locator(".academy")).toContainText("43%");
    await fresh.close();
    await context.close();
  } finally {
    await vite.close();
  }
});
