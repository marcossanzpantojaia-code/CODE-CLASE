import { type Page, expect, test } from "@playwright/test";

import { getPremiumWebs } from "../../lib/premium";

const portadas = getPremiumWebs().map((w) => w.cover);

/** Avisos de Chrome por precargas sin usar («preloaded using link preload but not used within a few seconds»). */
function avisosDePrecarga(page: Page) {
  const avisos: string[] = [];
  page.on("console", (m) => /preload/i.test(m.text()) && avisos.push(m.text()));
  return avisos;
}

/** Cuántas portadas ha descargado ya la página (por cualquier vía). */
function portadasDescargadas(page: Page) {
  return page.evaluate(
    (srcs) =>
      srcs.filter((src) =>
        performance
          .getEntriesByName(new URL(src, location.href).href)
          .some((e) => (e as PerformanceResourceTiming).responseEnd > 0),
      ).length,
    portadas,
  );
}

test.describe("Premium y sus portadas", () => {
  test("en carga directa, la respuesta precarga las portadas y se ven", async ({ page, request }) => {
    // Las portadas son el LCP de Premium: la respuesta tiene que precargarlas, en la cabecera Link o en el HTML.
    expect(portadas.length).toBeGreaterThan(0);
    const respuesta = await request.get("/premium");
    const cabecera = respuesta.headers()["link"] ?? "";
    const html = await respuesta.text();
    for (const src of portadas) {
      const enCabecera = cabecera.includes(`<${src}>; rel=preload; as="image"`);
      const enHtml = html.includes(`<link rel="preload" href="${src}" as="image"/>`);
      expect(enCabecera || enHtml, `${src}: sin precarga en la respuesta`).toBe(true);
    }

    await page.goto("/premium");
    await expect
      .poll(() =>
        page
          .locator("main.kp-pr .kp-p-tarjeta-imagen img")
          .evaluateAll((imgs) => imgs.filter((i) => (i as HTMLImageElement).naturalWidth > 0).length),
      )
      .toBe(portadas.length);
  });

  test("el payload de Premium no lleva pistas de precarga de sus portadas", async ({ request }) => {
    // Next aplica las pistas del payload (filas :HL) en la página donde se está, también cuando solo precarga la ruta
    // (en producción, desde el menú o el pie de Inicio): allí nadie usaba las portadas y Chrome avisaba. En
    // desarrollo Next no precarga, así que se pide el payload como lo pide el router.
    const respuesta = await request.get("/premium", { headers: { RSC: "1" } });
    expect(respuesta.ok()).toBe(true);
    const payload = await respuesta.text();
    expect(payload).toContain(portadas[0]);
    expect(payload).not.toMatch(/:HL\["\/contenido\/webs\/[^"]+","image"/);
  });

  test("al abrir el menú, Inicio calienta las portadas sin <link rel=preload> y Premium las tiene listas al llegar", async ({
    page,
  }) => {
    const avisos = avisosDePrecarga(page);
    await page.goto("/");
    expect(await portadasDescargadas(page)).toBe(0);

    await page.getByRole("button", { name: "Menú" }).click();
    await expect.poll(() => portadasDescargadas(page)).toBe(portadas.length);
    await expect(page.locator('link[rel="preload"][href^="/contenido/webs/"]')).toHaveCount(0);

    await page.getByRole("link", { name: "Ver Premium" }).click();
    await expect(page).toHaveURL(/\/premium$/);
    const listas = await page
      .locator("main.kp-pr .kp-p-tarjeta-imagen img")
      .evaluateAll((imgs) =>
        imgs.map((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0),
      );
    expect(listas).toEqual(portadas.map(() => true));
    expect(avisos).toEqual([]);
  });
});
