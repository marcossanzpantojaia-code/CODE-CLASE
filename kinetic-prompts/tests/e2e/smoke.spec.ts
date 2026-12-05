import { expect, test } from "@playwright/test";

test("la página de inicio carga sin errores de consola", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  const response = await page.goto("/");

  expect(response?.ok()).toBe(true);
  await expect(page).toHaveTitle("Kinetic Prompts");
  await expect(page.getByRole("heading", { level: 1, name: /Webs que se mueven como cine\./ })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  expect(errors).toEqual([]);
});

test("una dirección que no existe responde 404 en español y lleva de vuelta a Inicio", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    // El aviso del propio 404 del documento es esperado; cualquier otro error, no.
    const delDocumento =
      /status of 404/.test(message.text()) && message.location().url.endsWith("/no-existe");
    if (message.type() === "error" && !delDocumento) errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  const response = await page.goto("/no-existe");

  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle("Página no encontrada · Kinetic Prompts");
  await expect(page.getByRole("heading", { level: 1, name: "Esta página no existe." })).toBeVisible();
  await expect(page.getByText(/could not be found/i)).toHaveCount(0);
  await page.getByRole("link", { name: "Ir a Inicio" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: /Webs que se mueven como cine\./ })).toBeVisible();
  expect(errors).toEqual([]);
});
