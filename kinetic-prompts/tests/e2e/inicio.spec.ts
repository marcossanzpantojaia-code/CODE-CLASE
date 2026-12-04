import { type Page, type Request, expect, test } from "@playwright/test";

/** Demos de las webs premium: archivos estáticos servidos desde public/contenido, no rutas de la app. */
const DEMO = /^\/contenido\/webs\/[^/]+\/preview\/index\.html$/;

/** Tiempo que se deja al programador de precargas de Next con las tarjetas a la vista. */
const VENTANA_PRECARGA = 2_000;

/** Petición de React Server Components: así pide Next una ruta de la app al precargarla o al navegar a ella. */
function esRsc(req: Request) {
  return new URL(req.url()).searchParams.has("_rsc") || req.headers()["rsc"] === "1";
}

/** Abre Inicio, baja hasta «Lo más destacado» y devuelve la rejilla de tarjetas. */
async function bajarADestacados(page: Page) {
  await page.goto("/");
  const seccion = page.getByRole("region", { name: "Lo más destacado" });
  await seccion.getByRole("heading", { level: 2 }).evaluate((h) => h.scrollIntoView({ block: "start" }));
  return seccion.getByRole("list");
}

test.describe("Inicio · «Lo más destacado»", () => {
  test("no pide como rutas de la app (RSC) las demos de las webs premium", async ({ page }) => {
    const rsc: string[] = [];
    page.on("request", (req) => {
      if (esRsc(req)) rsc.push(new URL(req.url()).pathname);
    });
    const tarjetas = await bajarADestacados(page);
    // Con <Link> bastaría estar a la vista para precargar; pasar el ratón (intención de navegar) le da prioridad.
    for (const enlace of await tarjetas.locator('a[href^="/contenido/"]').all()) await enlace.hover();
    await page.waitForTimeout(VENTANA_PRECARGA);
    // Next solo precarga en producción: con `next dev` (el servidor que arranca `npm run test:e2e`) no sale ninguna
    // petición RSC y la prueba no demostraría nada, así que se omite. Para que cuente: `npm run build && npm run
    // start` y, con ese servidor en marcha, `npx playwright test tests/e2e/inicio.spec.ts`.
    test.skip(
      rsc.length === 0,
      "Sin precargas (next dev): esta prueba solo vale contra un build de producción",
    );
    expect(rsc.filter((ruta) => DEMO.test(ruta))).toEqual([]);
  });

  test("Corvo y Basalto abren su demo en otra pestaña", async ({ page, context }) => {
    const tarjetas = await bajarADestacados(page);
    for (const [nombre, slug] of [
      ["Corvo", "corvo"],
      ["Basalto", "basalto"],
    ]) {
      const enlace = tarjetas.getByRole("link", { name: `${nombre} (se abre en una pestaña nueva)` });
      const [pestana] = await Promise.all([context.waitForEvent("page"), enlace.click()]);
      await expect(pestana).toHaveURL((url) => url.pathname === `/contenido/webs/${slug}/preview/index.html`);
      await pestana.close();
    }
    await expect(page).toHaveURL((url) => url.pathname === "/");
  });

  test("las piezas de la biblioteca navegan dentro de la app, en la misma pestaña y sin recargar", async ({
    page,
    context,
  }) => {
    const tarjetas = await bajarADestacados(page);
    const pieza = tarjetas.locator('a[href^="/animaciones#"]').first();
    const destino = await pieza.getAttribute("href");
    // Una marca en la ventana: si el clic recargara el documento, desaparecería.
    await page.evaluate(() => Object.assign(window, { kpSinRecarga: true }));
    await pieza.click();
    await expect(page).toHaveURL((url) => url.pathname + url.hash === destino, { timeout: 20_000 });
    await expect(page.getByRole("heading", { level: 1, name: /así lo quiero/ })).toBeVisible();
    expect(await page.evaluate(() => "kpSinRecarga" in window)).toBe(true);
    expect(context.pages()).toHaveLength(1);
  });
});
