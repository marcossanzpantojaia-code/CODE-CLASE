// Comprobaciones propias de un fondo quieto (FONDO-004). Las de «sin animación» las hace el validador general.
export const checks = [
  {
    name: "El texto de muestra se lee a 4,5:1 en el peor punto y cambia de tinta con un fondo claro",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`);
      const measure = () =>
        page.evaluate((ids) => {
          const css = getComputedStyle(document.documentElement);
          const rgb = (c) => c.match(/\d+/g).slice(0, 3).map(Number);
          const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
          const lum = (c) => c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
          const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
          const ink = rgb(getComputedStyle(document.querySelector("h1")).color);
          return Math.min(...ids.map((id) => ratio(ink, hex(css.getPropertyValue(`--${id}`).trim()))));
        }, ["base"]);
      const dark = await measure();
      const light = { base: "#f4f4f2" };
      await send(page, { type: "kp:params", params: light });
      const clear = await measure();
      const ink = await page.evaluate(() => getComputedStyle(document.querySelector("h1")).color);
      await send(page, { type: "kp:params", params: {"base": "#ece5d8"} });
      return { ok: dark >= 4.5 && clear >= 4.5 && ink === "rgb(20, 22, 26)", detail: `por defecto ${dark.toFixed(2)}:1; con fondo claro ${clear.toFixed(2)}:1 y tinta ${ink}` };
    },
  },
  {
    name: "Modo capa: sin texto, página transparente y el fondo pintado en su capa",
    async run(page, { base }) {
      await page.goto(`${base}?modo=capa`);
      const r = await page.evaluate(() => ({
        html: getComputedStyle(document.documentElement).backgroundColor,
        texto: getComputedStyle(document.querySelector(".contenido")).display,
        fondo: getComputedStyle(document.getElementById("fondo")).backgroundColor,
      }));
      return { ok: r.html === "rgba(0, 0, 0, 0)" && r.texto === "none" && r.fondo !== "rgba(0, 0, 0, 0)", detail: JSON.stringify(r) };
    },
  },
  {
    name: "El grano es una tesela de ruido que encaja (stitch) con la intensidad elegida",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`);
      await send(page, { type: "kp:params", params: { grain: 18 } });
      const r = await page.evaluate(() => {
        const after = getComputedStyle(document.getElementById("fondo"), "::after");
        const image = decodeURIComponent(after.backgroundImage);
        return { opacity: after.opacity, stitch: /stitchTiles='stitch'/.test(image), noise: /fractalNoise/.test(image), size: after.backgroundSize };
      });
      await send(page, { type: "kp:params", params: { grain: 10 } });
      return { ok: r.opacity === "0.18" && r.stitch && r.noise && r.size === "200px 200px", detail: JSON.stringify(r) };
    },
  },
];
