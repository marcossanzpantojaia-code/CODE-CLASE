// Comprobaciones propias de «Ventanilla que se abre» para scripts/validar-animacion.mjs.
// Miden lo que la pieza promete: bucle exacto, amago de la persiana, zoom exponencial con contrazoom desfasado,
// contraste del titular sobre el paisaje (TEST-003), foto anterior visible al cambiar y bucle detenido al salir.
export const config = { freezeAt: 3400, poster: { at: 3700 }, video: { start: 0.5, seconds: 7 } };

const DURATION = 12000;
const ready = (page) => page.waitForFunction(() => document.querySelector("canvas")?.dataset.foto);
const read = (page) => page.evaluate(() => {
  const d = document.querySelector("canvas").dataset;
  return { s: Number(d.escala), e: Number(d.exterior), shade: Number(d.persiana) };
});

export const checks = [
  {
    name: "El bucle cierra con la ventanilla abierta: el fotograma 0 y el último no se distinguen",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:replay" });
      const sharp = (await import("sharp")).default;
      const grey = async () => sharp(await page.locator("#objeto").screenshot()).greyscale().raw().toBuffer();
      await freeze(page, 0);
      const a = await grey();
      await freeze(page, DURATION - 1);
      const b = await grey();
      let sum = 0;
      for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
      return { ok: sum / a.length < 0.5, detail: `diferencia media ${(sum / a.length).toFixed(3)} niveles` };
    },
  },
  {
    name: "La persiana amaga hacia abajo antes de subir y termina abierta",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:replay" });
      const values = [];
      for (let k = 0; k <= 40; k++) {
        await freeze(page, (0.9 + (0.1 * k) / 40) * DURATION - (k === 40 ? 1 : 0));
        values.push((await read(page)).shade);
      }
      const peak = Math.max(...values);
      return { ok: peak > 1.03 && values.at(-1) < 0.001, detail: `máximo ${peak.toFixed(3)} (cerrada = 1); al final ${values.at(-1)}` };
    },
  },
  {
    name: "La cámara atraviesa la ventanilla con zoom exponencial y el exterior se asienta después (pistas desfasadas)",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:replay" });
      const at = async (u) => { await freeze(page, u * DURATION); return read(page); };
      const anticipation = await at(0.16), through = await at(0.34), settle = await at(0.44), mid = await at(0.255);
      const logMid = Math.log(mid.s) / Math.log(through.s);
      const ok = anticipation.s < 1 && Math.abs(through.s - 10) < 0.01 && through.e > 1.005 && Math.abs(settle.e - 1) < 0.01 && logMid > 0.05 && logMid < 0.25;
      return { ok, detail: `amago ${anticipation.s.toFixed(3)}; escala al salir ${through.s.toFixed(2)} con el exterior aún en ${through.e.toFixed(3)}; exterior asentado ${settle.e.toFixed(3)}; a mitad del paso el log de la escala va al ${(logMid * 100).toFixed(0)} % (cúbica: 12,5 %)` };
    },
  },
  {
    name: "El titular y la descripción se leen sobre el paisaje con el velo (TEST-003: 3:1 y 4,5:1 en el percentil 10)",
    async run(page, { base, send, freeze }) {
      const sharp = (await import("sharp")).default;
      const lum = (r, g, b) => [r, g, b].map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
      const ink = lum(0x1d, 0x24, 0x30);
      const results = [];
      for (const photo of ["Montaña", "Playa"]) {
        await page.goto(`${base}?loop=0`);
        await ready(page);
        await send(page, { type: "kp:params", params: { photo } });
        await page.waitForFunction((n) => document.querySelector("canvas").dataset.foto === n, photo);
        await send(page, { type: "kp:replay" });
        await freeze(page, 0.45 * DURATION);
        for (const [selector, min] of [["#titular", 3], [".descripcion", 4.5]]) {
          const box = await page.locator(selector).boundingBox();
          await page.addStyleTag({ content: `${selector}{color:transparent!important}` });
          const png = await page.screenshot({ clip: box });
          const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
          const ratios = [];
          for (let i = 0; i < data.length; i += info.channels) ratios.push((lum(data[i], data[i + 1], data[i + 2]) + 0.05) / (ink + 0.05));
          ratios.sort((a, b) => a - b);
          results.push({ photo, selector, p10: +ratios[Math.floor(ratios.length * 0.1)].toFixed(2), min });
        }
      }
      return { ok: results.every((r) => r.p10 >= r.min), detail: JSON.stringify(results) };
    },
  },
  {
    name: "Al cambiar de paisaje, el anterior sigue en pantalla hasta que llega el nuevo",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      const during = await page.evaluate(() => new Promise((resolve) => {
        window.addEventListener("message", () => {
          const c = document.querySelector("canvas");
          resolve({ visible: !c.hidden, foto: c.dataset.foto });
        }, { once: true });
        window.postMessage({ type: "kp:params", params: { photo: "Playa" } }, "*");
      }));
      await page.waitForFunction(() => document.querySelector("canvas").dataset.foto === "Playa");
      return { ok: during.visible && during.foto === "Montaña", detail: JSON.stringify(during) };
    },
  },
  {
    name: "El titular es texto literal y los valores inválidos se ignoran",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:params", params: { name: "<Mira & vuela>", depth: 99, photo: "Luna", base: "crema" } });
      const state = await page.evaluate(() => ({ text: document.getElementById("titular").textContent, children: document.querySelectorAll("#titular *").length, foto: document.querySelector("canvas").dataset.foto }));
      return { ok: state.text === "<Mira & vuela>" && state.children === 0 && state.foto === "Montaña", detail: JSON.stringify(state) };
    },
  },
  {
    name: "Al salir se detiene el dibujo",
    async run(page, { base }) {
      await page.goto(base);
      await ready(page);
      const state = await page.evaluate(async () => {
        const c = document.querySelector("canvas");
        window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: false }));
        await new Promise((r) => setTimeout(r, 100));
        const before = c.dataset.fase;
        await new Promise((r) => setTimeout(r, 400));
        return { before, after: c.dataset.fase };
      });
      return { ok: state.before === state.after, detail: JSON.stringify(state) };
    },
  },
];
