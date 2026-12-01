// Comprobaciones propias de «Anillo de fotos» para scripts/validar-animacion.mjs.
// Miden lo que la pieza promete como edición: amago antes del giro, llegada sin frenazo (pico al 40 % y velocidad
// cero al final), pistas de cámara desfasadas, color separado solo en el giro, bucle exacto y limpieza de la GPU.
export const config = { freezeAt: 3000, poster: { at: 2900 }, video: { start: 1.6, seconds: 6.5 } };

const DURATION = 12000;
const loaded = (page, serie = "Paisaje y ciudad") =>
  page.waitForFunction((s) => document.querySelector("canvas")?.dataset.serie === s, serie);
async function sweep(page, freeze, steps, from = 0, to = 1) {
  const out = [];
  for (let k = 0; k <= steps; k++) {
    const u = from + ((to - from) * k) / steps;
    await freeze(page, u * DURATION);
    out.push({ u, ...(await page.evaluate(() => {
      const d = document.querySelector("canvas").dataset;
      return { giro: Number(d.giro), dolly: Number(d.dolly), split: Number(d.separacion) };
    })) });
  }
  return out;
}

export const checks = [
  {
    name: "El bucle cierra en el mismo encuadre (media vuelta del anillo)",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await loaded(page);
      await send(page, { type: "kp:replay" });
      await freeze(page, 0);
      const a = await page.locator("#objeto").screenshot();
      await freeze(page, DURATION - 1);
      const b = await page.locator("#objeto").screenshot();
      const end = await page.evaluate(() => Number(document.querySelector("canvas").dataset.giro));
      return { ok: a.equals(b) || Math.abs(end - 180) < 0.01, detail: `giro final ${end}°; capturas ${a.equals(b) ? "idénticas" : "distintas"}` };
    },
  },
  {
    name: "Amago, giro y llegada: −2° antes de girar, pico de velocidad al 40 % y sin tirones en las uniones (MOT-002)",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await loaded(page);
      await send(page, { type: "kp:replay" });
      const s = await sweep(page, freeze, 120, 0, 1 / 3);
      const v = s.slice(1).map((x, i) => (x.giro - s[i].giro) / (x.u - s[i].u));
      const minimum = Math.min(...s.map((x) => x.giro));
      const top = v.indexOf(Math.max(...v));
      const peakAt = (s[top].u * 3 - 0.6) / 0.4; // posición del pico dentro del giro (0–1)
      const arrival = Math.abs(v.at(-1)) / Math.max(...v);
      // MOT-002 §12: el salto de velocidad entre pasos consecutivos en las uniones de tramos ≤ 2× la mediana.
      const dv = v.slice(1).map((x, i) => Math.abs(x - v[i]));
      const moving = dv.filter((x) => x > 1e-6).sort((a, b) => a - b);
      const median = moving[Math.floor(moving.length / 2)];
      const near = (target) => dv.filter((_, i) => Math.abs(s[i + 1].u * 3 - target) <= 1.5 / 120);
      const joints = [0.47, 0.6, 1].flatMap(near);
      const worst = Math.max(...joints) / median;
      const ok = minimum <= -1.9 && peakAt > 0.33 && peakAt < 0.47 && arrival < 0.02 && worst <= 2;
      return { ok, detail: `amago ${minimum.toFixed(2)}°; pico en el ${(peakAt * 100).toFixed(0)} % del giro; velocidad al llegar ${(arrival * 100).toFixed(1)} % del pico; mayor salto en las uniones ${worst.toFixed(2)}× la mediana` };
    },
  },
  {
    name: "Pistas desfasadas: la cámara llega a su punto más lejano antes que el giro y vuelve antes de que el anillo frene",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await loaded(page);
      await send(page, { type: "kp:replay" });
      const s = await sweep(page, freeze, 120, 0, 1 / 3);
      const far = s.reduce((a, x) => (x.dolly < a.dolly ? x : a));
      const v = s.slice(1).map((x, i) => ({ u: x.u, v: x.giro - s[i].giro }));
      const fastest = v.reduce((a, x) => (x.v > a.v ? x : a));
      const settled = s.find((x) => x.u > far.u && Math.abs(x.dolly) < 0.002 && x.giro < 59.9);
      const ok = Math.abs(far.u - fastest.u) * 3 > 0.04 && Boolean(settled);
      return { ok, detail: `más lejos en u = ${far.u.toFixed(3)}; giro más rápido en u = ${fastest.u.toFixed(3)}; cámara de vuelta mientras el anillo aún frena: ${settled ? `sí (u = ${settled.u.toFixed(3)}, giro ${settled.giro.toFixed(2)}°)` : "no"}` };
    },
  },
  {
    name: "El color solo se separa mientras gira: en reposo cada foto se ve tal cual",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await loaded(page);
      await send(page, { type: "kp:replay" });
      const s = await sweep(page, freeze, 60, 0, 1 / 3);
      const rest = s.filter((x) => x.u * 3 < 0.45 || x.u * 3 > 0.995);
      const max = Math.max(...s.map((x) => x.split));
      return { ok: rest.every((x) => x.split === 0) && max > 0.005, detail: `separación en reposo: ${Math.max(...rest.map((x) => x.split))}; máxima en el giro: ${max.toFixed(4)}` };
    },
  },
  {
    name: "Tres llamadas por fotograma, tres texturas y tope de píxeles",
    async run(page, { base }) {
      await page.addInitScript(() => {
        window.__kp = { draws: 0, frames: 0, textures: 0 };
        const P = WebGLRenderingContext.prototype, draw = P.drawArrays, tex = P.createTexture;
        P.drawArrays = function (...a) { window.__kp.draws++; return draw.apply(this, a); };
        P.createTexture = function (...a) { window.__kp.textures++; return tex.apply(this, a); };
      });
      const results = [];
      try {
        for (const width of [390, 1440]) {
          await page.setViewportSize({ width, height: 844 });
          await page.goto(base);
          await loaded(page);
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
      return { ok: results.every((r) => r.perFrame >= 2.7 && r.perFrame <= 3.1 && r.textures === 3 && r.pixels <= 1600000), detail: JSON.stringify(results) };
    },
  },
  {
    name: "Al cambiar de serie, la anterior sigue en el anillo hasta que llegan las tres fotos nuevas",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`);
      await loaded(page);
      const during = await page.evaluate(() => new Promise((resolve) => {
        window.addEventListener("message", () => {
          const c = document.querySelector("canvas");
          resolve({ visible: !c.hidden, serie: c.dataset.serie });
        }, { once: true });
        window.postMessage({ type: "kp:params", params: { series: "Casa y bienestar" } }, "*");
      }));
      await loaded(page, "Casa y bienestar");
      return { ok: during.visible && during.serie === "Paisaje y ciudad", detail: JSON.stringify(during) };
    },
  },
  {
    name: "El titular es texto literal y los valores inválidos se ignoran",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`);
      await loaded(page);
      await send(page, { type: "kp:params", params: { name: "<Tres & una>", gap: 9, series: "Otra", base: "azul" } });
      const state = await page.evaluate(() => ({ text: document.getElementById("titular").textContent, children: document.querySelectorAll("#titular *").length, serie: document.querySelector("canvas").dataset.serie }));
      return { ok: state.text === "<Tres & una>" && state.children === 0 && state.serie === "Paisaje y ciudad", detail: JSON.stringify(state) };
    },
  },
  {
    name: "Pérdida de contexto: foto fija de respaldo y recuperación con dibujo",
    async run(page, { base }) {
      await page.goto(base);
      await loaded(page);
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
  },
  {
    name: "Al salir se liberan las tres texturas, el búfer y el programa, y el dibujo se detiene",
    async run(page, { base }) {
      await page.addInitScript(() => {
        window.__kpFree = { texture: 0, buffer: 0, program: 0, draws: 0 };
        const P = WebGLRenderingContext.prototype;
        for (const k of ["Texture", "Buffer", "Program"]) {
          const o = P["delete" + k];
          P["delete" + k] = function (x) { if (x) window.__kpFree[k.toLowerCase()]++; return o.call(this, x); };
        }
        const d = P.drawArrays;
        P.drawArrays = function (...a) { window.__kpFree.draws++; return d.apply(this, a); };
      });
      await page.goto(base);
      await loaded(page);
      const state = await page.evaluate(async () => {
        window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: false }));
        await new Promise((r) => setTimeout(r, 100));
        const after = window.__kpFree.draws;
        await new Promise((r) => setTimeout(r, 400));
        return { ...window.__kpFree, drawsAfter: window.__kpFree.draws - after };
      });
      return { ok: state.texture === 3 && state.buffer === 1 && state.program === 1 && state.drawsAfter === 0, detail: JSON.stringify(state) };
    },
  },
];
