// Comprobaciones propias de «Logotipo que se abre» para scripts/validar-animacion.mjs.
// Reloj por defecto: reposo 0,7 s, ida 3 s (p de 0 a 1), meseta 1,1 s y vuelta 1 s. Total 5,8 s.
const at = (p) => 700 + p * 3000;
const back = (p) => 4800 + (1 - p) * 1000;

export const config = {
  freezeAt: at(0.5), // a media apertura: el grano grande, la foto dentro y el color alrededor
  poster: { at: at(1) + 400 }, // el logotipo con la foto y el titular
  video: { start: 0, seconds: 5.8 },
};

const pixels = async (buffer) => {
  const sharp = (await import("sharp")).default;
  return sharp(buffer).raw().toBuffer({ resolveWithObject: true });
};
const BG = [0x14, 0x10, 0x0c];
const isBg = (d, i) => Math.abs(d[i] - BG[0]) + Math.abs(d[i + 1] - BG[1]) + Math.abs(d[i + 2] - BG[2]) < 12;

export const checks = [
  {
    name: "Es reversible: al volver, el mismo punto del recorrido se ve igual (≤ 0,5 % de píxeles)",
    async run(page, { base, freeze, send }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await send(page, { type: "kp:replay" });
      let worst = 0;
      for (const p of [0.3, 0.55, 0.8]) {
        await freeze(page, at(p));
        const a = await pixels(await page.screenshot());
        await freeze(page, back(p));
        const b = await pixels(await page.screenshot());
        let diff = 0;
        for (let i = 0; i < a.data.length; i += a.info.channels)
          if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 24) diff++;
        worst = Math.max(worst, (diff / (a.info.width * a.info.height)) * 100);
      }
      return { ok: worst <= 0.5, detail: `peor caso ${worst.toFixed(3)} % (p = 0,3, 0,55 y 0,8)` };
    },
  },
  {
    name: "Al principio la foto llena la pantalla y al final se ve el logotipo: foto dentro del grano y color fuera",
    async run(page, { base, freeze, send }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await send(page, { type: "kp:replay" });
      await freeze(page, at(0));
      const a = await pixels(await page.screenshot());
      let bgStart = 0;
      for (let i = 0; i < a.data.length; i += a.info.channels) if (isBg(a.data, i)) bgStart++;
      const startPct = (bgStart / (a.info.width * a.info.height)) * 100;
      await freeze(page, at(1));
      const b = await pixels(await page.screenshot());
      const origin = await page.evaluate(() => getComputedStyle(document.getElementById("capa")).transformOrigin.split(" ").map(parseFloat));
      const px = (x, y) => ((Math.round(y) * b.info.width + Math.round(x)) * b.info.channels);
      const corners = [[20, b.info.height - 20], [b.info.width - 20, b.info.height / 2], [b.info.width / 2, b.info.height * 0.62]];
      const outside = corners.every(([x, y]) => isBg(b.data, px(x, y)));
      const inside = !isBg(b.data, px(origin[0], origin[1]));
      return { ok: startPct < 1 && outside && inside, detail: `color de la capa al principio ${startPct.toFixed(2)} % · al final, fuera ${outside ? "color" : "otra cosa"} y dentro ${inside ? "foto" : "color"}` };
    },
  },
  {
    name: "Solo se escala la capa: el dibujo de la máscara no cambia durante el recorrido",
    async run(page, { base, freeze, send }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await send(page, { type: "kp:replay" });
      const state = () => page.evaluate(() => ({ g: document.getElementById("grano").getAttribute("transform"), s: new DOMMatrix(getComputedStyle(document.getElementById("capa")).transform).a }));
      await freeze(page, at(0.3));
      const a = await state();
      await freeze(page, at(0.6));
      const b = await state();
      return { ok: a.g === b.g && a.s > b.s && b.s > 1, detail: `escala ${a.s.toFixed(2)} → ${b.s.toFixed(2)} · máscara ${a.g === b.g ? "igual" : "cambia"}` };
    },
  },
  {
    name: "Con scroll real, el estado sigue al scroll (a mitad, el logotipo está a medio encoger)",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await page.mouse.wheel(0, 10);
      await page.evaluate(() => scrollTo(0, (document.getElementById("acto").offsetHeight - innerHeight) * 0.5));
      await page.waitForTimeout(300);
      const s = await page.evaluate(() => new DOMMatrix(getComputedStyle(document.getElementById("capa")).transform).a);
      return { ok: s > 1.5 && s < 20, detail: `escala ${s.toFixed(2)}` };
    },
  },
];
