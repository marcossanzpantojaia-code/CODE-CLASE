import { type Page, expect, test } from "@playwright/test";

function watchConsole(page: Page) {
  const messages: string[] = [];
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && messages.push(m.text()));
  page.on("pageerror", (e) => messages.push(e.message));
  return messages;
}

test.describe("/crear", () => {
  test("carga con una pieza ya elegida en cada apartado, sin errores ni scroll horizontal", async ({
    page,
  }) => {
    const messages = watchConsole(page);
    await page.goto("/crear");
    await expect(page.getByRole("heading", { level: 1, name: "Crea tu web por partes" })).toBeVisible();
    const steps = page.locator("[data-paso]");
    const n = await steps.count();
    expect(n).toBeGreaterThanOrEqual(4);
    for (let i = 0; i < n; i++) await expect(steps.nth(i).locator("input:checked")).toHaveCount(1);
    await page.waitForLoadState("networkidle");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
    expect(messages).toEqual([]);
  });

  test("copia el prompt de la web con lo elegido, el nombre del negocio y sin huecos", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/crear");
    await page.getByLabel("Nombre del negocio (opcional)").fill("Café Norte");
    // Letras: ninguna. El resto, lo que venga elegido.
    await page.locator('[data-paso="texto"]').getByText("Ninguna", { exact: true }).click();
    await page.getByRole("complementary").getByRole("button", { name: "Copiar el prompt de mi web" }).click();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text.startsWith("# Prompt de mi web: Café Norte")).toBe(true);
    expect(text).toContain("## 3. Reglas de convivencia");
    expect(text).not.toMatch(/\{\{|<!--/);
    expect(text).not.toContain("Letras:");
    // El título de cada pieza elegida (segunda columna del resumen) está en el prompt.
    const titles = await page.locator("[data-resumen] li > span:last-child").allTextContents();
    for (const title of titles.filter((t) => t !== "Ninguna")) expect(text).toContain(title);
  });

  test("las opciones de una pieza y el color de marca llegan al prompt y a las demos", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/crear");
    const prompt = page.locator("[data-prompt-web]");

    // Opciones del fondo: cambiar su color de fondo por su campo hexadecimal.
    const opciones = page.locator('[data-opciones="fondos"]');
    await opciones.locator("summary").click();
    const hex = opciones.getByLabel("Color de fondo", { exact: true });
    await hex.fill("#123456");
    await hex.blur();
    await expect(prompt).toContainText("#123456");

    // Color de marca con un botón: se aplica al momento a todas las piezas que lo tengan.
    const aside = page.getByRole("complementary");
    await aside.getByRole("button", { name: "Rosa", exact: true }).click();
    await expect(aside.getByRole("button", { name: "Rosa", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator("[data-marca]")).toContainText("Aplicado a");
    expect(((await prompt.textContent()) ?? "").split("#d6487e").length - 1).toBeGreaterThanOrEqual(3);
    // Y cualquier otro color con el campo «Otro color».
    const otro = aside.getByLabel("Otro color", { exact: true });
    await otro.fill("#a1b2c3");
    await otro.blur();
    await expect(aside.getByRole("button", { name: "Rosa", exact: true })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    const text = (await prompt.textContent()) ?? "";
    expect(text.split("#a1b2c3").length - 1).toBeGreaterThanOrEqual(3);

    // Las demos de las piezas elegidas, en marcha.
    const demos = page.locator("[data-en-marcha] iframe");
    await expect(demos).toHaveCount(
      await page.locator("[data-resumen] li").filter({ hasNotText: "Ninguna" }).count(),
    );
  });

  test("«Ver mi web montada» junta las piezas en una página y la transición cambia de página", async ({
    page,
  }) => {
    const messages = watchConsole(page);
    await page.goto("/crear");
    await page.getByLabel("Nombre del negocio (opcional)").fill("Café Norte");
    await page.getByRole("button", { name: "Ver la vista previa de tu web en grande" }).click();
    await page.locator("[data-ver-montada]").click();
    await expect(page).toHaveURL(/\/crear\/vista\?/);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "Web de ejemplo" })).toContainText("Café Norte");
    // Fondo, titular, capa de transición y secciones de la portada, del objeto, del scroll y de la microinteracción.
    await expect(page.locator("iframe[data-capa]")).toHaveCount(7);
    // El titular recibe el nombre del negocio.
    // Se busca la capa del titular (lleva el texto); la página anterior puede dejar otros marcos un instante.
    const isLetras = (url: string) => url.includes("text-scramble/preview") && url.includes("texto=");
    await expect.poll(() => page.frames().some((f) => isLetras(f.url()))).toBe(true);
    const letras = page.frames().find((f) => isLetras(f.url()))!;
    await expect
      .poll(() => letras.evaluate(() => document.querySelector("h1")?.getAttribute("aria-label")))
      .toBe("CAFÉ NORTE");
    // Las capas se ven a través: si el esquema de color del iframe no coincide con el de su documento
    // (la app es dark y las demos no declaran ninguno), el navegador lo pinta opaco y tapa la página.
    const schemes = await page
      .locator("iframe[data-capa]")
      .evaluateAll((frames) => frames.map((f) => getComputedStyle(f).colorScheme));
    expect(schemes.every((s) => s === "light")).toBe(true);
    await expect
      .poll(() => letras.evaluate(() => getComputedStyle(document.documentElement).colorScheme))
      .toBe("normal");
    // La transición tapa la página, avisa y se cambia de página.
    await page.getByRole("button", { name: "Proyectos" }).click();
    await expect(page.locator('[data-pagina="proyectos"]')).toBeVisible({ timeout: 3000 });
    // La pareja de Tipografía (la primera, ya elegida) se aplica a los titulares de la página.
    // (el titular y el nombre de la navegación, que usa la utilidad font-display).
    for (const title of [page.locator('[data-pagina="proyectos"] h1'), page.locator("nav span").first()])
      await expect
        .poll(() => title.evaluate((el) => getComputedStyle(el).fontFamily))
        .toMatch(/^"?Libre Franklin/);
    await expect
      .poll(() => page.evaluate(() => document.fonts.check('700 40px "Libre Franklin"')))
      .toBe(true);
    expect(messages).toEqual([]);
  });

  test("la vista previa en vivo se ve en el constructor y cambia al elegir un color", async ({
    page,
    isMobile,
  }) => {
    const messages = watchConsole(page);
    await page.goto("/crear");
    // La miniatura carga la web montada dentro de la app (marco, sin enlace de volver).
    const isPreview = (url: string) => url.includes("/crear/vista?") && url.includes("marco=1");
    await expect.poll(() => page.frames().filter((f) => isPreview(f.url())).length).toBe(1);
    const thumb = page.frames().find((f) => isPreview(f.url()))!;
    await expect(thumb.getByRole("navigation", { name: "Web de ejemplo" })).toBeVisible();
    await expect(thumb.getByRole("link", { name: "Volver al constructor" })).toHaveCount(0);
    // Un color con un botón: la miniatura lo recibe al momento, sin recargarse.
    await page.getByRole("complementary").getByRole("button", { name: "Turquesa", exact: true }).click();
    await expect.poll(() => thumb.evaluate(() => location.search)).toContain("1d8f8a");
    await page.getByLabel("Nombre del negocio (opcional)").fill("Café Norte");
    await expect(thumb.getByRole("navigation", { name: "Web de ejemplo" })).toContainText("Café Norte");

    // A pantalla completa, dentro de la app: en móvil desde la barra de abajo.
    if (isMobile) await page.getByRole("button", { name: "Vista previa", exact: true }).click();
    else await page.getByRole("button", { name: "Ver la vista previa de tu web en grande" }).click();
    const dialog = page.getByRole("dialog", { name: "Vista previa de tu web" });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('iframe[data-vista-previa="grande"]')).toBeVisible();
    // Los colores también están dentro de la vista previa, con el elegido marcado.
    await expect(dialog.getByRole("button", { name: "Turquesa", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await dialog.getByRole("button", { name: "Azul", exact: true }).click();
    await expect.poll(() => thumb.evaluate(() => location.search)).toContain("2f5bd8");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(
      page.getByRole("complementary").getByRole("button", { name: "Azul", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(messages).toEqual([]);
  });

  test("avisa si el titular no se lee sobre el fondo y lo arregla con un clic", async ({ page }) => {
    await page.goto("/crear");
    const aviso = page.locator('[data-paso="texto"] ~ [data-aviso-contraste]');
    await expect(aviso).toHaveCount(0);
    // El titular por líneas es oscuro y todos los fondos tienen base oscura.
    await page.locator('[data-paso="texto"]').getByText("Titular que emerge por líneas").click();
    await expect(aviso).toBeVisible();
    await expect(aviso).toContainText("4,5:1");
    await aviso.getByRole("button", { name: "Usar texto claro" }).click();
    await expect(aviso).toHaveCount(0);
  });

  test("el nombre del negocio va al rótulo de la cortina, salvo si se cambia a mano", async ({ page }) => {
    await page.goto("/crear");
    await page.locator('[data-paso="transiciones"]').getByText("Cortina con borde curvo").click();
    const opciones = page.locator('[data-opciones="transiciones"]');
    await opciones.locator("summary").click();
    const rotulo = opciones.getByLabel("Texto en la cortina");
    await expect(rotulo).toHaveValue("alba");
    await page.getByLabel("Nombre del negocio (opcional)").fill("Café Norte");
    await expect(rotulo).toHaveValue("Café Norte");
    await rotulo.fill("Hola");
    await page.getByLabel("Nombre del negocio (opcional)").fill("Café Sur");
    await expect(rotulo).toHaveValue("Hola");
  });

  test("las piezas se eligen con el teclado (grupo de radios)", async ({ page, isMobile }) => {
    test.skip(isMobile, "El teclado se prueba en escritorio.");
    await page.goto("/crear");
    const group = page.locator('[data-paso="fondos"]');
    await group.locator("input:checked").focus();
    await page.keyboard.press("ArrowRight");
    await expect(group.locator("input").nth(1)).toBeChecked();
  });

  test("el inicio y la cabecera llevan al constructor", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Crear mi web por partes" }).click();
    await expect(page).toHaveURL(/\/crear$/);
    await expect(page.getByRole("link", { name: "Crear web" })).toHaveAttribute("aria-current", "page");
  });
});
