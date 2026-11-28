// Comprobaciones propias de «Tarjetas que se apilan» para scripts/validar-animacion.mjs.
// Reloj por defecto: reposo 0,6 s, ida 3,3 s (p de 0 a 1, tres tarjetas que llegan), meseta 0,9 s y vuelta 1 s.
const at = (p) => 600 + p * 3300;
const back = (p) => 4800 + (1 - p) * 1000;

export const config = {
  freezeAt: at(0.5), // la tercera tarjeta a media subida, las dos primeras ya encogiendo
  poster: { at: at(1) }, // la pila completa
  video: { start: 0, seconds: 5.8 },
};

const pixels = async (buffer) => {
  const sharp = (await import("sharp")).default;
  return sharp(buffer).raw().toBuffer({ resolveWithObject: true });
};

export const checks = [
  {
    name: "Es reversible: al volver, el mismo punto del recorrido se ve igual (≤ 0,5 % de píxeles)",
    async run(page, { base, freeze, send }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await send(page, { type: "kp:replay" });
      let worst = 0;
      for (const p of [0.3, 0.6, 0.9]) {
        await freeze(page, at(p));
        const a = await pixels(await page.screenshot());
        await freeze(page, back(p));
        const b = await pixels(await page.screenshot());
        let diff = 0;
        for (let i = 0; i < a.data.length; i += a.info.channels)
          if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 24) diff++;
        worst = Math.max(worst, (diff / (a.info.width * a.info.height)) * 100);
      }
      return { ok: worst <= 0.5, detail: `peor caso ${worst.toFixed(3)} % (p = 0,3, 0,6 y 0,9)` };
    },
  },
  {
    name: "Al final, la pila es la de CARD-001: escalas 1 − (N−i)·5 %, la última a tamaño completo y el desfase de 24 px",
    async run(page, { base, freeze, send }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await send(page, { type: "kp:replay" });
      await freeze(page, at(1));
      const r = await page.evaluate(() => {
        const cards = [...document.querySelectorAll(".carta")];
        return cards.map((c) => ({ scale: new DOMMatrix(getComputedStyle(c).transform).a, top: c.getBoundingClientRect().top }));
      });
      const expected = [0.8, 0.85, 0.9, 1];
      const scalesOk = r.every((c, i) => Math.abs(c.scale - expected[i]) < 0.002);
      const gaps = r.slice(1).map((c, i) => c.top - r[i].top);
      const gapsOk = gaps.every((g) => Math.abs(g - 24) < 1.5);
      return { ok: scalesOk && gapsOk, detail: `escalas ${r.map((c) => c.scale.toFixed(3)).join(", ")} · desfases ${gaps.map((g) => g.toFixed(1)).join(", ")} px` };
    },
  },
  {
    name: "El fijado es sticky de CSS: las tarjetas no se mueven con JavaScript",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      const r = await page.evaluate(() => [...document.querySelectorAll(".tarjeta")].map((t) => getComputedStyle(t).position));
      return { ok: r.every((p) => p === "sticky"), detail: r.join(", ") };
    },
  },
  {
    name: "Con scroll real, el estado sigue al scroll (a mitad, la segunda tarjeta ya encoge)",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await page.mouse.wheel(0, 10);
      await page.evaluate(() => scrollTo(0, 3 * innerHeight * 0.5));
      await page.waitForTimeout(300);
      const s = await page.evaluate(() => [...document.querySelectorAll(".carta")].map((c) => new DOMMatrix(getComputedStyle(c).transform).a));
      return { ok: s[0] < 0.95 && s[1] < 1 && s[3] === 1, detail: `escalas ${s.map((x) => x.toFixed(3)).join(", ")}` };
    },
  },
];
