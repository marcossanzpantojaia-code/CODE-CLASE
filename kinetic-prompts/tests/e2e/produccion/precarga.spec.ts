import { type Locator, type Page, expect, test } from "@playwright/test";

import {
  apuntarPortadasAlLlegar,
  portadas,
  portadasAlLlegar,
  portadasDescargadas,
  vigilarConsola,
} from "../portadas-premium";
import { abrirMenu } from "../menu";

/**
 * Contra el build de producción (proyecto «produccion» de playwright.config.ts): solo ahí precarga Next las rutas
 * de los enlaces. En Inicio, el menú y el pie enlazan a Premium. Antes, al precargar /premium, Inicio se quedaba
 * con un <link rel="preload"> por cada portada que nadie usaba, y Chrome avisaba a los pocos segundos («preloaded
 * using link preload but not used within a few seconds»).
 */

/** Peticiones con las que Next precarga /premium (trozos de su payload). */
function precargasDePremium(page: Page) {
  const pedidas: string[] = [];
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (url.pathname === "/premium" && url.searchParams.has("_rsc")) pedidas.push(url.href);
  });
  return pedidas;
}

/**
 * Abre Inicio, enseña el enlace a Premium con `mostrar`, espera 10 s y comprueba que no queda ningún aviso de
 * precarga. Después navega por ese enlace y comprueba que las portadas ya estaban cargadas al aparecer.
 */
async function comprobarDesde(page: Page, mostrar: () => Promise<Locator>) {
  const consola = vigilarConsola(page);
  const precargas = precargasDePremium(page);
  await page.goto("/");
  expect(await portadasDescargadas(page)).toBe(0);

  const enlace = await mostrar();
  await expect.poll(() => precargas.length, { message: "Next no ha precargado /premium" }).toBeGreaterThan(0);
  await expect
    .poll(() => portadasDescargadas(page), { message: "Inicio no ha calentado las portadas" })
    .toBe(portadas.length);

  // Chrome avisa unos 3 s después de insertar una precarga que nadie usa: 10 s dejan margen. Si algo la usa (por
  // ejemplo, el calentado pide la misma imagen), Chrome no avisa, pero Inicio no debe llevar esas precargas igualmente:
  // por eso también se miran los <link> del documento.
  await page.waitForTimeout(10_000);
  expect(consola).toEqual([]);
  await expect(page.locator('link[rel="preload"][href^="/contenido/webs/"]')).toHaveCount(0);

  await apuntarPortadasAlLlegar(page);
  await enlace.click();
  await expect(page).toHaveURL(/\/premium$/);
  await expect.poll(() => portadasAlLlegar(page)).toEqual(portadas.map(() => true));
  expect(consola).toEqual([]);
}

test.describe("Producción: Inicio precarga Premium sin avisos y sus portadas llegan listas", () => {
  // Diez segundos de espera, más la carga de Inicio y la navegación.
  test.describe.configure({ timeout: 60_000 });

  test("desde el menú", async ({ page }) => {
    await comprobarDesde(page, async () => {
      await abrirMenu(page);
      return page.getByRole("link", { name: "Ver Premium" });
    });
  });

  test("desde el pie", async ({ page }) => {
    await comprobarDesde(page, async () => {
      const enlace = page.locator('footer a[href="/premium"]');
      await enlace.scrollIntoViewIfNeeded();
      await enlace.hover();
      return enlace;
    });
  });
});
