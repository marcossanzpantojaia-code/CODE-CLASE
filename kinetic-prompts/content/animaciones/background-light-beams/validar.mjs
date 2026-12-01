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
        }, ["base", "color", "secondary"]);
      const dark = await measure();
      const light = { base: "#f4f4f2", color: "#e6e3dc", secondary: "#e6e3dc" };
      await send(page, { type: "kp:params", params: light });
      const clear = await measure();
      const ink = await page.evaluate(() => getComputedStyle(document.querySelector("h1")).color);
      await send(page, { type: "kp:params", params: {"base": "#07080b", "color": "#d61f3c", "secondary": "#17698a"} });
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
    name: "Hay tantos haces como se piden y con la inclinación elegida",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`);
      await send(page, { type: "kp:params", params: { count: 5, angle: 30 } });
      const r = await page.evaluate(() => ({ haces: document.querySelectorAll(".haz").length, giro: getComputedStyle(document.querySelector(".haces")).transform }));
      await send(page, { type: "kp:params", params: { count: 7, angle: 40 } });
      const m = r.giro.match(/matrix\(([^)]+)\)/);
      const b = m ? Number(m[1].split(",")[1]) : NaN;
      return { ok: r.haces === 5 && Math.abs(b + 0.5) < 0.01, detail: `${r.haces} haces; ${r.giro}` };
    },
  },
];
