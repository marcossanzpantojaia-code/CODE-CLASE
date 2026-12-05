import { expect, test } from "@playwright/test";

import {
  apuntarPortadasAlLlegar,
  portadas,
  portadasAlLlegar,
  portadasDescargadas,
  vigilarConsola,
} from "./portadas-premium";
import { abrirMenu } from "./menu";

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
    // desarrollo Next no precarga, así que se pide el payload como lo pide el router. La precarga real se prueba
    // contra el build de producción en tests/e2e/produccion/.
    const respuesta = await request.get("/premium", { headers: { RSC: "1" } });
    expect(respuesta.ok()).toBe(true);
    const payload = await respuesta.text();
    expect(payload).toContain(portadas[0]);
    expect(payload).not.toMatch(/:HL\["\/contenido\/webs\/[^"]+","image"/);
  });

  test("al abrir el menú, Inicio calienta las portadas sin <link rel=preload> y Premium las tiene listas al llegar", async ({
    page,
  }) => {
    const consola = vigilarConsola(page);
    await page.goto("/");
    expect(await portadasDescargadas(page)).toBe(0);

    await abrirMenu(page);
    await expect.poll(() => portadasDescargadas(page)).toBe(portadas.length);
    await expect(page.locator('link[rel="preload"][href^="/contenido/webs/"]')).toHaveCount(0);

    await apuntarPortadasAlLlegar(page);
    await page.getByRole("link", { name: "Ver Premium" }).click();
    await expect(page).toHaveURL(/\/premium$/);
    await expect.poll(() => portadasAlLlegar(page)).toEqual(portadas.map(() => true));
    expect(consola).toEqual([]);
  });
});
