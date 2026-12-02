// Comprobaciones propias de «Costura de luz» para scripts/validar-animacion.mjs.
// Miden lo que la pieza promete: bucle exacto, meseta de comparación a la mitad, brillo ligado a la velocidad,
// rótulos HTML a cada lado de la costura, pareja anterior visible al cambiar y dibujo detenido al salir.
export const config = { freezeAt: 2600, poster: { at: 4500 }, video: { start: 0.5, seconds: 7.5 } };

const DURATION = 12000;
const ready = (page) => page.waitForFunction(() => document.querySelector("canvas")?.dataset.pareja);
const read = (page) => page.evaluate(() => {
  const d = document.querySelector("canvas").dataset;
  const box = (id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left, w: r.width, o: Number(getComputedStyle(document.getElementById(id)).opacity) }; };
  const c = document.getElementById("objeto").getBoundingClientRect();
  return { seam: Number(d.costura), v: Number(d.velocidad), a: box("rotulo-a"), b: box("rotulo-b"), left: c.left, width: c.width };
});

export const checks = [
  {
    name: "El bucle cierra en el plano: el fotograma 0 y el último no se distinguen",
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
    name: "Meseta de comparación: la costura se queda a la mitad, quieta y sin brillo, entre u = 0,30 y 0,45",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:replay" });
      const samples = [];
      for (const u of [0.31, 0.36, 0.41, 0.44]) { await freeze(page, u * DURATION); samples.push(await read(page)); }
      const ok = samples.every((s) => Math.abs(s.seam - 0.5) < 0.005 && s.v < 0.05);
      return { ok, detail: samples.map((s) => `${s.seam.toFixed(3)}/${s.v.toFixed(3)}`).join(" · ") };
    },
  },
  {
    name: "El brillo depende de la velocidad: máximo a mitad del recorrido, nulo en las mesetas",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:replay" });
      const at = async (u) => { await freeze(page, u * DURATION); return read(page); };
      const moving = await at(0.2), still = await at(0.66);
      return { ok: moving.v > 0.9 && still.v < 0.02, detail: `velocidad normalizada a mitad del tramo ${moving.v.toFixed(3)}; en la meseta de la obra ${still.v.toFixed(3)}` };
    },
  },
  {
    name: "Cada rótulo HTML va a su lado de la costura",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:replay" });
      await freeze(page, 0.4 * DURATION);
      const s = await read(page);
      const seamX = s.left + s.seam * s.width;
      const ok = s.b.x + s.b.w < seamX && s.a.x > seamX && s.a.o > 0.9 && s.b.o > 0.9;
      return { ok, detail: `costura en x = ${seamX.toFixed(0)}; obra ${s.b.x.toFixed(0)}–${(s.b.x + s.b.w).toFixed(0)}; plano desde ${s.a.x.toFixed(0)}` };
    },
  },
  {
    name: "Al cambiar de pareja, la anterior sigue en pantalla hasta que llegan las dos imágenes nuevas",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      const during = await page.evaluate(() => new Promise((resolve) => {
        window.addEventListener("message", () => {
          const c = document.querySelector("canvas");
          resolve({ visible: !c.hidden, pareja: c.dataset.pareja });
        }, { once: true });
        window.postMessage({ type: "kp:params", params: { pair: "Salón" } }, "*");
      }));
      await page.waitForFunction(() => document.querySelector("canvas").dataset.pareja === "Salón");
      return { ok: during.visible && during.pareja === "Edificio", detail: JSON.stringify(during) };
    },
  },
  {
    name: "El titular es texto literal y los valores inválidos se ignoran",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:params", params: { name: "<Plano & obra>", tilt: 90, pair: "Otra", color: "oro" } });
      const state = await page.evaluate(() => ({ text: document.getElementById("titular").textContent, children: document.querySelectorAll("#titular *").length, pareja: document.querySelector("canvas").dataset.pareja }));
      return { ok: state.text === "<Plano & obra>" && state.children === 0 && state.pareja === "Edificio", detail: JSON.stringify(state) };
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
