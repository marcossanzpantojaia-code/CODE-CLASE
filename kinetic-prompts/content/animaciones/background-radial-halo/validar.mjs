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
        }, ["base", "color"]);
      const dark = await measure();
      const light = { base: "#f4f4f2", color: "#e6e3dc" };
      await send(page, { type: "kp:params", params: light });
      const clear = await measure();
      const ink = await page.evaluate(() => getComputedStyle(document.querySelector("h1")).color);
      await send(page, { type: "kp:params", params: {"base": "#0e1014", "color": "#6d5dfc"} });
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
    name: "La luz va en la posición elegida",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`);
      const read = () => page.evaluate(() => getComputedStyle(document.getElementById("fondo")).backgroundImage);
      const first = await read();
      await send(page, { type: "kp:params", params: { position: "Abajo a la izquierda" } });
      const moved = await read();
      await send(page, { type: "kp:params", params: { position: "Arriba a la derecha" } });
      return { ok: /80% 10%/.test(first) && /15% 90%/.test(moved), detail: `${first.slice(0, 60)} → ${moved.slice(0, 60)}` };
    },
  },
];
