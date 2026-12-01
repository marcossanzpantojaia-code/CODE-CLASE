// Comprobaciones propias de «Salto entre fotos» para scripts/validar-animacion.mjs.
// Miden lo que la pieza promete como edición: amago antes de la zambullida, corte en el instante de máxima velocidad
// con la misma rapidez a los dos lados, zoom exponencial, desenfoque solo durante el salto, bucle exacto y limpieza.
export const config = { freezeAt: 2960, poster: { at: 2800 }, video: { start: 1.6, seconds: 6 } };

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
      return { zoom: Number(d.zoom), foto: Number(d.foto), v: Number(d.velocidad), blur: Number(d.desenfoque) };
    })) });
  }
  return out;
}

export const checks = [
  {
    name: "El bucle cierra en la primera foto nítida: el fotograma 0 y el último no se distinguen",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await loaded(page);
      await send(page, { type: "kp:replay" });
      await freeze(page, 0);
      const sharp = (await import("sharp")).default;
      const grey = async () => sharp(await page.locator("#objeto").screenshot()).greyscale().raw().toBuffer();
      const a = await grey();
      await freeze(page, DURATION - 1);
      const b = await grey();
      const state = await page.evaluate(() => ({ ...document.querySelector("canvas").dataset }));
      let sum = 0;
      for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
      const gap = sum / a.length;
      // En el último milisegundo el zoom vale 1,0000000x: el muestreo bilineal puede mover algún píxel un nivel.
      return { ok: gap < 0.5 && state.foto === "0", detail: `diferencia media ${gap.toFixed(3)} niveles; final: foto ${state.foto}, zoom ${state.zoom}` };
    },
  },
  {
    name: "Corte en el instante de máxima velocidad y con la misma rapidez a los dos lados (EDIT-001, regla 4)",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await loaded(page);
      await send(page, { type: "kp:replay" });
      const s = await sweep(page, freeze, 240, 0, 1 / 3);
      const cut = s.findIndex((x, i) => i > 0 && x.foto !== s[i - 1].foto);
      const peak = s.reduce((a, x, i) => (x.v > s[a].v ? i : a), 0);
      const before = s[cut - 2].v, after = s[cut + 1].v;
      const ok = cut > 0 && Math.abs(cut - peak) <= 2 && Math.abs(before - after) <= 0.1;
      return { ok, detail: `corte en el paso ${cut}, pico de velocidad en el ${peak} (de 240 por tercio); velocidad antes ${before.toFixed(3)} y después ${after.toFixed(3)}` };
    },
  },
  {
    name: "Amago hacia atrás antes de la zambullida y reposo casi quieto (acercamiento ≤ 3,5 %)",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await loaded(page);
      await send(page, { type: "kp:replay" });
      const s = await sweep(page, freeze, 120, 0, 1 / 3);
      const hold = s.filter((x) => x.u * 3 < 0.42);
      const minimum = Math.min(...s.filter((x) => x.u * 3 < 0.6).map((x) => x.zoom));
      const drift = Math.max(...hold.map((x) => x.zoom));
      return { ok: minimum < 0.99 && minimum > 0.95 && drift <= 1.0351, detail: `zoom mínimo antes de saltar ${minimum.toFixed(4)}; máximo en reposo ${drift.toFixed(4)}` };
    },
  },
  {
    name: "Zoom exponencial: el logaritmo de la escala llega justo a la profundidad elegida en el corte",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await loaded(page);
      const results = [];
      for (const depth of [3, 6, 10]) {
        await send(page, { type: "kp:params", params: { depth } });
        await send(page, { type: "kp:replay" });
        // Barrido fino alrededor del corte (s = 0,78 ± 0,006): el máximo del zoom a cada lado.
        const s = await sweep(page, freeze, 40, (0.78 - 0.006) / 3, (0.78 + 0.006) / 3);
        const top = Math.max(...s.map((x) => x.zoom));
        results.push({ depth, top: +top.toFixed(3), error: +Math.abs(Math.log(top) / Math.log(depth) - 1).toFixed(4) });
      }
      await send(page, { type: "kp:params", params: { depth: 6 } });
      return { ok: results.every((r) => r.error < 0.02), detail: JSON.stringify(results) };
    },
  },
  {
    name: "Desenfoque y separación de color solo durante el salto: en reposo cada foto se ve nítida",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await loaded(page);
      await send(page, { type: "kp:replay" });
      const s = await sweep(page, freeze, 60, 0, 1 / 3);
      const rest = s.filter((x) => x.u * 3 < 0.5);
      const max = Math.max(...s.map((x) => x.blur));
      return { ok: rest.every((x) => x.blur < 0.0005) && max > 0.05, detail: `desenfoque máximo en reposo ${Math.max(...rest.map((x) => x.blur))}; en el salto ${max.toFixed(4)}` };
    },
  },
  {
    name: "Una llamada por fotograma, tres texturas y tope de píxeles",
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
      return { ok: results.every((r) => r.perFrame >= 0.9 && r.perFrame <= 1.1 && r.textures === 3 && r.pixels <= 1600000), detail: JSON.stringify(results) };
    },
  },
  {
    name: "Al cambiar de serie, la anterior sigue en pantalla hasta que llegan las tres fotos nuevas",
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
      await send(page, { type: "kp:params", params: { name: "<Tres & una>", depth: 99, series: "Otra", base: "azul" } });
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
