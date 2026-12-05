import { type Page, expect, test } from "@playwright/test";

import { getPublishedAnimations } from "../../lib/content";

function watchConsole(page: Page) {
  const messages: string[] = [];
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && messages.push(m.text()));
  page.on("pageerror", (e) => messages.push(e.message));
  return messages;
}

const published = getPublishedAnimations();
// Las pruebas que recorren todo el catálogo crecen con él: unos 1,5 s por pieza, y nunca menos de 30 s.
const catalogTimeout = Math.max(30_000, published.length * 1_500);
const blinds = published.find((i) => i.slug === "page-transition-blinds")!;

test.describe("/animaciones", () => {
  test("muestra las animaciones publicadas sin errores ni scroll horizontal", async ({ page }) => {
    const messages = watchConsole(page);
    await page.goto("/animaciones");
    await expect(page.getByRole("heading", { level: 1, name: /así lo quiero/ })).toBeVisible();
    await expect(page.locator("[data-galeria] > li")).toHaveCount(published.length);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(messages).toEqual([]);
  });

  test("al pulsar una tarjeta se abre el panel con la demo, las opciones y el prompt", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const messages = watchConsole(page);
    await page.goto("/animaciones");
    const tile = page.getByRole("button", { name: new RegExp(`^${blinds.title}, nivel`) });
    await tile.click();
    const dialog = page.getByRole("dialog", { name: blinds.title });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("iframe")).toHaveAttribute("sandbox", "allow-scripts");
    await expect.poll(() => page.frames().some((f) => f.url().includes(`${blinds.slug}/preview`))).toBe(true);
    const demo = page.frames().find((f) => f.url().includes(`${blinds.slug}/preview`));
    await demo!.waitForLoadState("load");
    const before = await demo!.evaluate(() => document.querySelectorAll(".tira").length);

    // Cambiar una opción reescribe el prompt y actualiza la demo en vivo.
    const prompt = dialog.locator("[data-prompt]");
    await expect(prompt).toContainText("24 tiras");
    await dialog.getByRole("slider", { name: "Número de tiras" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(prompt).toContainText("25 tiras");
    await expect.poll(() => demo!.evaluate(() => document.querySelectorAll(".tira").length)).not.toBe(before);

    // «Tu proyecto» deja solo las instrucciones de ese tipo de proyecto.
    await dialog.getByRole("button", { name: "Next.js", exact: true }).click();
    await expect(prompt).toContainText("TransitionLink");
    await expect(prompt).not.toContainText("Astro o HTML de varias páginas");

    // Lo copiado es exactamente lo que se ve.
    await dialog.getByRole("button", { name: "Copiar prompt" }).click();
    await expect(dialog.getByRole("button", { name: "Copiado" })).toBeVisible();
    const shown = await prompt.textContent();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(shown);

    // Escape cierra y el foco vuelve a la tarjeta.
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(tile).toBeFocused();
    expect(messages).toEqual([]);
  });

  test("cada elemento publicado abre su panel y copia un prompt sin {{variables}}", async ({
    page,
    context,
  }) => {
    test.setTimeout(catalogTimeout);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/animaciones");
    for (const item of published) {
      await page.getByRole("button", { name: new RegExp(`^${item.title}, nivel`) }).click();
      const dialog = page.getByRole("dialog", { name: item.title });
      await dialog.getByRole("button", { name: "Copiar prompt" }).click();
      const text = await page.evaluate(() => navigator.clipboard.readText());
      expect(text.startsWith(`# ${item.title}`)).toBe(true);
      expect(text).not.toMatch(/\{\{|<!--/);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });

  test("en el panel, cada demo carga todas sus imágenes y fuentes", async ({ page }) => {
    test.setTimeout(catalogTimeout);
    await page.goto("/animaciones");
    for (const item of published) {
      await page.getByRole("button", { name: new RegExp(`^${item.title}, nivel`) }).click();
      const dialog = page.getByRole("dialog", { name: item.title });
      await expect(dialog.locator("iframe")).toBeVisible();
      // El marco puede tardar un instante en tener su dirección: se espera a que aparezca.
      await expect.poll(() => page.frames().some((f) => f.url().includes(`${item.slug}/preview`))).toBe(true);
      const demo = page.frames().find((f) => f.url().includes(`${item.slug}/preview`))!;
      await demo.waitForLoadState("load");
      // Una imagen oculta con loading="lazy" (p. ej. las fotos no elegidas de «Foto con velo») aún no se ha
      // pedido: no está rota. Las visibles sí tienen que haber cargado.
      const broken = await demo.evaluate(() =>
        [...document.images]
          .filter((img) => !(img.loading === "lazy" && !img.checkVisibility()))
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.src),
      );
      expect(broken, `${item.slug}: imágenes sin cargar`).toEqual([]);
      // Las fuentes se piden con CORS y el iframe tiene sandbox (origen opaco): sin la cabecera
      // Access-Control-Allow-Origin de /contenido/ (next.config.ts) no cargarían.
      const fonts = await demo.evaluate(async () => {
        await document.fonts.ready;
        const all = [...document.fonts];
        return {
          errors: all.filter((f) => f.status === "error").map((f) => f.family),
          loaded: all.filter((f) => f.status === "loaded").map((f) => f.family),
        };
      });
      expect(fonts.errors, `${item.slug}: fuentes sin cargar`).toEqual([]);
      if (item.slug === "typography-pairs") expect(fonts.loaded).toContain("Libre Franklin");
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });

  test("sin resultados, dice lo buscado y propone tres apartados que llevan a sus efectos", async ({
    page,
  }) => {
    const messages = watchConsole(page);
    await page.goto("/animaciones");
    const buscador = page.getByLabel("Buscar efectos");
    await buscador.fill("zzqxw");
    await expect(
      page.getByRole("heading", { level: 2, name: "Todavía no encontramos «zzqxw»." }),
    ).toBeVisible();
    const sugeridos = page.getByRole("group", { name: "Apartados sugeridos" }).getByRole("button");
    await expect(sugeridos).toHaveCount(3);

    // El primero lleva a su apartado con todos sus efectos: se borra la búsqueda y se marca el apartado.
    const texto = (await sugeridos.first().textContent()) ?? "";
    const [, nombre, total] = texto.match(/^(.+) \((\d+)\)$/) ?? [];
    expect(nombre, `«${texto}» no es «Apartado (n)»`).toBeTruthy();
    await sugeridos.first().click();
    await expect(buscador).toHaveValue("");
    await expect(
      page.getByRole("group", { name: "Apartado", exact: true }).getByRole("button", { name: texto }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("[data-galeria] > li")).toHaveCount(Number(total));
    expect(messages).toEqual([]);
  });

  test("el inicio lleva a la galería", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Ver la biblioteca" }).click();
    await expect(page).toHaveURL(/\/animaciones$/);
  });
});
