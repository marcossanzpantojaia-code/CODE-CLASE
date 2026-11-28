// Comprobaciones propias de «Producto fijo, entorno que cambia» para scripts/validar-animacion.mjs.
// Reloj por defecto: reposo 0,6 s, ida 4 s (p de 0 a 1), meseta 0,9 s y vuelta 1 s. Total 6,5 s.
const at = (p) => 600 + p * 4000; // instante de la ida para un progreso p
const back = (p) => 5500 + (1 - p) * 1000; // instante de la vuelta para el mismo p

export const config = {
  freezeAt: at(0.27), // acto 1 saliendo y panel del acto 2 a media subida: se ven los cinco parámetros
  poster: { at: at(0.5) }, // acto 2: foto de granos, granos desenfocados delante y contraluz
  video: { start: 0, seconds: 6.5 },
};

const pixels = async (buffer) => {
  const sharp = (await import("sharp")).default;
  return sharp(buffer).raw().toBuffer({ resolveWithObject: true });
};
const differs = (a, b, i) =>
  Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24;

export const checks = [
  {
    name: "Es reversible: al volver, el mismo punto del recorrido se ve igual (≤ 0,5 % de píxeles)",
    async run(page, { base, freeze, send }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await send(page, { type: "kp:replay" });
      let worst = 0;
      for (const p of [0.27, 0.5, 0.7]) {
        await freeze(page, at(p));
        const a = await pixels(await page.screenshot());
        await freeze(page, back(p));
        const b = await pixels(await page.screenshot());
        let diff = 0;
        for (let i = 0; i < a.data.length; i += a.info.channels) if (differs(a.data, b.data, i)) diff++;
        worst = Math.max(worst, (diff / (a.info.width * a.info.height)) * 100);
      }
      return { ok: worst <= 0.5, detail: `peor caso ${worst.toFixed(3)} % de píxeles distintos (p = 0,27, 0,5 y 0,7)` };
    },
  },
  {
    name: "El producto no se mueve: su centro queda en el mismo sitio (±1 px) en todo el recorrido",
    async run(page, { base, freeze, send }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await send(page, { type: "kp:replay" });
      const centers = [];
      for (const p of [0, 0.25, 0.5, 0.75, 1]) {
        await freeze(page, at(p));
        centers.push(
          await page.evaluate(() => {
            const r = document.getElementById("detras").getBoundingClientRect();
            return [r.left + r.width / 2, r.top + r.height / 2];
          }),
        );
      }
      const drift = Math.max(...centers.map(([x, y]) => Math.hypot(x - centers[0][0], y - centers[0][1])));
      return { ok: drift <= 1, detail: `deriva máxima ${drift.toFixed(2)} px en 5 puntos del recorrido` };
    },
  },
  {
    name: "El titular enhebrado se lee: la parte delantera tapa ≤ 15 % de la tinta de cada línea (1280 y 390 px)",
    async run(page, { base, freeze, send }) {
      const parts = [];
      let ok = true;
      for (const [w, h] of [[1280, 800], [390, 844]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto(`${base}?loop=0`, { waitUntil: "load" });
        await send(page, { type: "kp:replay" });
        await freeze(page, at(0));
        const hide = (sel) => page.evaluate((sel) => sel.forEach((s) => (document.querySelector(s).style.visibility = "hidden")), sel);
        const show = () => page.evaluate(() => ["#delante", "#t1", "#sobre-taza"].forEach((s) => (document.querySelector(s).style.visibility = "")));
        const all = await pixels(await page.screenshot());
        await hide(["#delante"]);
        const noFront = await pixels(await page.screenshot());
        await hide(["#t1", "#sobre-taza"]);
        const noText = await pixels(await page.screenshot());
        await show();
        const boxes = await page.evaluate(() =>
          [...document.querySelectorAll("#t1 .linea")].map((l) => {
            const r = l.getBoundingClientRect();
            return [Math.max(0, Math.floor(r.left)), Math.max(0, Math.floor(r.top)), Math.min(innerWidth, Math.ceil(r.right)), Math.min(innerHeight, Math.ceil(r.bottom))];
          }),
        );
        const ratios = boxes.map(([x0, y0, x1, y1]) => {
          let ink = 0, hidden = 0;
          for (let y = y0; y < y1; y++)
            for (let x = x0; x < x1; x++) {
              const i = (y * all.info.width + x) * all.info.channels;
              if (differs(noFront.data, noText.data, i)) ink++; // hay letra
              if (differs(all.data, noFront.data, i)) hidden++; // la parte delantera la tapa
            }
          return ink ? (hidden / ink) * 100 : 0;
        });
        if (ratios.some((r) => r > 15)) ok = false;
        parts.push(`${w} px: ${ratios.map((r) => `${r.toFixed(1)} %`).join(" y ")}`);
      }
      await page.setViewportSize({ width: 1280, height: 800 });
      return { ok, detail: `tinta tapada por línea · ${parts.join(" · ")}` };
    },
  },
  {
    name: "La copia clara coincide al píxel con el titular (±0,5 px), también con el acercamiento máximo",
    async run(page, { base, freeze, send }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      let worst = 0;
      for (const dolly of [6, 12]) {
        await send(page, { type: "kp:params", params: { dolly } });
        await send(page, { type: "kp:replay" });
        await freeze(page, at(0.1));
        worst = Math.max(
          worst,
          await page.evaluate(() => {
            const a = [...document.querySelectorAll("#t1 .linea > span")];
            const b = [...document.querySelectorAll("#t1-copia .linea > span")];
            return Math.max(...a.map((el, i) => {
              const r = el.getBoundingClientRect(), q = b[i].getBoundingClientRect();
              return Math.max(Math.abs(r.left - q.left), Math.abs(r.top - q.top), Math.abs(r.width - q.width), Math.abs(r.height - q.height));
            }));
          }),
        );
      }
      await send(page, { type: "kp:params", params: { dolly: 6 } });
      return { ok: worst <= 0.5, detail: `desajuste máximo ${worst.toFixed(3)} px` };
    },
  },
  {
    name: "El primer plano no tapa más del 10 % del producto en ningún momento",
    async run(page, { base, freeze, send }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await send(page, { type: "kp:replay" });
      let worst = 0;
      for (let p = 0.3; p <= 0.74; p += 0.02) {
        await freeze(page, at(p));
        worst = Math.max(
          worst,
          await page.evaluate(() => {
            const c = document.getElementById("detras").getBoundingClientRect();
            let covered = 0;
            for (const g of document.querySelectorAll(".grano")) {
              if (Number(getComputedStyle(g).opacity) < 0.05) continue;
              const r = g.getBoundingClientRect();
              const w = Math.max(0, Math.min(r.right, c.right) - Math.max(r.left, c.left));
              const h = Math.max(0, Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top));
              covered += w * h;
            }
            return (covered / (c.width * c.height)) * 100;
          }),
        );
      }
      return { ok: worst <= 10, detail: `peor caso ${worst.toFixed(1)} % del producto (por cajas, cota superior)` };
    },
  },
  {
    name: "Con scroll real, el estado sigue al scroll (a mitad, la foto del acto 2 cubre la pantalla)",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await page.mouse.wheel(0, 10);
      await page.evaluate(() => scrollTo(0, (document.getElementById("acto").offsetHeight - innerHeight) * 0.5));
      await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const panel = new DOMMatrix(getComputedStyle(document.getElementById("panel2")).transform);
        const circle = new DOMMatrix(getComputedStyle(document.getElementById("panel3")).transform);
        return { y: panel.m42, scale: circle.a };
      });
      return { ok: Math.abs(r.y) < 1 && r.scale < 0.01, detail: `panel a ${r.y.toFixed(1)} px · círculo a escala ${r.scale.toFixed(3)}` };
    },
  },
];
