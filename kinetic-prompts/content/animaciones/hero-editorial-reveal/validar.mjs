// Comprobaciones propias para Claude. Pendientes de ejecutar.
export const config = { freezeAt: 650, poster: { at: 2100 }, video: { start: 0, seconds: 4.4 } };

export const checks = [
  {
    name: "La primera lámina lleva ventaja y la imagen aún está acercada",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await send(page, { type: "kp:replay" });
      await freeze(page, 650);
      const result = await page.evaluate(() => {
        const matrix = (id) => new DOMMatrixReadOnly(getComputedStyle(document.getElementById(id)).transform);
        return { matte: matrix("matte").m42, edge: matrix("borde").m42, scale: matrix("imagen").a };
      });
      return { ok: result.matte < result.edge - 5 && result.edge < -5 &&
        result.scale > 1 && result.scale < 1.12, detail: JSON.stringify(result) };
    },
  },
  {
    name: "El modo horizontal desplaza el velo en X y no en Y",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0&modo=capa`);
      await send(page, { type: "kp:params", params: { direction: "Horizontal" } });
      await send(page, { type: "kp:replay" });
      await freeze(page, 650);
      const result = await page.locator("#matte").evaluate((node) => {
        const matrix = new DOMMatrixReadOnly(getComputedStyle(node).transform);
        return { x: matrix.m41, y: matrix.m42 };
      });
      return { ok: result.x < -30 && Math.abs(result.y) < 0.01, detail: JSON.stringify(result) };
    },
  },
  {
    name: "Después de la reproducción única queda la foto nítida y el titular visible",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`);
      await page.getByRole("button", { name: "Reproducir" }).click();
      await page.waitForFunction(() => document.getElementById("pausa").disabled);
      const result = await page.evaluate(() => ({
        heading: getComputedStyle(document.getElementById("titular")).opacity,
        zoom: getComputedStyle(document.getElementById("imagen")).transform,
        open: document.getElementById("matte").getBoundingClientRect().bottom <
          document.querySelector(".marco").getBoundingClientRect().top,
      }));
      return { ok: result.heading === "1" && result.zoom === "none" && result.open, detail: JSON.stringify(result) };
    },
  },
];
