// Comprobaciones propias de «Botón magnético» para scripts/validar-animacion.mjs.
// Bucle de 5 s: un cursor simulado entra en la zona, pasa por encima del botón y sale.
export const config = {
  freezeAt: 3300, // saliendo: el botón vuelve con rebote y el relleno se va hacia arriba
  poster: { at: 2300 }, // atraído y relleno
  video: { start: 0, seconds: 5 },
};

const offsets = (page) =>
  page.evaluate(() => {
    const m = (el) => new DOMMatrix(getComputedStyle(el).transform);
    const b = m(document.getElementById("boton")), l = m(document.getElementById("etiqueta"));
    return { x: b.e, y: b.f, lx: l.e, ly: l.f };
  });
const zoneCenter = (page) =>
  page.evaluate(() => { const r = document.getElementById("zona").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });

export const checks = [
  {
    name: "Con el ratón a (+55, +54) px del centro, el botón se mueve 0,4× (±1 px) y su texto 0,24× por dentro",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      const c = await zoneCenter(page);
      await page.mouse.move(c.x - 150, c.y + 150);
      await page.mouse.move(c.x + 55, c.y + 54, { steps: 12 });
      await page.waitForTimeout(900);
      const o = await offsets(page);
      const ok = Math.abs(o.x - 22) < 1 && Math.abs(o.y - 21.6) < 1 && Math.abs(o.lx - 13.2) < 1 && Math.abs(o.ly - 13) < 1;
      return { ok, detail: `botón ${o.x.toFixed(1)}, ${o.y.toFixed(1)} px · texto ${o.lx.toFixed(1)}, ${o.ly.toFixed(1)} px` };
    },
  },
  {
    name: "Al salir de la zona vuelve con rebote: cruza al otro lado y se para en el centro",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      const c = await zoneCenter(page);
      await page.mouse.move(c.x - 150, c.y + 150);
      await page.mouse.move(c.x + 55, c.y + 54, { steps: 12 });
      await page.waitForTimeout(900);
      await page.mouse.move(c.x + 400, c.y + 54, { steps: 2 });
      let min = Infinity;
      for (let i = 0; i < 25; i++) { min = Math.min(min, (await offsets(page)).x); await page.waitForTimeout(16); }
      await page.waitForTimeout(500);
      const end = await offsets(page);
      return { ok: min < -1 && Math.abs(end.x) < 0.5 && Math.abs(end.y) < 0.5, detail: `mínimo ${min.toFixed(1)} px · al final ${end.x.toFixed(2)}, ${end.y.toFixed(2)} px` };
    },
  },
  {
    name: "Fuera de la zona no hay imán",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      const c = await zoneCenter(page);
      await page.mouse.move(c.x + 140, c.y + 140, { steps: 6 });
      await page.waitForTimeout(400);
      const o = await offsets(page);
      return { ok: o.x === 0 && o.y === 0, detail: `${o.x}, ${o.y} px` };
    },
  },
  {
    name: "En pantallas táctiles (sin hover) no hay imán, y con el teclado el foco se ve",
    async run(page, { base }) {
      const ctx = await page.context().browser().newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      const touch = await ctx.newPage();
      await touch.goto(`${base}?loop=0`, { waitUntil: "load" });
      const c = await zoneCenter(touch);
      await touch.mouse.move(c.x + 40, c.y + 40, { steps: 6 });
      await touch.waitForTimeout(400);
      const o = await offsets(touch);
      await ctx.close();
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await page.keyboard.press("Tab");
      const focus = await page.evaluate(() => { const b = document.getElementById("boton"); const s = getComputedStyle(b); return { focused: document.activeElement === b, outline: s.outlineStyle, width: s.outlineWidth }; });
      return { ok: o.x === 0 && o.y === 0 && focus.focused && focus.outline === "solid" && focus.width === "3px", detail: `táctil ${o.x}, ${o.y} px · foco ${focus.focused ? "en el botón" : "fuera"}, contorno ${focus.outline} ${focus.width}` };
    },
  },
];
