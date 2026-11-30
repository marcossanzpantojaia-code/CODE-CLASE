// Comprobaciones propuestas para Claude. Se han escrito sin ejecutar el validador.
export const config = { freezeAt: 1450, poster: { at: 2500 }, video: { start: 0, seconds: 6 } };
export const checks = [
  {
    name: "Las tres luces se desplazan juntas y el plano sigue cubriendo la vista",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await send(page, { type: "kp:replay" });
      await freeze(page, 3000);
      const result = await page.locator("#efecto").evaluate((node) => ({
        x: new DOMMatrixReadOnly(getComputedStyle(node).transform).m41,
        left: node.getBoundingClientRect().left,
        right: node.getBoundingClientRect().right, width: innerWidth,
      }));
      return { ok: Math.abs(result.x - 64) < 0.1 && result.left < 0 && result.right > result.width,
        detail: JSON.stringify(result) };
    },
  },
  {
    name: "El inicio y el final del ciclo tienen la misma transformación y opacidad",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0&modo=capa`);
      const read = () => page.locator("#efecto").evaluate((node) => {
        const { transform, opacity } = getComputedStyle(node);
        const matrix = new DOMMatrixReadOnly(transform);
        return { scale: matrix.a, x: matrix.m41, opacity: Number(opacity) };
      });
      await send(page, { type: "kp:replay" });
      await freeze(page, 0);
      const a = await read();
      await freeze(page, 5999);
      const b = await read();
      return {
        ok: Math.abs(a.scale - b.scale) < 0.001 && Math.abs(a.x - b.x) < 0.01 &&
          Math.abs(a.opacity - b.opacity) < 0.001,
        detail: JSON.stringify({ a, b }),
      };
    },
  },
];
