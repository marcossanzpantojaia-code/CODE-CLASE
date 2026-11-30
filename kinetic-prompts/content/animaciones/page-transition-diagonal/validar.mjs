// Comprobaciones propuestas para Claude. No ejecutadas por Codex.
const DURATION = 1000;
export const config = {
  freezeAt: 1050,
  poster: { at: 1050 },
  video: { start: 0, seconds: 5.6 },
};

export const checks = [
  {
    name: "El panel real cubre las cuatro esquinas en los ángulos extremos, ambas direcciones y dos tamaños",
    async run(page, { base, send, freeze }) {
      const original = page.viewportSize();
      const samples = [];
      try {
        for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
          await page.setViewportSize(viewport);
          await page.goto(`${base}?modo=capa&loop=0`);
          for (const angle of [-25, 0, 25]) {
            for (const direction of ["hacia la derecha", "hacia la izquierda"]) {
              await send(page, { type: "kp:params", params: { angle, direction } });
              await send(page, { type: "kp:replay" });
              await freeze(page, DURATION * 0.5);
              const margin = await page.evaluate(() => {
                const el = document.querySelector(".barrido");
                const rect = el.getBoundingClientRect();
                const m = new DOMMatrix(getComputedStyle(el).transform);
                const cx = rect.x + rect.width / 2, cy = rect.y + rect.height / 2;
                return Math.min(...[[0, 0], [innerWidth, 0], [0, innerHeight], [innerWidth, innerHeight]].flatMap(([x, y]) => {
                  const dx = x - cx, dy = y - cy;
                  return [el.offsetWidth / 2 - Math.abs(m.a * dx + m.b * dy), el.offsetHeight / 2 - Math.abs(m.c * dx + m.d * dy)];
                }));
              });
              samples.push({ ...viewport, angle, direction, margin });
            }
          }
        }
      } finally { if (original) await page.setViewportSize(original); }
      return { ok: samples.every((r) => r.margin >= 0), detail: samples.map((r) => `${r.width}px, ${r.angle}°, ${r.direction}: margen ${r.margin.toFixed(2)}px`).join("; ") };
    },
  },
  {
    name: "El sentido cambia de verdad y el panel sale completamente en ambos extremos",
    async run(page, { base, send, freeze }) {
      const samples = [];
      await page.goto(`${base}?modo=capa&loop=0`);
      for (const direction of ["hacia la derecha", "hacia la izquierda"]) {
        await send(page, { type: "kp:params", params: { direction } });
        await send(page, { type: "kp:replay" });
        const positions = [];
        for (const time of [0, DURATION * 0.2, DURATION]) {
          await freeze(page, time);
          positions.push(await page.evaluate(() => {
            const r = document.querySelector(".barrido").getBoundingClientRect();
            return { x: r.x + r.width / 2 - innerWidth / 2, outside: r.right <= 0 || r.left >= innerWidth };
          }));
        }
        samples.push({ direction, positions });
      }
      return {
        ok: samples.every((r) => r.positions[0].outside && r.positions[2].outside) && samples[0].positions[1].x < 0 && samples[1].positions[1].x > 0,
        detail: JSON.stringify(samples),
      };
    },
  },
  {
    name: "Un aviso de cobertura por replay y un solo reloj al repetir",
    async run(page, { base, send, freeze }) {
      await page.addInitScript(() => {
        window.__avisosDiagonal = 0;
        addEventListener("message", (event) => { if (event.data?.type === "kp:covered") window.__avisosDiagonal++; });
      });
      await page.goto(`${base}?modo=capa&loop=0`);
      await send(page, { type: "kp:replay" });
      await freeze(page, DURATION * 0.5);
      await freeze(page, DURATION * 0.8);
      const first = await page.evaluate(() => window.__avisosDiagonal);
      await send(page, { type: "kp:replay" });
      await freeze(page, DURATION * 0.5);
      const result = await page.evaluate(() => ({ events: window.__avisosDiagonal, clocks: document.getAnimations().filter((a) => a.effect.target.id === "reloj").length }));
      return { ok: first === 1 && result.events === 2 && result.clocks === 1, detail: `Primer replay ${first}; total ${result.events}; relojes ${result.clocks}` };
    },
  },
  {
    name: "Movimiento reducido: espera estática y reproducción solo con opacidad",
    async run(page, { base }) {
      try {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(base);
        await page.waitForTimeout(200);
        const idle = await page.evaluate(() => document.getAnimations().length === 0);
        await page.getByRole("button", { name: "Reproducir", exact: true }).click();
        const result = await page.evaluate(() => ({
          display: getComputedStyle(document.querySelector(".barrido")).display,
          keys: document.getAnimations().flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k))).filter((key) => !["offset", "computedOffset", "easing", "composite"].includes(key)),
        }));
        return { ok: idle && result.display === "none" && result.keys.length > 0 && result.keys.every((key) => key === "opacity"), detail: `Sin autoplay ${idle}; panel ${result.display}; propiedades ${result.keys.join(", ")}` };
      } finally { await page.emulateMedia({ reducedMotion: "no-preference" }); }
    },
  },
  {
    name: "loop=0 espera y el ciclo cierra con el mismo contenido y foco",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await page.waitForTimeout(200);
      const idle = await page.evaluate(() => document.getAnimations().length === 0);
      const focusBefore = await page.evaluate(() => document.activeElement.tagName);
      const viewport = page.viewportSize();
      const shot = () => page.screenshot({ clip: { x: 0, y: 0, width: viewport.width, height: viewport.height - 64 } });
      const first = await shot();
      await send(page, { type: "kp:replay" });
      await freeze(page, 5600);
      const last = await shot();
      const focusAfter = await page.evaluate(() => document.activeElement.tagName);
      return { ok: idle && Buffer.compare(first, last) === 0 && focusBefore === focusAfter, detail: `Sin autoplay ${idle}; foco ${focusBefore}→${focusAfter}; cierre idéntico ${Buffer.compare(first, last) === 0}` };
    },
  },
];
