// Comprobaciones propias de «Foto en partículas» para scripts/validar-animacion.mjs.
// Miden las reglas de edición que la pieza promete: bucle exacto, relevo foto → partículas sin valle de luz,
// velocidad sin saltos, foto anterior visible mientras llega la nueva, presupuesto y limpieza de la GPU.
export const config = { freezeAt: 4400, poster: { at: 2600 }, video: { start: 0.4, seconds: 4 } };

const DURATION = 12000;
async function grey(page) {
  const sharp = (await import("sharp")).default;
  const png = await page.locator("#objeto").screenshot();
  return sharp(png).resize(320).greyscale().raw().toBuffer();
}
const mean = (g) => g.reduce((a, v) => a + v, 0) / g.length;
const diff = (a, b) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
  return s / a.length;
};

export const checks = [
  {
    name: "El bucle cierra en la foto nítida: el fotograma 0 y el último son iguales",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await page.waitForFunction(() => document.querySelector("canvas")?.dataset.foto === "Águila");
      await send(page, { type: "kp:replay" });
      await freeze(page, 0);
      const a = await grey(page);
      await freeze(page, DURATION - 1);
      const b = await grey(page);
      await freeze(page, DURATION / 2);
      const c = await grey(page);
      const closing = diff(a, b), middle = diff(a, c);
      return { ok: closing < 0.5 && middle > 5, detail: `diferencia 0 ↔ final ${closing.toFixed(3)}; 0 ↔ mitad ${middle.toFixed(2)}` };
    },
  },
  {
    name: "Relevo sin valle de luz: la luminancia media no cae por debajo del 70 % del reposo (REC-002)",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await page.waitForFunction(() => document.querySelector("canvas")?.dataset.foto === "Águila");
      await send(page, { type: "kp:replay" });
      const values = [];
      for (let k = 0; k <= 40; k++) {
        await freeze(page, (k / 40) * DURATION);
        values.push(mean(await grey(page)));
      }
      const rest = values[0], low = Math.min(...values.slice(1, -1));
      const at = values.indexOf(low) / 40;
      return { ok: low >= rest * 0.7, detail: `reposo ${rest.toFixed(1)}; mínimo ${low.toFixed(1)} (${((low / rest) * 100).toFixed(0)} %) en u = ${at.toFixed(3)}` };
    },
  },
  {
    name: "Velocidad sin saltos: ningún paso cambia más de 2,5 veces la mediana (MOT-002)",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await page.waitForFunction(() => document.querySelector("canvas")?.dataset.foto === "Águila");
      await send(page, { type: "kp:replay" });
      const frames = [];
      for (let k = 0; k <= 60; k++) {
        await freeze(page, (k / 60) * DURATION);
        frames.push(await grey(page));
      }
      const speed = frames.slice(1).map((f, i) => diff(f, frames[i]));
      const moving = speed.filter((v) => v > 0.05).sort((a, b) => a - b);
      const median = moving[Math.floor(moving.length / 2)] ?? 0;
      const jumps = speed.slice(1).map((v, i) => Math.abs(v - speed[i]));
      const worst = Math.max(...jumps);
      return { ok: median > 0 && worst <= median * 2.5, detail: `mediana ${median.toFixed(2)}; mayor salto ${worst.toFixed(2)} (${(worst / median).toFixed(2)}×)` };
    },
  },
  {
    name: "Al cambiar de foto, la anterior sigue en pantalla hasta que llega la nueva",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`);
      await page.waitForFunction(() => document.querySelector("canvas")?.dataset.foto === "Águila");
      // El oyente se registra después del de la demo: se ejecuta justo tras aplicar el cambio.
      const during = await page.evaluate(() => new Promise((resolve) => {
        window.addEventListener("message", () => {
          const c = document.querySelector("canvas");
          resolve({ visible: !c.hidden, foto: c.dataset.foto, pedida: "Ciudad" });
        }, { once: true });
        window.postMessage({ type: "kp:params", params: { photo: "Ciudad" } }, "*");
      }));
      await page.waitForFunction(() => document.querySelector("canvas")?.dataset.foto === "Ciudad");
      return { ok: during.visible && during.foto === "Águila", detail: JSON.stringify(during) };
    },
  },
  {
    name: "Dos llamadas por fotograma, una textura y presupuesto de partículas y píxeles",
    async run(page, { base, send }) {
      await page.addInitScript(() => {
        window.__kp = { draws: [], textures: 0 };
        const P = WebGLRenderingContext.prototype, draw = P.drawArrays, tex = P.createTexture;
        P.drawArrays = function (...a) { window.__kp.draws.push(a[0]); return draw.apply(this, a); };
        P.createTexture = function (...a) { window.__kp.textures++; return tex.apply(this, a); };
      });
      const results = [];
      try {
        for (const width of [390, 1440]) {
          await page.setViewportSize({ width, height: 844 });
          await page.goto(base);
          await page.waitForFunction(() => document.querySelector("canvas")?.dataset.foto === "Águila");
          await page.evaluate(() => (window.__kp.draws = []));
          await page.waitForTimeout(400);
          results.push(await page.evaluate(() => {
            const c = document.querySelector("canvas"), d = window.__kp.draws;
            const strips = d.filter((m) => m === 5).length, points = d.filter((m) => m === 0).length;
            return { width: innerWidth, pixels: c.width * c.height, particles: Number(c.dataset.particulas), textures: window.__kp.textures, strips, points, other: d.length - strips - points };
          }));
        }
      } finally {
        await page.setViewportSize({ width: 1280, height: 800 });
      }
      await send(page, { type: "kp:params", params: {} });
      const ok = results.every((r) => r.pixels <= 1600000 && r.textures === 1 && r.strips > 0 && r.strips === r.points && r.other === 0)
        && results[0].particles < results[1].particles && results[1].particles <= 40000;
      return { ok, detail: JSON.stringify(results) };
    },
  },
  {
    name: "El titular es texto literal y los valores inválidos se ignoran",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`);
      await page.waitForFunction(() => document.querySelector("canvas")?.dataset.foto === "Águila");
      await send(page, { type: "kp:params", params: { name: "<Foto & luz>", count: 1e9, strength: "mucha", photo: "Otra", color: "red" } });
      const state = await page.evaluate(() => ({
        text: document.getElementById("titular").textContent,
        children: document.querySelectorAll("#titular *").length,
        particles: Number(document.querySelector("canvas").dataset.particulas),
        foto: document.querySelector("canvas").dataset.foto,
      }));
      return { ok: state.text === "<Foto & luz>" && state.children === 0 && state.particles <= 40000 && state.foto === "Águila", detail: JSON.stringify(state) };
    },
  },
  {
    name: "Pérdida de contexto: foto fija de respaldo y recuperación con dibujo",
    async run(page, { base }) {
      await page.goto(base);
      await page.waitForFunction(() => document.querySelector("canvas")?.dataset.foto === "Águila");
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
    name: "Al salir se liberan textura, búferes, programas y el dibujo se detiene",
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
      await page.waitForFunction(() => document.querySelector("canvas")?.dataset.foto === "Águila");
      const state = await page.evaluate(async () => {
        window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: false }));
        await new Promise((r) => setTimeout(r, 100));
        const after = window.__kpFree.draws;
        await new Promise((r) => setTimeout(r, 400));
        return { ...window.__kpFree, drawsAfter: window.__kpFree.draws - after };
      });
      return { ok: state.texture === 1 && state.buffer === 3 && state.program === 2 && state.drawsAfter === 0, detail: JSON.stringify(state) };
    },
  },
];
