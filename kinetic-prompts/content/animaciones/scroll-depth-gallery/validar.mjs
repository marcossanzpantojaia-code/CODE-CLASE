// Comprobaciones propias para Claude. Pendientes de ejecutar.
export const config = { freezeAt: 2500, poster: { at: 2500 }, video: { start: 0, seconds: 7 } };

export const checks = [
  {
    name: "El desplazamiento nativo alcanza tres encuadres y volver conserva la geometría",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`);
      const samples = [];
      for (const index of [0, 1, 2, 1]) {
        await page.locator(`[data-indice="${index}"]`).click();
        await page.waitForFunction((i) => document.getElementById("escena").dataset.plano === String(i), index);
        samples.push(await page.locator("figure").evaluateAll((nodes) => nodes.map((node) => {
          const transform = new DOMMatrixReadOnly(getComputedStyle(node).transform);
          return { x: transform.m41, z: transform.m43, opacity: Number(getComputedStyle(node).opacity) };
        })));
      }
      const centered = samples.every((sample, i) => {
        const active = [0, 1, 2, 1][i];
        return Math.abs(sample[active].x) < 0.1 && Math.abs(sample[active].z) < 0.1 &&
          sample[active].opacity === 1 && sample.every((s, j) => j === active || s.z < -90);
      });
      return { ok: centered && JSON.stringify(samples[1]) === JSON.stringify(samples[3]), detail: JSON.stringify(samples) };
    },
  },
  {
    name: "Aumentar profundidad aleja un plano lateral y cambia el foco de la fotografía",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      const read = () => page.locator("figure").first().evaluate((node) => ({
        z: new DOMMatrixReadOnly(getComputedStyle(node).transform).m43,
        focus: getComputedStyle(node.querySelector("img")).objectPosition,
      }));
      await send(page, { type: "kp:replay" });
      await freeze(page, 2500);
      const before = await read();
      await send(page, { type: "kp:params", params: { depth: 1.4, focusX: 88 } });
      const after = await read();
      return { ok: after.z < before.z - 50 && after.focus === "88% 50%", detail: JSON.stringify({ before, after }) };
    },
  },
  {
    name: "La vista en lista conserva tres imágenes y libera la sección fija",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`);
      await page.getByRole("button", { name: "Vista en lista" }).click();
      const result = await page.evaluate(() => ({
        titles: [...document.querySelectorAll("figcaption strong")].map((node) => node.textContent),
        positions: [...document.querySelectorAll("figure")].map((node) => getComputedStyle(node).transform),
        stage: getComputedStyle(document.getElementById("escena")).position,
      }));
      return { ok: result.titles.join("/") === "Costa/Arcilla/Niebla" &&
        result.positions.every((value) => value === "none") && result.stage !== "sticky", detail: JSON.stringify(result) };
    },
  },
];
