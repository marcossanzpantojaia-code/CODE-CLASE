import { type Page, expect, test } from "@playwright/test";

function watchConsole(page: Page) {
  const messages: string[] = [];
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && messages.push(m.text()));
  page.on("pageerror", (e) => messages.push(e.message));
  return messages;
}

/**
 * Abre un apartado del constructor como lo hace su enlace del índice (#paso-<id>).
 * Se reintenta: si el #hash cambia justo mientras hidrata, el router de Next.js lo reescribe con la URL inicial.
 */
async function openStep(page: Page, id: string) {
  await expect(async () => {
    await page.evaluate((id) => (location.hash = `paso-${id}`), id);
    await expect(page.locator(`#paso-${id}`)).toBeVisible({ timeout: 1000 });
  }).toPass();
}

/** Elige una pieza (no «Ninguna») en un apartado de escena opcional. */
async function pickFirst(page: Page, id: string) {
  await openStep(page, id);
  const region = page.locator("#constructor");
  const option = region.locator('input[type="radio"]:not([value="ninguna"])').first();
  await option.locator("xpath=ancestor::label[1]").click();
  await expect(option).toBeChecked();
}

const BASE = ["Fondos", "Transiciones de página", "Tipografía", "Letras"];
const OPCIONALES = ["heros", "objetos", "scroll", "microinteracciones"];

test.describe("/crear", () => {
  test("abre en el índice de apartados: la base viene elegida y las escenas en «Ninguna», sin errores ni scroll horizontal", async ({
    page,
  }) => {
    const messages = watchConsole(page);
    await page.goto("/crear");
    await expect(page.getByRole("heading", { level: 1, name: /siente tuya/ })).toBeVisible();
    const index = page.getByRole("navigation", { name: "Apartados del Constructor" });
    await expect(index).toBeVisible();
    // El resumen de «Tu web» lista solo la base; las escenas de ejemplo no se imponen.
    const resumen = page.locator("[data-resumen] li > a > span:first-child");
    await expect(resumen).toHaveText(BASE);
    // Cada apartado se abre desde su enlace del índice y tiene exactamente una opción elegida.
    for (const label of [...BASE, "Heros", "Scroll"]) {
      await expect(async () => {
        await index.getByRole("link", { name: new RegExp(`^${label}:`) }).click();
        await expect(page.locator("#constructor")).toHaveAttribute("aria-label", label, { timeout: 1000 });
      }).toPass();
      await expect(page.locator('#constructor input[type="radio"]:checked')).toHaveCount(1);
      await page.getByRole("link", { name: "Todos los apartados" }).click();
      await expect(index).toBeVisible();
    }
    await page.waitForLoadState("networkidle");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
    expect(messages).toEqual([]);
  });

  test("cada apartado marca con una cruz solo la pieza elegida y el índice lo enseña", async ({ page }) => {
    await page.goto("/crear");
    const index = page.getByRole("navigation", { name: "Apartados del Constructor" });
    // El índice dice qué hay elegido en cada apartado: la base, con su pieza y su cruz; Heros, sin elegir.
    await expect(index.getByRole("link", { name: "Fondos: Constelación de partículas" })).toBeVisible();
    await expect(index.getByRole("link", { name: "Heros: sin elegir" })).toBeVisible();
    await expect(index.locator('[data-apartado="paso-fondos"] [data-marca-seleccion="elegida"]')).toHaveCount(
      1,
    );
    await expect(index.locator('[data-apartado="paso-heros"] [data-marca-seleccion="vacia"]')).toHaveCount(1);

    // Dentro del apartado, una sola cruz: la de la pieza elegida. Al elegir otra, la cruz se mueve.
    await openStep(page, "fondos");
    const group = page.locator('[data-paso="fondos"]');
    await expect(group.locator('[data-marca-seleccion="elegida"]')).toHaveCount(1);
    const card = group.locator("label").filter({ hasText: "Color liso" });
    await card.click();
    await expect(group.locator('[data-marca-seleccion="elegida"]')).toHaveCount(1);
    await expect(card.locator('[data-marca-seleccion="elegida"]')).toHaveCount(1);
    await page.getByRole("link", { name: "Todos los apartados" }).click();
    await expect(index.getByRole("link", { name: "Fondos: Color liso" })).toBeVisible();
  });

  test("copia el prompt de la web con lo elegido, el nombre del negocio y sin huecos", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/crear");
    await page.getByLabel("Nombre del negocio (opcional)").fill("Café Norte");
    // Letras: ninguna. El resto, lo que venga elegido.
    await openStep(page, "texto");
    await page.locator('[data-paso="texto"]').getByText("Ninguna", { exact: true }).click();
    await page.getByRole("complementary").getByRole("button", { name: "Copiar el prompt de mi web" }).click();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text.startsWith("# Prompt de mi web: Café Norte")).toBe(true);
    expect(text).toContain("## 3. Reglas de convivencia");
    expect(text).not.toMatch(/\{\{|<!--/);
    expect(text).not.toContain("Letras:");
    // El título de cada pieza elegida (segunda columna del resumen) está en el prompt.
    const titles = await page.locator("[data-resumen] li > a > span:last-child").allTextContents();
    expect(titles.length).toBeGreaterThanOrEqual(3);
    for (const title of titles) expect(text).toContain(title);
  });

  test("las opciones de una pieza y el color de marca llegan al prompt y a la demo del apartado", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/crear");
    const prompt = page.locator("[data-prompt-web]");

    // Opciones del fondo: cambiar su color de fondo por su campo hexadecimal.
    await openStep(page, "fondos");
    const opciones = page.locator('[data-opciones="fondos"]');
    await opciones.locator("summary").click();
    const hex = opciones.getByLabel("Color de fondo", { exact: true });
    await hex.fill("#123456");
    await hex.blur();
    await expect(prompt).toContainText("#123456");
    // El apartado abierto enseña en marcha la demo de su pieza elegida.
    await expect(page.locator("#constructor iframe")).toHaveCount(1);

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
  });

  test("con todas las escenas elegidas, «Ver mi web montada» junta 7 capas y la transición cambia de página", async ({
    page,
  }) => {
    const messages = watchConsole(page);
    await page.goto("/crear");
    await page.getByLabel("Nombre del negocio (opcional)").fill("Café Norte");
    // Una pieza por apartado: las escenas opcionales se eligen a mano.
    for (const id of OPCIONALES) await pickFirst(page, id);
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
    // El titular de la página se lee sobre el marco oscuro: usa --on-stage, no la tinta de la app.
    await expect(page.locator('[data-pagina="proyectos"] h1')).toHaveCSS("color", "rgb(247, 245, 252)");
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
    await openStep(page, "texto");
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
    await openStep(page, "transiciones");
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
    await openStep(page, "fondos");
    const group = page.locator('[data-paso="fondos"]');
    const inputs = group.locator("input");
    // La flecha pasa de la pieza elegida a la siguiente del grupo, sea cual sea la de partida.
    const start = await inputs.evaluateAll((els) => els.findIndex((el) => (el as HTMLInputElement).checked));
    expect(start).toBeGreaterThanOrEqual(0);
    await inputs.nth(start).focus();
    await page.keyboard.press("ArrowRight");
    await expect(inputs.nth((start + 1) % (await inputs.count()))).toBeChecked();
  });

  test("el inicio y la cabecera llevan al constructor", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Crear mi web", exact: true }).click();
    await expect(page).toHaveURL(/\/crear$/);
    await expect(page.getByRole("link", { name: "Crear web" })).toHaveAttribute("aria-current", "page");
  });
});
