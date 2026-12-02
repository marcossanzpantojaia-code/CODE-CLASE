// Comprobaciones propias de «Vuelta al mundo en avión» para scripts/validar-animacion.mjs.
// Miden lo que la pieza promete: bucle exacto, despegue y aterrizaje en cada ciudad (altura 0 en tierra), la cámara
// que se aleja antes de la mitad del vuelo (pistas desfasadas), los rótulos HTML de las escalas, presupuesto y limpieza.
export const config = { freezeAt: 3600, poster: { at: 3600 }, video: { start: 0.5, seconds: 7.5 } };

const DURATION = 30000;
const ready = (page) => page.waitForFunction(() => document.querySelector("canvas")?.dataset.puntos);
async function sweep(page, freeze, steps, from = 0, to = 1) {
  const out = [];
  for (let k = 0; k <= steps; k++) {
    const u = from + ((to - from) * k) / steps;
    await freeze(page, u * DURATION);
    out.push({ u, ...(await page.evaluate(() => {
      const d = document.querySelector("canvas").dataset, l = document.getElementById("ciudad");
      return { tramo: Number(d.tramo), alt: Number(d.altura), t: Number(d.avance), dist: Number(d.distancia), label: l.textContent, labelOn: Number(getComputedStyle(l).opacity) > 0.5 };
    })) });
  }
  return out;
}

export const checks = [
  {
    name: "El bucle cierra en Madrid: el fotograma 0 y el último no se distinguen",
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
    name: "Cada tramo despega y aterriza en su ciudad: altura 0 en tierra, máxima a mitad de vuelo y avance 1 al llegar",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:replay" });
      const s = await sweep(page, freeze, 200);
      const legs = [...new Set(s.map((x) => x.tramo))];
      const results = legs.map((k) => {
        const leg = s.filter((x) => x.tramo === k);
        const ground = leg.filter((x) => x.t === 0);
        const top = leg.reduce((a, x) => (x.alt > a.alt ? x : a));
        return { k, tierra: ground.every((x) => x.alt === 0), pico: +top.t.toFixed(2), llega: +Math.max(...leg.map((x) => x.t)).toFixed(3) };
      });
      const ok = legs.length === 5 && results.every((r) => r.tierra && r.pico > 0.4 && r.pico < 0.6 && r.llega > 0.995);
      return { ok, detail: JSON.stringify(results) };
    },
  },
  {
    name: "Cámara desfasada: se aleja hasta su punto más lejano antes de la mitad del vuelo y vuelve antes de aterrizar",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:replay" });
      const s = await sweep(page, freeze, 120, 0, 0.2);
      const far = s.reduce((a, x) => (x.dist > a.dist ? x : a));
      const near = Math.min(...s.map((x) => x.dist));
      const landing = s.find((x) => x.t > 0.995);
      const ok = far.t > 0.15 && far.t < 0.5 && far.dist > near * 1.25 && landing && landing.dist < near * 1.02;
      return { ok, detail: `más lejos con el avión al ${(far.t * 100).toFixed(0)} % del vuelo (${far.dist} frente a ${near}); al aterrizar ${landing?.dist}` };
    },
  },
  {
    name: "El nombre de la ciudad es texto HTML y solo aparece mientras el avión está en tierra",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:replay" });
      const s = await sweep(page, freeze, 100);
      const shown = s.filter((x) => x.labelOn);
      const ok = shown.length > 0 && shown.every((x) => x.t === 0) && new Set(shown.map((x) => x.label)).size >= 3;
      return { ok, detail: `visible en ${shown.length} de ${s.length} pasos; ciudades: ${[...new Set(shown.map((x) => x.label))].join(", ")}` };
    },
  },
  {
    name: "Seis llamadas por fotograma, sin texturas y tope de píxeles",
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
      return { ok: results.every((r) => r.perFrame >= 5.5 && r.perFrame <= 6.5 && r.textures === 0 && r.pixels <= 1600000), detail: JSON.stringify(results) };
    },
  },
  {
    name: "Cambiar de ruta reconstruye solo las rutas y conserva la tierra",
    async run(page, { base, send }) {
      await page.addInitScript(() => {
        window.__kpUploads = [];
        const P = WebGLRenderingContext.prototype, up = P.bufferData;
        P.bufferData = function (...a) { window.__kpUploads.push(a[1]?.byteLength ?? 0); return up.apply(this, a); };
      });
      await page.goto(`${base}?loop=0`);
      await ready(page);
      const before = await page.evaluate(() => window.__kpUploads.length);
      await send(page, { type: "kp:params", params: { route: "Atlántico" } });
      const after = await page.evaluate(() => window.__kpUploads.slice(-1));
      const total = await page.evaluate(() => window.__kpUploads.length);
      const text = await page.locator("#ruta").textContent();
      await send(page, { type: "kp:params", params: { route: "Vuelta al mundo" } });
      return { ok: total - before === 1 && text === "Madrid · Nueva York · Ciudad de México", detail: `subidas nuevas: ${total - before} (${after} bytes); ruta en el texto: ${text}` };
    },
  },
  {
    name: "El titular es texto literal y los valores inválidos se ignoran",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`);
      await ready(page);
      await send(page, { type: "kp:params", params: { name: "<Vuela & vuelve>", tilt: 900, route: "Luna", base: "azul" } });
      const state = await page.evaluate(() => ({ text: document.getElementById("titular").textContent, children: document.querySelectorAll("#titular *").length, ruta: document.getElementById("ruta").textContent }));
      return { ok: state.text === "<Vuela & vuelve>" && state.children === 0 && state.ruta.startsWith("Madrid · Nueva York · Ciudad de México · Tokio"), detail: JSON.stringify(state) };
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
  },
  {
    name: "Al salir se liberan los cinco búferes y los cinco programas, y el dibujo se detiene",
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
      return { ok: state.buffer === 5 && state.program === 5 && state.drawsAfter === 0, detail: JSON.stringify(state) };
    },
  },
];
