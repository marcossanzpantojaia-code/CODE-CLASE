// Comprobaciones propias para Claude. Pendientes de ejecutar.
export const config = { freezeAt: 1010, poster: { at: 1010 }, video: { start: 0, seconds: 5.4 } };

export const checks = [
  {
    name: "La meseta del obturador cubre el rectángulo completo a 390 y 1440 px",
    async run(page, { base, send, freeze }) {
      const original = page.viewportSize();
      const results = [];
      try {
        for (const width of [390, 1440]) {
          await page.setViewportSize({ width, height: 844 });
          await page.goto(`${base}?modo=capa&loop=0`);
          await send(page, { type: "kp:replay" });
          await freeze(page, 625);
          results.push(await page.locator("#sello").evaluate((seal) => {
            const rect = seal.getBoundingClientRect();
            return {
              opaque: Number(getComputedStyle(seal).opacity) === 1,
              covers: rect.top === 0 && rect.left === 0 && rect.right === innerWidth && rect.bottom === innerHeight,
              blades: document.querySelectorAll(".hoja").length,
            };
          }));
        }
      } finally {
        if (original) await page.setViewportSize(original);
      }
      return { ok: results.every((item) => item.opaque && item.covers && item.blades === 6), detail: JSON.stringify(results) };
    },
  },
  {
    name: "El aviso se envía una sola vez por recorrido y se puede repetir",
    async run(page, { base, send, freeze }) {
      await page.addInitScript(() => {
        window.__coberturas = [];
        addEventListener("message", (event) => {
          if (event.data?.type === "kp:covered")
            window.__coberturas.push(Number(getComputedStyle(document.getElementById("sello")).opacity));
        });
      });
      await page.goto(`${base}?modo=capa&loop=0`);
      for (let count = 0; count < 2; count++) {
        await send(page, { type: "kp:replay" });
        await freeze(page, 625);
        await freeze(page, 1050);
      }
      const result = await page.evaluate(() => window.__coberturas);
      return { ok: result.length === 2 && result.every((opacity) => opacity === 1), detail: JSON.stringify(result) };
    },
  },
  {
    name: "Las ocho hojas invierten el signo de la rotación",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?modo=capa&loop=0`);
      async function read(direction) {
        await send(page, { type: "kp:params", params: { blades: "8 hojas", direction } });
        await send(page, { type: "kp:replay" });
        await freeze(page, 625);
        return page.locator(".hoja").first().evaluate((node) => ({
          angle: Math.atan2(new DOMMatrixReadOnly(getComputedStyle(node).transform).b,
            new DOMMatrixReadOnly(getComputedStyle(node).transform).a),
          leaves: document.querySelectorAll(".hoja").length,
        }));
      }
      const a = await read("Horario"), b = await read("Antihorario");
      return { ok: a.leaves === 8 && b.leaves === 8 && a.angle > 0.1 && Math.abs(a.angle + b.angle) < 0.002, detail: JSON.stringify({ a, b }) };
    },
  },
];
