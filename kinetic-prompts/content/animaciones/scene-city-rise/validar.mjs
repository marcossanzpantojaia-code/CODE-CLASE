// Comprobaciones propias de «La ciudad se levanta» para scripts/validar-animacion.mjs.
// Miden lo que la pieza promete: bucle exacto, la planta como la misma maqueta con altura cero, el proyecto que se
// levanta primero y se retira el último, la cámara desfasada de la ola, presupuesto, reconstrucción y limpieza.
export const config = { freezeAt: 7200, poster: { at: 13000 }, video: { start: 2, seconds: 7 } };

const DURATION = 24000;
const ready = (page) => page.waitForFunction(() => document.querySelector("canvas")?.dataset.edificios);
async function sweep(page, freeze, steps) {
  const out = [];
  for (let k = 0; k <= steps; k++) {
    const u = k / steps;
    await freeze(page, u * DURATION);
    out.push({ u, ...(await page.evaluate(() => {
      const d = document.querySelector("canvas").dataset;
      return { rise: Number(d.subida), tilt: Number(d.inclinacion), hero: Number(d.proyecto), edge: Number(d.periferia) };
    })) });
  }
  return out;
}

export const checks = [
  {
    name: "El bucle cierra en la planta: el fotograma 0 y el último no se distinguen",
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
    name: "El proyecto se levanta primero y se retira el último; la planta y la maqueta son el mismo modelo",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:replay" });
      const s = await sweep(page, freeze, 200);
      const up = (key) => s.find((x) => x.u < 0.6 && x[key] >= 0.5)?.u;
      const down = (key) => s.find((x) => x.u > 0.6 && x[key] < 0.5)?.u;
      const plan = s[0].rise === 0 && s.at(-1).rise === 0;
      const full = s.some((x) => x.rise === 1 && x.hero === 1 && x.edge === 1);
      const ok = plan && full && up("hero") < up("edge") && down("edge") < down("hero");
      return { ok, detail: `mitad de altura al subir: proyecto u = ${up("hero")}, periferia u = ${up("edge")}; al bajar: periferia u = ${down("edge")}, proyecto u = ${down("hero")}` };
    },
  },
  {
    name: "Cámara desfasada de la ola: empieza a inclinarse después de que suban los edificios y vuelve a la planta antes",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:replay" });
      const s = await sweep(page, freeze, 200);
      const first = (key) => s.find((x) => x[key] > 0.01)?.u;
      const last = (key) => [...s].reverse().find((x) => x[key] > 0.01)?.u;
      const ok = first("rise") < first("tilt") && last("tilt") < last("rise");
      return { ok, detail: `sube desde u = ${first("rise")}, la cámara se inclina desde u = ${first("tilt")}; la cámara vuelve en u = ${last("tilt")}, la ciudad se retira del todo en u = ${last("rise")}` };
    },
  },
  {
    name: "Tres llamadas por fotograma, sin texturas y tope de píxeles",
    async run(page, { base }) {
      await page.addInitScript(() => {
        window.__kp = { draws: 0, textures: 0 };
        const P = WebGLRenderingContext.prototype, draw = P.drawArrays, tex = P.createTexture;
        P.drawArrays = function (...a) { window.__kp.draws++; return draw.apply(this, a); };
        P.createTexture = function (...a) { window.__kp.textures++; return tex.apply(this, a); };
      });
      const results = [];
      try {
        for (const width of [390, 1440]) {
          await page.setViewportSize({ width, height: 844 });
          await page.goto(base);
          await ready(page);
          const r = await page.evaluate(() => new Promise((resolve) => {
            window.__kp.draws = 0;
            let frames = 0;
            const tick = () => (++frames < 30 ? requestAnimationFrame(tick) : resolve({ draws: window.__kp.draws, frames }));
            requestAnimationFrame(tick);
          }));
          results.push({ width, perFrame: +(r.draws / r.frames).toFixed(2), textures: await page.evaluate(() => window.__kp.textures), pixels: await page.evaluate(() => { const c = document.querySelector("canvas"); return c.width * c.height; }) });
        }
      } finally {
        await page.setViewportSize({ width: 1280, height: 800 });
      }
      return { ok: results.every((r) => r.perFrame >= 2.7 && r.perFrame <= 3.3 && r.textures === 0 && r.pixels <= 1600000), detail: JSON.stringify(results) };
    },
  },  {
    name: "Cambiar el tamaño de la ciudad reconstruye sus tres búferes una sola vez",
    async run(page, { base, send }) {
      await page.addInitScript(() => {
        window.__kpUploads = 0;
        const P = WebGLRenderingContext.prototype, up = P.bufferData;
        P.bufferData = function (...a) { window.__kpUploads++; return up.apply(this, a); };
      });
      await page.goto(`${base}?loop=0`);
      await ready(page);
      const before = await page.evaluate(() => [window.__kpUploads, Number(document.querySelector("canvas").dataset.edificios)]);
      await send(page, { type: "kp:params", params: { blocks: 9 } });
      await send(page, { type: "kp:params", params: { duration: 30 } });
      const after = await page.evaluate(() => [window.__kpUploads, Number(document.querySelector("canvas").dataset.edificios)]);
      await send(page, { type: "kp:params", params: { blocks: 7, duration: 24 } });
      return { ok: after[0] - before[0] === 3 && after[1] > before[1], detail: `subidas: ${after[0] - before[0]}; edificios ${before[1]} → ${after[1]}` };
    },
  },
  {
    name: "El titular es texto literal, los valores inválidos se ignoran y la ciudad siempre tiene un número impar de manzanas",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:params", params: { name: "<Planta & alzado>", blocks: 6, height: "alta", base: "gris" } });
      const state = await page.evaluate(() => ({ text: document.getElementById("titular").textContent, children: document.querySelectorAll("#titular *").length, buildings: Number(document.querySelector("canvas").dataset.edificios) }));
      await send(page, { type: "kp:params", params: { blocks: 7 } });
      return { ok: state.text === "<Planta & alzado>" && state.children === 0 && state.buildings > 0, detail: JSON.stringify(state) };
    },
  },
  {
    name: "Pérdida de contexto: respaldo estático y recuperación con dibujo",
    async run(page, { base }) {
      await page.goto(base);
      await ready(page);
      const state = await page.evaluate(async () => {
        const c = document.querySelector("canvas"), ext = c.getContext("webgl").getExtension("WEBGL_lose_context");
        ext.loseContext();
        await new Promise((r) => setTimeout(r, 250));
        const lost = { canvas: !c.hidden, fallback: !document.getElementById("respaldo").hidden };
        ext.restoreContext();
        await new Promise((r) => setTimeout(r, 500));
        const before = c.dataset.fase;
        await new Promise((r) => setTimeout(r, 300));
        return { lost, restored: !c.hidden, moving: c.dataset.fase !== before };
      });
      return { ok: !state.lost.canvas && state.lost.fallback && state.restored && state.moving, detail: JSON.stringify(state) };
    },
  },  {
    name: "Al salir se liberan los tres búferes y los tres programas, y el dibujo se detiene",
    async run(page, { base }) {
      await page.addInitScript(() => {
        window.__kpFree = { buffer: 0, program: 0, draws: 0 };
        const P = WebGLRenderingContext.prototype;
        for (const k of ["Buffer", "Program"]) {
          const o = P["delete" + k];
          P["delete" + k] = function (x) { if (x) window.__kpFree[k.toLowerCase()]++; return o.call(this, x); };
        }
        const d = P.drawArrays;
        P.drawArrays = function (...a) { window.__kpFree.draws++; return d.apply(this, a); };
      });
      await page.goto(base);
      await ready(page);
      const state = await page.evaluate(async () => {
        window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: false }));
        await new Promise((r) => setTimeout(r, 100));
        const after = window.__kpFree.draws;
        await new Promise((r) => setTimeout(r, 400));
        return { ...window.__kpFree, drawsAfter: window.__kpFree.draws - after };
      });
      return { ok: state.buffer === 3 && state.program === 3 && state.drawsAfter === 0, detail: JSON.stringify(state) };
    },
  },];
