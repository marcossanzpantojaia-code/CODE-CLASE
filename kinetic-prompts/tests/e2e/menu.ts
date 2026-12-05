import { type Page, expect } from "@playwright/test";

/**
 * Abre el menú de la cabecera. Se reintenta: si se pulsa «Menú» mientras la página aún hidrata (pasa al cargar la
 * máquina, con muchos tests a la vez), el clic se pierde y el menú no se abre.
 */
export async function abrirMenu(page: Page) {
  const menu = page.getByRole("dialog");
  await expect(async () => {
    if (!(await menu.isVisible())) await page.getByRole("button", { name: "Menú" }).click({ timeout: 2000 });
    await expect(menu).toBeVisible({ timeout: 1000 });
  }).toPass();
}
