// Comprobaciones propuestas para la apertura circular. No ejecutadas por Codex.
const DURATION = 900;
export const config = { freezeAt: 800 + DURATION * 0.25, poster: { at: 800 + DURATION * 0.25 }, video: { start: 0, seconds: 5.4 } };

export const checks = [
  {
    name: "El radio real alcanza las cuatro esquinas en ambos orígenes y tamaños",
    async run(page, { base, send, freeze }) {
      const original = page.viewportSize();
      const samples = [];
      try {
        for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
          await page.setViewportSize(viewport);
          await page.goto(`${base}?modo=capa&loop=0`);
          for (const origin of ["centro", "esquina inferior"]) {
            await send(page, { type: "kp:params", params: { origin } });
            await send(page, { type: "kp:replay" });
            await freeze(page, DURATION * 0.5);
            const result = await page.evaluate(() => {
              const rect = document.querySelector(".circulo").getBoundingClientRect();
              const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
              const farthest = Math.max(...[[0, 0], [innerWidth, 0], [0, innerHeight], [innerWidth, innerHeight]].map(([a, b]) => Math.hypot(a - x, b - y)));
              return { margin: rect.width / 2 - farthest, deformation: Math.abs(rect.width - rect.height) };
            });
            samples.push({ ...result, width: viewport.width, origin });
          }
        }
      } finally { if (original) await page.setViewportSize(original); }
      return { ok: samples.every((r) => r.margin >= 0 && r.deformation < 0.1), detail: samples.map((r) => `${r.width}, ${r.origin}: margen ${r.margin.toFixed(2)}px, deformación ${r.deformation.toFixed(3)}px`).join("; ") };
    },
  },
  {
    name: "El disco crece, desaparece al final y su punto de origen cambia de verdad",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?modo=capa&loop=0`);
      await send(page, { type: "kp:replay" });
      await freeze(page, DURATION * 0.2);
      const first = await page.evaluate(() => {
        const el = document.querySelector(".circulo"); const r = el.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2, scale: new DOMMatrix(getComputedStyle(el).transform).a };
      });
      await send(page, { type: "kp:params", params: { origin: "esquina inferior" } });
      await send(page, { type: "kp:replay" });
      await freeze(page, DURATION * 0.2);
      const corner = await page.evaluate(() => { const r = document.querySelector(".circulo").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      await freeze(page, DURATION);
      const finalScale = await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector(".circulo")).transform).a);
      return { ok: first.scale > 0 && first.scale < 1 && Math.hypot(first.x - corner.x, first.y - corner.y) > 100 && Math.abs(finalScale) < 0.001,
        detail: `Escala intermedia ${first.scale.toFixed(3)}, final ${finalScale.toFixed(3)}; desplazamiento del origen ${Math.hypot(first.x - corner.x, first.y - corner.y).toFixed(1)}px` };
    },
  },
  {
    name: "Movimiento reducido: sin expansión, solo un fundido y sin autoplay",
    async run(page, { base }) {
      try {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(base);
        await page.waitForTimeout(200);
        const idle = await page.evaluate(() => document.getAnimations().length === 0);
        await page.getByRole("button", { name: "Reproducir", exact: true }).click();
        const result = await page.evaluate(() => ({
          display: getComputedStyle(document.querySelector(".circulo")).display,
          keys: document.getAnimations().flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k))).filter((key) => !["offset", "computedOffset", "easing", "composite"].includes(key)),
        }));
        return { ok: idle && result.display === "none" && result.keys.length > 0 && result.keys.every((key) => key === "opacity"), detail: `Reposo sin reloj ${idle}; disco ${result.display}; animación ${result.keys.join(", ")}` };
      } finally { await page.emulateMedia({ reducedMotion: "no-preference" }); }
    },
  },
  {
    name: "kp:covered se emite una vez por replay y el segundo replay no duplica el reloj",
    async run(page, { base, send, freeze }) {
      await page.addInitScript(() => {
        window.__avisosCirculo = 0;
        addEventListener("message", (event) => { if (event.data?.type === "kp:covered") window.__avisosCirculo++; });
      });
      await page.goto(`${base}?modo=capa&loop=0`);
      await send(page, { type: "kp:replay" });
      await freeze(page, DURATION * 0.5);
      await freeze(page, DURATION * 0.8);
      const first = await page.evaluate(() => window.__avisosCirculo);
      await send(page, { type: "kp:replay" });
      await freeze(page, DURATION * 0.5);
      const result = await page.evaluate(() => ({ events: window.__avisosCirculo, clocks: document.getAnimations().filter((a) => a.effect.target.id === "reloj").length }));
      return { ok: first === 1 && result.events === 2 && result.clocks === 1, detail: `Primer replay ${first}; total ${result.events}; relojes ${result.clocks}` };
    },
  },
  {
    name: "loop=0 espera; el ciclo vuelve al mismo fotograma sin cambiar el foco",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await page.waitForTimeout(200);
      const idle = await page.evaluate(() => document.getAnimations().length === 0);
      const focusBefore = await page.evaluate(() => document.activeElement.tagName);
      const viewport = page.viewportSize();
      const shot = () => page.screenshot({ clip: { x: 0, y: 0, width: viewport.width, height: viewport.height - 64 } });
      const first = await shot();
      await send(page, { type: "kp:replay" });
      await freeze(page, 5400);
      const last = await shot();
      const focusAfter = await page.evaluate(() => document.activeElement.tagName);
      return { ok: idle && Buffer.compare(first, last) === 0 && focusBefore === focusAfter, detail: `Sin autoplay ${idle}; foco ${focusBefore}→${focusAfter}; contenido sin controles: cierre ${Buffer.compare(first, last) === 0 ? "idéntico" : "distinto"}` };
    },
  },
];
