import { type Page, expect, test } from "@playwright/test";

import { abrirMenu } from "./menu";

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

/**
 * Como si se recargara dentro del cuarto de segundo que tarda la web en guardarse en la URL: desde aquí, ese guardado
 * no termina nunca (el compresor se queda a medias).
 */
function colgarGuardado(page: Page) {
  return page.evaluate(() => {
    window.CompressionStream = class {
      constructor() {
        return new TransformStream({ flush: () => new Promise<void>(() => {}) });
      }
    } as unknown as typeof CompressionStream;
  });
}

type ConRelleno = typeof window & { __rellenar?: boolean };

/**
 * Como si la web ya no cupiera en un enlace, sin llenar la Pizarra y el asistente: mientras `__rellenar` siga activo,
 * a lo que sale del compresor se le añaden 10 000 bytes al azar, que en base64 ya pasan del tope.
 */
function inflarGuardado(page: Page) {
  return page.evaluate(() => {
    const w = window as ConRelleno;
    w.__rellenar = true;
    const Original = window.CompressionStream;
    window.CompressionStream = class {
      constructor(format: CompressionFormat) {
        const real = new Original(format);
        const relleno = new TransformStream<Uint8Array, Uint8Array>({
          flush(control) {
            if (w.__rellenar) control.enqueue(crypto.getRandomValues(new Uint8Array(10_000)));
          },
        });
        return { writable: real.writable, readable: real.readable.pipeThrough(relleno) };
      }
    } as unknown as typeof CompressionStream;
  });
}

/** Texto en chino escogido al azar: en una dirección ocupa mucho (cada carácter, 9) y apenas se comprime. */
function chino(n: number) {
  return Array.from({ length: n }, () =>
    String.fromCharCode(0x4e00 + Math.floor(Math.random() * 0x5000)),
  ).join("");
}

/** Cambia de espacio de trabajo (Constructor, Pizarra o Arquitecto final). */
function espacio(page: Page, nombre: string) {
  return page
    .getByRole("navigation", { name: "Espacios de trabajo" })
    .getByRole("link", { name: nombre })
    .click();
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

  test("los campos no dejan escribir más de lo que guarda la web: al recargar, el prompt sale igual", async ({
    page,
  }) => {
    await page.goto("/crear");
    const aside = page.getByRole("complementary");
    const sector = page.getByRole("textbox", { name: "Sector (opcional)" });
    // Se pegan textos larguísimos: cada campo se queda en lo que guarda la web (nombre y sector, 120 caracteres;
    // una opción de texto de una pieza, 300).
    await nombre(page).fill("Panadería de barrio ".repeat(10));
    await sector.fill("Pan de masa madre ".repeat(12));
    await openStep(page, "heros");
    await page
      .locator('input[type="radio"][value="hero-editorial-reveal"]')
      .locator("xpath=ancestor::label[1]")
      .click();
    const opciones = page.getByText("Opciones de «Revelado editorial»");
    const titular = page.getByRole("textbox", { name: "Titular de portada" });
    await opciones.click();
    await titular.fill("Materia y luz. ".repeat(30));
    const valores = async () => [
      await nombre(page).inputValue(),
      await sector.inputValue(),
      await titular.inputValue(),
    ];
    expect((await valores()).map((v) => v.length)).toEqual([120, 120, 300]);
    await expect(aside.locator("[data-guardado]")).toHaveAttribute("data-guardado", "si");
    const antes = await valores();
    const prompt = await aside.locator("[data-prompt-web]").textContent();

    await page.reload();
    await openStep(page, "heros");
    await opciones.click();
    expect(await valores()).toEqual(antes);
    expect(await aside.locator("[data-prompt-web]").textContent()).toBe(prompt);
  });

  test("con textos muy largos, la vista previa, «Ver en grande» y «Abrir como página» siguen funcionando", async ({
    page,
    isMobile,
  }) => {
    const messages = watchConsole(page);
    const fallos: string[] = [];
    page.on("response", (r) => {
      if (r.url().includes("/vista") && r.status() >= 400) fallos.push(`${r.status()} (${r.url().length})`);
    });
    page.on("requestfailed", (r) => {
      if (r.url().includes("/vista")) fallos.push(`${r.failure()?.errorText} (${r.url().length})`);
    });
    await page.goto("/crear");
    await nombre(page).fill("Café Norte");
    // El Arquitecto final lleno de texto en chino: la selección, escrita en una dirección, pasaría de 30 KB (los
    // servidores no admiten más de unos 14 KB). La petición nombra una pieza en 2D, que la guía elige.
    await espacio(page, "Arquitecto final");
    await page
      .getByRole("textbox", { name: "Tu idea y los cambios que quieres" })
      .fill(`Cortina con borde curvo. ${chino(1900)}`);
    await page.getByRole("button", { name: "Preparar propuesta" }).click();
    await page.getByRole("textbox", { name: "Objeto o contenido que quieres" }).fill(chino(160));
    await page.getByRole("textbox", { name: "Cambios y condiciones" }).fill(chino(1600));
    await page.getByRole("button", { name: "Aplicar idea y estructura" }).click();
    // Al cambiar de espacio, la miniatura se vuelve a montar con la web ya enorme (que ya no cabe en un enlace).
    await espacio(page, "Pizarra");
    await espacio(page, "Constructor");
    await expect(page.getByRole("complementary").locator("[data-enlace]")).toHaveAttribute(
      "data-enlace",
      "no",
    );
    // Con la idea aplicada, la web montada sigue la Pizarra (sin la navegación de ejemplo): se mira su contenido.
    const web = (marco: string) =>
      page.frameLocator(`iframe[data-vista-previa="${marco}"]`).getByRole("main");
    await expect(web("miniatura")).toContainText("Café Norte");

    if (isMobile) await page.getByRole("button", { name: "Vista previa", exact: true }).click();
    else await page.getByRole("button", { name: "Ver en grande" }).click();
    await expect(web("grande")).toContainText("Café Norte");

    // Como página: la selección se guarda en el navegador y la dirección solo lleva su huella. Con el clic central
    // se abre en una pestaña nueva: por eso no vale guardarla solo en la pestaña (sessionStorage), que la nueva no ve.
    const abrirComoPagina = page
      .getByRole("dialog", { name: "Vista previa de tu web" })
      .locator("[data-ver-montada]");
    const [nueva] = await Promise.all([
      page.context().waitForEvent("page"),
      abrirComoPagina.click({ button: "middle" }),
    ]);
    const mensajesNueva = watchConsole(nueva);
    await expect(nueva).toHaveURL(/\/crear\/vista\?desde=navegador&id=\w+$/);
    await expect(nueva.getByRole("main")).toContainText("Café Norte");
    await nueva.close();
    expect(mensajesNueva).toEqual([]);

    // Con un clic, en la misma pestaña. Sigue al recargar.
    await abrirComoPagina.click();
    await expect(page).toHaveURL(/\/crear\/vista\?desde=navegador&id=\w+$/);
    const pagina = page.getByRole("main");
    await expect(pagina).toContainText("Café Norte");
    await page.reload();
    await expect(pagina).toContainText("Café Norte");
    expect(fallos).toEqual([]);
    expect(messages).toEqual([]);
  });

  test("como página, una web que este navegador no tiene guardada no sale vacía: lo dice y lleva al constructor", async ({
    page,
  }) => {
    const messages = watchConsole(page);
    await page.goto("/crear/vista?desde=navegador&id=otra");
    await expect(
      page.getByRole("heading", { name: "Esta web no está guardada en este navegador." }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Volver al constructor" }).click();
    await expect(page).toHaveURL(/\/crear$/);
    await expect(nombre(page)).toBeVisible();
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
    // Ya guardada en la URL y en el navegador: se vuelve más tarde (justo después, recargar la recupera tal cual).
    await expect(page.getByRole("complementary").locator("[data-guardado]")).toHaveAttribute(
      "data-guardado",
      "si",
    );
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("kp-constructor")))
      .toContain("Panadería");

    // Como al entrar desde el menú: /crear a secas.
    await page.goto("/crear");
    const aviso = page.getByRole("region", { name: "Tu web a medias" });
    await expect(aviso).toContainText("Panadería Prueba");
    await expect(nombre(page)).toHaveValue("");
    await aviso.getByRole("button", { name: "Seguir con ella" }).click();
    await expect(nombre(page)).toHaveValue("Panadería Prueba");
    await expect(aviso).toHaveCount(0);
    // Vuelve a la URL: al recargar sigue aquí.
    await expect(page.getByRole("complementary").locator("[data-guardado]")).toHaveAttribute(
      "data-guardado",
      "si",
    );
    expect(new URL(page.url()).searchParams.get("web")).toBeTruthy();
    await page.reload();
    await expect(nombre(page)).toHaveValue("Panadería Prueba");

    // Empezar de cero: el aviso se va y no vuelve.
    await page.goto("/crear");
    await aviso.getByRole("button", { name: "Empezar de cero" }).click();
    await expect(aviso).toHaveCount(0);
    await page.reload();
    await expect(nombre(page)).toBeVisible();
    await expect(aviso).toHaveCount(0);
  });

  test("recargar justo después de un cambio no lo pierde, aunque la URL no haya llegado a guardarlo", async ({
    page,
  }) => {
    const messages = watchConsole(page);
    await page.goto("/crear");
    await nombre(page).fill("Panadería Prueba");
    const aside = page.getByRole("complementary");
    await expect(aside.locator("[data-guardado]")).toHaveAttribute("data-guardado", "si");
    await colgarGuardado(page);
    await nombre(page).fill("Panadería Prueba 2");
    await page.getByRole("textbox", { name: "Sector (opcional)" }).fill("Pan de masa madre");
    await expect(aside.locator("[data-guardado]")).toHaveAttribute("data-guardado", "no");

    await page.reload();
    await expect(nombre(page)).toHaveValue("Panadería Prueba 2");
    await expect(page.getByRole("textbox", { name: "Sector (opcional)" })).toHaveValue("Pan de masa madre");
    // Y ahora sí llega a la URL.
    await expect(aside.locator("[data-guardado]")).toHaveAttribute("data-guardado", "si");
    expect(new URL(page.url()).searchParams.get("web")).toBeTruthy();
    expect(messages).toEqual([]);
  });

  test("un cambio que se deshace antes de llegar a la URL no vuelve al recargar", async ({ page }) => {
    const messages = watchConsole(page);
    await page.goto("/crear");
    await nombre(page).fill("Panadería Prueba");
    const aside = page.getByRole("complementary");
    await expect(aside.locator("[data-guardado]")).toHaveAttribute("data-guardado", "si");
    await colgarGuardado(page);
    await nombre(page).fill("Panadería Prueba 2");
    await expect(aside.locator("[data-guardado]")).toHaveAttribute("data-guardado", "no");
    // Se deshace: vuelve a ser la web que ya está en la URL.
    await nombre(page).fill("Panadería Prueba");
    await expect(aside.locator("[data-guardado]")).toHaveAttribute("data-guardado", "si");

    await page.reload();
    // Con un apartado abierto, React ya se ha hecho cargo de la página (y habría recuperado lo pendiente).
    await openStep(page, "fondos");
    await expect(nombre(page)).toHaveValue("Panadería Prueba");
    expect(messages).toEqual([]);
  });

  test("si una web que ya no cabía vuelve a ser como al principio, vuelve a caber y se guarda", async ({
    page,
  }) => {
    const messages = watchConsole(page);
    await page.goto("/crear");
    await inflarGuardado(page);
    await nombre(page).fill("Panadería Enorme");
    const aside = page.getByRole("complementary");
    const nota = aside.locator("[data-enlace]");
    await expect(nota).toHaveAttribute("data-enlace", "no");
    expect(new URL(page.url()).searchParams.has("web")).toBe(false);

    // Se borra lo escrito: la web vuelve a ser la del principio, y esa sí cabe.
    await page.evaluate(() => ((window as ConRelleno).__rellenar = false));
    await nombre(page).fill("");
    await expect(nota).toHaveAttribute("data-enlace", "si");
    await expect(aside.locator("[data-guardado]")).toHaveAttribute("data-guardado", "si");
    await expect(aside.getByRole("button", { name: "Copiar el enlace de mi web" })).toBeEnabled();

    await page.reload();
    await openStep(page, "fondos");
    await expect(nombre(page)).toHaveValue("");
    await expect(aside.locator("[data-enlace]")).toHaveAttribute("data-enlace", "si");
    expect(messages).toEqual([]);
  });

  test("una web que ya no cabe en un enlace se recupera del navegador, sigue al recargar y lo explica", async ({
    page,
    context,
  }) => {
    const messages = watchConsole(page);
    await page.goto("/crear");
    await nombre(page).fill("Panadería Enorme");
    const aside = page.getByRole("complementary");
    await expect(aside.locator("[data-guardado]")).toHaveAttribute("data-guardado", "si");
    // La misma web en el navegador, con el asistente y la Pizarra llenos de texto que no se comprime: el caso más
    // desfavorable, que ya no cabe en una URL.
    await page.evaluate(() => {
      const azar = (n: number) =>
        Array.from({ length: n }, () =>
          String.fromCharCode(0x4e00 + Math.floor(Math.random() * 0x5000)),
        ).join("");
      const web = JSON.parse(JSON.parse(localStorage.getItem("kp-constructor")!).firma);
      web.adaptation = {
        ...web.adaptation,
        instructions: azar(1600),
        resource: azar(500),
        request: azar(2000),
      };
      web.board = {
        ...web.board,
        nodes: Array.from({ length: 12 }, (_, i) => ({
          ...web.board.nodes[0],
          id: `nodo-${i}`,
          text: azar(180),
        })),
      };
      localStorage.setItem("kp-constructor", JSON.stringify({ firma: JSON.stringify(web) }));
    });

    // Al volver a /crear a secas, el aviso la ofrece y «Seguir con ella» la recupera entera.
    await page.goto("/crear");
    await page
      .getByRole("region", { name: "Tu web a medias" })
      .getByRole("button", { name: "Seguir con ella" })
      .click();
    await expect(nombre(page)).toHaveValue("Panadería Enorme");
    const nota = aside.locator("[data-enlace]");
    await expect(nota).toHaveAttribute("data-enlace", "no");
    await expect(nota).toContainText("ya no cabe en un enlace");
    await expect(aside.getByRole("button", { name: "Copiar el enlace de mi web" })).toBeDisabled();
    expect(new URL(page.url()).searchParams.has("web")).toBe(false);

    // Al recargar sigue aquí, entera.
    await page.reload();
    await expect(nombre(page)).toHaveValue("Panadería Enorme");
    await expect(aside.locator("[data-enlace]")).toHaveAttribute("data-enlace", "no");

    // En otra pestaña (lo de la pestaña no pasa de una a otra), el aviso la ofrece y «Seguir con ella» la trae.
    const otra = await context.newPage();
    const mensajesOtra = watchConsole(otra);
    await otra.goto("/crear");
    await otra
      .getByRole("region", { name: "Tu web a medias" })
      .getByRole("button", { name: "Seguir con ella" })
      .click();
    await expect(nombre(otra)).toHaveValue("Panadería Enorme");
    await expect(otra.getByRole("complementary").locator("[data-enlace]")).toHaveAttribute(
      "data-enlace",
      "no",
    );
    expect(messages).toEqual([]);
    expect(mensajesOtra).toEqual([]);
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
    await abrirMenu(page);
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

  test("si la pantalla cambia de tamaño en mitad del paso (al girar el móvil), la consola sigue limpia", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "Girar la pantalla es cosa del móvil.");
    const errores: string[] = [];
    page.on("console", (m) => m.type() === "error" && errores.push(m.text()));
    page.on("pageerror", (e) => errores.push(`pageerror: ${e.message}`));
    // Justo cuando React ha cambiado la página, y antes de que empiece la animación, la pantalla se ensancha: Chrome
    // cancela la transición («Transition was aborted because of invalid state. Viewport size changed»), como al
    // girar el móvil en ese instante. La página cambia igual, solo que sin animación.
    await page.addInitScript(() => {
      const w = window as typeof window & { __pasos?: number; __pasosTerminados?: number };
      const iniciar = Document.prototype.startViewTransition;
      Document.prototype.startViewTransition = function (
        this: Document,
        opciones?: ViewTransitionUpdateCallback | StartViewTransitionOptions,
      ) {
        w.__pasos = (w.__pasos ?? 0) + 1;
        if (opciones && typeof opciones === "object" && opciones.update) {
          const update = opciones.update;
          opciones = {
            ...opciones,
            update: async () => {
              await update();
              const ancho = document.createElement("div");
              ancho.style.width = "200vw";
              ancho.style.height = "1px";
              document.body.append(ancho);
              setTimeout(() => ancho.remove(), 1500);
            },
          };
        }
        const transicion = iniciar.call(this, opciones);
        const fin = () => (w.__pasosTerminados = (w.__pasosTerminados ?? 0) + 1);
        transicion.finished.then(fin, fin);
        return transicion;
      };
    });

    await page.goto("/");
    await abrirMenu(page);
    await page.getByRole("dialog").getByRole("link", { name: "Crear web", exact: true }).click();
    await expect(page).toHaveURL(/\/crear$/);
    await expect(page.getByRole("heading", { level: 1, name: /siente tuya/ })).toBeVisible();
    // Cuando la transición ha terminado (aquí, cancelada), React ya ha dicho lo que tuviera que decir.
    await page.waitForFunction(() => {
      const w = window as typeof window & { __pasos?: number; __pasosTerminados?: number };
      return (w.__pasos ?? 0) > 0 && w.__pasosTerminados === w.__pasos;
    });
    expect(errores).toEqual([]);
  });

  test("solo se calla la transición cancelada por girar o esconder la página: los errores de verdad siguen saliendo", async ({
    page,
  }) => {
    const errores: string[] = [];
    page.on("pageerror", (e) => errores.push(e.message));
    await page.goto("/crear");
    await page.evaluate(() => {
      const aviso = (motivo: string) =>
        reportError(
          new DOMException(`Transition was aborted because of invalid state. ${motivo}`, "InvalidStateError"),
        );
      aviso("Viewport size changed");
      aviso("Document hidden");
      aviso("Snapshot capture failed"); // dos elementos con el mismo view-transition-name, por ejemplo
    });
    await expect
      .poll(() => errores)
      .toEqual(["Transition was aborted because of invalid state. Snapshot capture failed"]);
  });
});
