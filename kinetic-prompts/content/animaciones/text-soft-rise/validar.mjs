// Comprobaciones propuestas para Claude. Se han escrito sin ejecutar el validador.
export const config = { freezeAt: 420, poster: { at: 1100 }, video: { start: 0, seconds: 4.2 } };
export const checks = [
  {
    name: "El titular asciende como un bloque completo",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await send(page, { type: "kp:replay" });
      await freeze(page, 420);
      const result = await page.locator("#titular").evaluate((node) => {
        const style = getComputedStyle(node);
        return { y: new DOMMatrixReadOnly(style.transform).m42, opacity: Number(style.opacity),
          children: node.children.length };
      });
      return { ok: result.y > 0 && result.y < 24 && result.opacity > 0 &&
        result.opacity < 1 && result.children === 0, detail: JSON.stringify(result) };
    },
  },
  {
    name: "Capa: el texto literal es seguro y queda visible al acabar",
    async run(page, { base, send, freeze }) {
      const literal = "<b>Tu titular</b>";
      await page.goto(`${base}?modo=capa&loop=0&texto=${encodeURIComponent(literal)}`);
      await send(page, { type: "kp:replay" });
      await freeze(page, 2500);
      const result = await page.locator("#titular").evaluate((node) => ({
        text: node.textContent,
        hasMarkup: !!node.querySelector("b"),
        opacity: Number(getComputedStyle(node).opacity),
        container: getComputedStyle(document.body).backgroundColor,
        minimumWordOpacity: Math.min(1, ...[...node.children].map((word) => Number(getComputedStyle(word).opacity))),
      }));
      return { ok: result.text === literal && !result.hasMarkup && result.opacity === 1 &&
        result.container === "rgba(0, 0, 0, 0)" && result.minimumWordOpacity === 1,
        detail: JSON.stringify(result) };
    },
  },
];
