// Medidas propuestas. No ejecutadas por Codex.
const DURATION = 1400;
export const config = { freezeAt: 1250, poster: { at: 1250 }, video: { start: 0, seconds: 6.4 } };

export const checks = [
  {
    name: "Cobertura de las esquinas reales de cada ventana, sesgo extremo y salida total",
    async run(page, { base, send, freeze }) {
      const original = page.viewportSize(); const samples = [];
      try {
        for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }, { width: 1440, height: 900 }]) {
          await page.setViewportSize(viewport);
          await page.goto(`${base}?modo=capa&loop=0`);
          for (const tilt of [-12, 0, 12]) {
            await send(page, { type: "kp:params", params: { tilt } });
            await send(page, { type: "kp:replay" });
            const extremes = [];
            let cover;
            for (const time of [0, DURATION * 0.5, DURATION]) {
              await freeze(page, time);
              const result = await page.evaluate(() => {
                const cells = [...document.querySelectorAll(".ventana-editorial")];
                const rects = cells.map((el) => el.getBoundingClientRect());
                const margins = cells.flatMap((cell) => {
                  const panel = cell.firstElementChild, bounds = cell.getBoundingClientRect(), rect = panel.getBoundingClientRect();
                  const m = new DOMMatrix(getComputedStyle(panel).transform);
                  const cx = rect.x + rect.width / 2, cy = rect.y + rect.height / 2;
                  return [[Math.max(0, bounds.left), 0], [Math.min(innerWidth, bounds.right), 0], [Math.max(0, bounds.left), innerHeight], [Math.min(innerWidth, bounds.right), innerHeight]].flatMap(([x, y]) => {
                    const dx = x - cx, dy = y - cy;
                    return [panel.offsetWidth / 2 - Math.abs(dx), panel.offsetHeight / 2 - Math.abs(dy - m.b * dx)];
                  });
                });
                return {
                  margin: Math.min(...margins),
                  overlap: Math.min(...rects.slice(1).map((r, i) => rects[i].right - r.left)),
                  edges: rects[0].left <= 0 && rects.at(-1).right >= innerWidth,
                  outside: cells.every((cell) => { const r = cell.firstElementChild.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; }),
                  panels: document.querySelectorAll(".panel-editorial").length,
                };
              });
              if (time === DURATION * 0.5) cover = result; else extremes.push(result.outside);
            }
            samples.push({ width: viewport.width, tilt, ...cover, outside: extremes.every(Boolean) });
          }
        }
      } finally { if (original) await page.setViewportSize(original); }
      return { ok: samples.every((r) => r.margin >= 0 && r.overlap >= 0.9 && r.edges && r.panels === 3 && r.outside), detail: JSON.stringify(samples) };
    },
  },
  {
    name: "El desfase cambia de orden sin cambiar el número de paneles",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?modo=capa&loop=0`);
      const samples = [];
      for (const order of ["izquierda a derecha", "derecha a izquierda"]) {
        await send(page, { type: "kp:params", params: { order } });
        await send(page, { type: "kp:replay" });
        await freeze(page, DURATION * 0.2);
        samples.push(await page.evaluate(() => [...document.querySelectorAll(".panel-editorial")].map((node) => new DOMMatrix(getComputedStyle(node).transform).f)));
      }
      return { ok: samples.every((r) => r.length === 3) && samples[0][0] < samples[0][2] - 10 && samples[1][0] > samples[1][2] + 10, detail: `Desplazamientos verticales reales en px: ${JSON.stringify(samples)}` };
    },
  },
  {
    name: "El rótulo es literal, acotado y con contraste real sobre su panel",
    async run(page, { base, send }) {
      await page.goto(`${base}?modo=capa&loop=0`);
      const samples = [];
      const text = '<img src=x> Áéñ & texto muy largo para el rótulo';
      for (const color of ["#000000", "#ffffff", "#b8d35b", "#9d6bff"]) {
        await send(page, { type: "kp:params", params: { color, name: text } });
        samples.push(await page.evaluate(() => {
          const el = document.querySelector(".rotulo-editorial");
          const rgb = (value) => value.match(/[\d.]+/g).slice(0, 3).map(Number);
          const lum = (values) => values.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
          const a = lum(rgb(getComputedStyle(el).color)), b = lum(rgb(getComputedStyle(el.parentElement).backgroundColor));
          return { text: el.textContent, children: el.children.length, ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) };
        }));
      }
      return { ok: samples.every((r) => r.text === text.slice(0, 32) && r.children === 0 && r.ratio >= 4.5), detail: JSON.stringify(samples) };
    },
  },
  {
    name: "Un aviso de cobertura por replay y un solo reloj al repetir",
    async run(page, { base, send, freeze }) {
      await page.addInitScript(() => { window.__avisosEditorial = 0; addEventListener("message", (e) => { if (e.data?.type === "kp:covered") window.__avisosEditorial++; }); });
      await page.goto(`${base}?modo=capa&loop=0`);
      await send(page, { type: "kp:replay" }); await freeze(page, DURATION * 0.5); await freeze(page, DURATION * 0.8);
      const first = await page.evaluate(() => window.__avisosEditorial);
      await send(page, { type: "kp:replay" }); await freeze(page, DURATION * 0.5);
      const result = await page.evaluate(() => ({ events: window.__avisosEditorial, clocks: document.getAnimations().filter((a) => a.effect.target.id === "reloj").length }));
      return { ok: first === 1 && result.events === 2 && result.clocks === 1, detail: `Primer replay ${first}; total ${result.events}; relojes ${result.clocks}` };
    },
  },
  {
    name: "Movimiento reducido sin autoplay ni paneles, reproducción por opacidad",
    async run(page, { base }) {
      try {
        await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto(base); await page.waitForTimeout(200);
        const idle = await page.evaluate(() => document.getAnimations().length === 0);
        await page.getByRole("button", { name: "Reproducir", exact: true }).click();
        const result = await page.evaluate(() => ({ hidden: [...document.querySelectorAll(".ventana-editorial")].every((node) => getComputedStyle(node).display === "none"), keys: document.getAnimations().flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k))).filter((key) => !["offset", "computedOffset", "easing", "composite"].includes(key)) }));
        return { ok: idle && result.hidden && result.keys.length > 0 && result.keys.every((key) => key === "opacity"), detail: `Sin autoplay ${idle}; ventanas ocultas ${result.hidden}; claves ${result.keys.join(", ")}` };
      } finally { await page.emulateMedia({ reducedMotion: "no-preference" }); }
    },
  },
];
