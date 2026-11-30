// Medidas propuestas para la pieza. No ejecutadas por Codex.
const DURATION = 1200;
export const config = {
  freezeAt: 1100,
  poster: { at: 1100 },
  video: { start: 0, seconds: 6 },
};

export const checks = [
  {
    name: "Cobertura real sin huecos verticales y salida completa con 3 y 8 bandas en tres tamaños",
    async run(page, { base, send, freeze }) {
      const original = page.viewportSize();
      const samples = [];
      try {
        for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }, { width: 1440, height: 900 }]) {
          await page.setViewportSize(viewport);
          await page.goto(`${base}?modo=capa&loop=0`);
          for (const bands of [3, 8]) {
            await send(page, { type: "kp:params", params: { bands } });
            await send(page, { type: "kp:replay" });
            const frames = [];
            for (const time of [0, DURATION * 0.5, DURATION]) {
              await freeze(page, time);
              frames.push(await page.evaluate(() => {
                const rects = [...document.querySelectorAll(".banda")].map((node) => node.getBoundingClientRect()).sort((a, b) => a.top - b.top);
                return {
                  count: rects.length,
                  sideMargin: Math.min(...rects.flatMap((r) => [-r.left, r.right - innerWidth])),
                  topMargin: -rects[0].top,
                  bottomMargin: rects.at(-1).bottom - innerHeight,
                  overlap: Math.min(...rects.slice(1).map((r, i) => rects[i].bottom - r.top)),
                  outside: rects.every((r) => r.right <= 0 || r.left >= innerWidth),
                };
              }));
            }
            const [start, cover, end] = frames;
            samples.push({ ...viewport, bands, ...cover, extremesOutside: start.outside && end.outside });
          }
        }
      } finally { if (original) await page.setViewportSize(original); }
      return {
        ok: samples.every((r) => r.count === r.bands && r.sideMargin >= 0 && r.topMargin >= 0 && r.bottomMargin >= 0 && r.overlap >= 1.9 && r.extremesOutside),
        detail: samples.map((r) => `${r.width}×${r.height}, ${r.count} bandas: solape ${r.overlap.toFixed(2)}px, margen lateral ${r.sideMargin.toFixed(2)}px, fuera en extremos ${r.extremesOutside}`).join("; "),
      };
    },
  },
  {
    name: "El escalonado produce posiciones distintas y las tres direcciones cambian el recorrido",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?modo=capa&loop=0`);
      const samples = [];
      for (const direction of ["desde la izquierda", "desde la derecha", "alternadas"]) {
        await send(page, { type: "kp:params", params: { bands: 5, direction } });
        await send(page, { type: "kp:replay" });
        await freeze(page, DURATION * 0.2);
        const offsets = await page.evaluate(() => [...document.querySelectorAll(".banda")].map((node) => {
          const rect = node.getBoundingClientRect();
          return (rect.x + rect.width / 2 - innerWidth / 2) / innerWidth;
        }));
        samples.push({ direction, offsets });
      }
      const [left, right, alternate] = samples.map((r) => r.offsets);
      return {
        ok: left.every((x) => x < 0) && right.every((x) => x > 0) && alternate.every((x, i) => i % 2 === 0 ? x < 0 : x > 0) && Math.abs(left[0] - left.at(-1)) > 0.05,
        detail: samples.map((r) => `${r.direction}: ${r.offsets.map((v) => v.toFixed(3)).join(", ")} anchos de pantalla`).join("; "),
      };
    },
  },
  {
    name: "Cada replay avisa una vez y no acumula relojes ni bandas",
    async run(page, { base, send, freeze }) {
      await page.addInitScript(() => {
        window.__avisosBandas = 0;
        addEventListener("message", (event) => { if (event.data?.type === "kp:covered") window.__avisosBandas++; });
      });
      await page.goto(`${base}?modo=capa&loop=0`);
      await send(page, { type: "kp:replay" });
      await freeze(page, DURATION * 0.5);
      await freeze(page, DURATION * 0.8);
      const first = await page.evaluate(() => window.__avisosBandas);
      await send(page, { type: "kp:params", params: { bands: 8 } });
      await send(page, { type: "kp:replay" });
      await freeze(page, DURATION * 0.5);
      const result = await page.evaluate(() => ({
        events: window.__avisosBandas,
        clocks: document.getAnimations().filter((a) => a.effect.target.id === "reloj").length,
        nodes: document.querySelectorAll(".banda").length,
      }));
      return { ok: first === 1 && result.events === 2 && result.clocks === 1 && result.nodes === 8, detail: `Primer replay ${first}; total ${result.events}; relojes ${result.clocks}; bandas ${result.nodes}` };
    },
  },
  {
    name: "Movimiento reducido: sin autoplay, bandas ocultas y reproducción solo con opacidad",
    async run(page, { base }) {
      try {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(base);
        await page.waitForTimeout(200);
        const idle = await page.evaluate(() => document.getAnimations().length === 0);
        await page.getByRole("button", { name: "Reproducir", exact: true }).click();
        const result = await page.evaluate(() => ({
          hidden: [...document.querySelectorAll(".banda")].every((node) => getComputedStyle(node).display === "none"),
          keys: document.getAnimations().flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k))).filter((key) => !["offset", "computedOffset", "easing", "composite"].includes(key)),
        }));
        return { ok: idle && result.hidden && result.keys.length > 0 && result.keys.every((key) => key === "opacity"), detail: `Sin autoplay ${idle}; bandas ocultas ${result.hidden}; propiedades ${result.keys.join(", ")}` };
      } finally { await page.emulateMedia({ reducedMotion: "no-preference" }); }
    },
  },
  {
    name: "loop=0 espera y el ciclo cierra con contenido idéntico sin robar el foco",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await page.waitForTimeout(200);
      const idle = await page.evaluate(() => document.getAnimations().length === 0);
      const focusBefore = await page.evaluate(() => document.activeElement.tagName);
      const viewport = page.viewportSize();
      const shot = () => page.screenshot({ clip: { x: 0, y: 0, width: viewport.width, height: viewport.height - 64 } });
      const first = await shot();
      await send(page, { type: "kp:replay" });
      await freeze(page, 6000);
      const last = await shot();
      const focusAfter = await page.evaluate(() => document.activeElement.tagName);
      return { ok: idle && Buffer.compare(first, last) === 0 && focusBefore === focusAfter, detail: `Sin autoplay ${idle}; foco ${focusBefore}→${focusAfter}; cierre idéntico ${Buffer.compare(first, last) === 0}` };
    },
  },
];
