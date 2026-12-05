import { devices, expect, test } from "@playwright/test";

/**
 * Contra el build de producción: ahí el HTML del constructor llega tarde (va detrás de los datos de todas las piezas)
 * y la página ya está hidratada cuando aparece. Si en ese momento cambia el valor de algún contexto de más arriba,
 * React no sabe si el constructor lo usa: tira el HTML del servidor y lo vuelve a montar en el navegador (trabajo
 * doble, y lo escrito o elegido durante la carga se pierde). Pasaba siempre en el móvil: el proveedor de avisos de
 * Radix envolvía toda la app y cambiaba su contexto al montar su zona de avisos (components/ui/toast.tsx).
 */
const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch } = devices["Pixel 7"];
test.use({ viewport, userAgent, deviceScaleFactor, isMobile, hasTouch });

test("en el móvil, el constructor que llega del servidor se hidrata: no se vuelve a montar en el navegador", async ({
  page,
}) => {
  for (let vez = 1; vez <= 3; vez++) {
    const respuesta = await page.goto("/crear");
    // El id que puso el servidor: al hidratar, React conserva el nodo y su id; al volver a montarlo, crea otro.
    const id = /<label for="([^"]+)"[^>]*>Nombre del negocio/.exec(await respuesta!.text())?.[1];
    expect(id, "el servidor no ha pintado el constructor").toBeTruthy();
    // Con el apartado abierto, React ya se ha hecho cargo del constructor (hidratándolo o montándolo de nuevo).
    await expect(async () => {
      await page.evaluate(() => (location.hash = "paso-fondos"));
      await expect(page.locator("#paso-fondos")).toBeVisible({ timeout: 1000 });
    }).toPass();
    await expect(
      page.getByRole("textbox", { name: "Nombre del negocio (opcional)" }),
      `carga ${vez}: el constructor se ha vuelto a montar en el navegador`,
    ).toHaveAttribute("id", id!);
  }
});
