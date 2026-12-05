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

type ConAncho = typeof window & { __anchoMaximo?: number };

/**
 * Anota en cada fotograma el mayor ancho que han tenido el viewport y el documento. En el móvil, si algo se sale por
 * la derecha aunque sea un instante (un bloque que entra deslizándose, por ejemplo), Chrome agranda el viewport para
 * que quepa: la página se ve más pequeña y la transición de página en curso se corta («Viewport size changed»).
 */
async function vigilarAncho(page: Page) {
  await page.addInitScript(() => {
    const w = window as ConAncho;
    w.__anchoMaximo = 0;
    const mira = () => {
      w.__anchoMaximo = Math.max(w.__anchoMaximo ?? 0, innerWidth, document.documentElement.scrollWidth);
      requestAnimationFrame(mira);
    };
    requestAnimationFrame(mira);
  });
  return () => page.evaluate(() => (window as ConAncho).__anchoMaximo);
}

/** Espera a que acaben las animaciones con fin (las de entrada); las que se repiten sin parar no se esperan. */
function esperarAnimaciones(page: Page) {
  return page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime)))
        .map((a) => a.finished.catch(() => {})),
    ),
  );
}

/**
 * El campo del nombre del negocio. Por rol y no por etiqueta: mientras carga, Next deja un instante una copia oculta
 * de la página, y getByLabel también la encuentra.
 */
const nombre = (page: Page) => page.getByRole("textbox", { name: "Nombre del negocio (opcional)" });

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
    await page.getByRole("button", { name: "Ver en grande" }).click();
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
    else await page.getByRole("button", { name: "Ver en grande" }).click();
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

  test("recargar no pierde la web: los campos y el prompt salen iguales", async ({ page }) => {
    const messages = watchConsole(page);
    await page.goto("/crear");
    await nombre(page).fill("Panadería Prueba");
    await page.getByRole("textbox", { name: "Sector (opcional)" }).fill("Panadería artesana");
    await page.getByRole("complementary").getByRole("button", { name: "Turquesa", exact: true }).click();
    await page.getByRole("group", { name: "Tu proyecto" }).getByRole("button", { name: "Astro" }).click();
    await pickFirst(page, "heros");
    // Mientras carga, Next deja un instante una copia oculta de la página: se lee la que se ve, la del panel.
    const aside = page.getByRole("complementary");
    const prompt = aside.locator("[data-prompt-web]");
    const antes = await prompt.textContent();
    // Se guarda en la URL en cuanto se deja de tocar.
    await expect(aside.locator("[data-guardado]")).toHaveAttribute("data-guardado", "si");
    expect(new URL(page.url()).searchParams.get("web")).toBeTruthy();

    await page.reload();
    await expect(nombre(page)).toHaveValue("Panadería Prueba");
    await expect(page.getByRole("textbox", { name: "Sector (opcional)" })).toHaveValue("Panadería artesana");
    await expect(
      page.getByRole("group", { name: "Tu proyecto" }).getByRole("button", { name: "Astro" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(await prompt.textContent()).toBe(antes);
    expect(messages).toEqual([]);
  });

  test("el enlace de mi web la abre igual en otro navegador", async ({ page, context, browser }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/crear");
    await nombre(page).fill("Café Norte");
    await pickFirst(page, "scroll");
    const aside = page.getByRole("complementary");
    const prompt = await aside.locator("[data-prompt-web]").textContent();
    await aside.getByRole("button", { name: "Copiar el enlace de mi web" }).click();
    await expect(aside.locator('[data-estado="copiado"]')).toHaveCount(1);
    const enlace = await page.evaluate(() => navigator.clipboard.readText());
    expect(enlace).toMatch(/^http:\/\/[^/]+\/crear\?web=[\w-]+$/);

    // Otro navegador: sin nada guardado, solo con el enlace.
    const otro = await browser.newContext();
    const otra = await otro.newPage();
    await otra.goto(enlace);
    await expect(nombre(otra)).toHaveValue("Café Norte");
    expect(await otra.getByRole("complementary").locator("[data-prompt-web]").textContent()).toBe(prompt);
    await otro.close();
  });

  test("al volver a /crear sin la web en la URL, ofrece seguir con ella o empezar de cero", async ({
    page,
  }) => {
    await page.goto("/crear");
    await nombre(page).fill("Panadería Prueba");
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("kp-constructor")))
      .toContain("Panadería");

    // Como al entrar desde el menú: /crear a secas.
    await page.goto("/crear");
    const aviso = page.getByRole("region", { name: "Tu web a medias" });
    await expect(aviso).toContainText("Panadería Prueba");
    await expect(nombre(page)).toHaveValue("");
    await aviso.getByRole("link", { name: "Seguir con ella" }).click();
    await expect(nombre(page)).toHaveValue("Panadería Prueba");
    await expect(aviso).toHaveCount(0);

    // Empezar de cero: el aviso se va y no vuelve.
    await page.goto("/crear");
    await aviso.getByRole("button", { name: "Empezar de cero" }).click();
    await expect(aviso).toHaveCount(0);
    await page.reload();
    await expect(nombre(page)).toBeVisible();
    await expect(aviso).toHaveCount(0);
  });

  test("después de copiar el prompt, dice qué hacer y copia la revisión con cada pieza", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/crear");
    await nombre(page).fill("Café Norte");
    const aside = page.getByRole("complementary");
    const guia = aside.getByRole("region", { name: "Y ahora, en tu IA" });
    await expect(guia).toHaveCount(0);

    await aside.getByRole("button", { name: "Copiar el prompt de mi web" }).click();
    await expect(guia).toBeVisible();
    await guia.getByRole("button", { name: "Copiar la revisión" }).click();
    await expect(guia.locator('[data-estado="copiado"]')).toHaveCount(1);
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text.startsWith("# Revisión de mi web: Café Norte")).toBe(true);
    for (const check of ["Consola", "375 px", "Contraste", "prefers-reduced-motion", "Teclado"])
      expect(text).toContain(check);
    // Nombra cada pieza elegida (segunda columna del resumen).
    const titles = await aside.locator("[data-resumen] li > a > span:last-child").allTextContents();
    expect(titles.length).toBeGreaterThanOrEqual(3);
    for (const title of titles) expect(text).toContain(title);
  });

  test("en grande, la web se ve también con el ancho de una tablet y de un móvil, sin recargarse", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "En un móvil ya se ve la web de móvil: el selector de pantalla sale desde tablet.");
    const messages = watchConsole(page);
    await page.goto("/crear");
    await page.getByRole("button", { name: "Ver en grande" }).click();
    const dialog = page.getByRole("dialog", { name: "Vista previa de tu web" });
    const pantalla = dialog.getByRole("group", { name: "Pantalla" });
    await expect(pantalla.getByRole("button", { name: "Escritorio" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const marco = await dialog.locator('iframe[data-vista-previa="grande"]').elementHandle();
    const web = (await marco!.contentFrame())!;
    await web.waitForLoadState("load");
    type ConMarca = typeof window & { __marca?: number };
    await web.evaluate(() => ((window as ConMarca).__marca = 1));
    const ancho = () => web.evaluate(() => window.innerWidth);
    expect(await ancho()).toBeGreaterThan(1000);

    await pantalla.getByRole("button", { name: "Móvil" }).click();
    await expect(pantalla.getByRole("button", { name: "Móvil" })).toHaveAttribute("aria-pressed", "true");
    await expect.poll(ancho).toBe(390);
    // La web se coloca como en el móvil: nada se sale por los lados.
    expect(await web.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await pantalla.getByRole("button", { name: "Tablet" }).click();
    await expect.poll(ancho).toBe(768);
    await pantalla.getByRole("button", { name: "Escritorio" }).click();
    await expect.poll(ancho).toBeGreaterThan(1000);
    // Es el mismo marco todo el rato: no se ha recargado al cambiar de pantalla.
    expect(await web.evaluate(() => (window as ConMarca).__marca)).toBe(1);
    expect(messages).toEqual([]);
  });

  test("al llegar desde el menú y al cambiar de apartado, la página no se ensancha y el paso no falla", async ({
    page,
  }) => {
    const errores: string[] = [];
    page.on("console", (m) => m.type() === "error" && errores.push(m.text()));
    page.on("pageerror", (e) => errores.push(`pageerror: ${e.message}`));
    const anchoMaximo = await vigilarAncho(page);
    const ancho = page.viewportSize()!.width;

    await page.goto("/");
    await page.getByRole("button", { name: "Menú" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Crear web", exact: true }).click();
    await expect(page).toHaveURL(/\/crear$/);
    await expect(page.getByRole("heading", { level: 1, name: /siente tuya/ })).toBeVisible();
    await esperarAnimaciones(page);

    // Al abrir un apartado, su panel entra de lado.
    const index = page.getByRole("navigation", { name: "Apartados del Constructor" });
    await expect(async () => {
      await index.getByRole("link", { name: /^Fondos:/ }).click();
      await expect(page.locator("#constructor")).toHaveAttribute("aria-label", "Fondos", { timeout: 1000 });
    }).toPass();
    await esperarAnimaciones(page);

    expect(await anchoMaximo(), "la página se ha ensanchado").toBe(ancho);
    expect(errores).toEqual([]);
  });
});
