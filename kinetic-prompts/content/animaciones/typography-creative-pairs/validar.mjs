// Medidas propuestas para Claude. No ejecutar sin retomar la fase de validación.
export const config = { freezeAt: 4000, poster: { at: 1200 }, video: { start: 0, seconds: 5 } };

const PAIRS = [
  ["Space Grotesk + Manrope", "Space Grotesk", 700],
  ["Manrope + Manrope", "Manrope", 700],
  ["Cormorant Garamond + Manrope", "Cormorant Garamond", 600],
  ["IBM Plex Mono + Manrope", "IBM Plex Mono", 500],
];

export const checks = [
  {
    name: "Las cuatro parejas cargan sus fuentes y aplican familia y peso al titular y cuerpo",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`);
      const results = [];
      for (const [pair, family, weight] of PAIRS) {
        await send(page, { type: "kp:params", params: { pair } });
        results.push(await page.evaluate(async ({ family, weight }) => {
          const loaded = await document.fonts.load(`${weight} 40px "${family}"`, "Ññ Áé Íó Úü ¿? ¡!");
          const bodyLoaded = await document.fonts.load('400 16px "Manrope"');
          const title = getComputedStyle(document.querySelector("h1"));
          const body = getComputedStyle(document.querySelector("#cuerpo"));
          return { family, ok: loaded.length > 0 && bodyLoaded.length > 0 && title.fontFamily.replaceAll('"', '').startsWith(family) && Number(title.fontWeight) === weight && body.fontFamily.includes("Manrope") };
        }, { family, weight }));
      }
      return { ok: results.every((result) => result.ok), detail: JSON.stringify(results) };
    },
  },
  {
    name: "A 390 y 1280 px no desborda un titular largo de 80 caracteres",
    async run(page, { base, send }) {
      const results = [];
      for (const width of [390, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`${base}?loop=0`);
        for (const [pair] of PAIRS) {
          await send(page, { type: "kp:params", params: { pair, name: "ÑÁ".repeat(40), scale: 4.5 } });
          await page.evaluate(() => document.fonts.ready);
          results.push(await page.evaluate(() => ({ viewport: innerWidth, content: document.documentElement.scrollWidth, title: document.querySelector("h1").getBoundingClientRect().width })));
        }
      }
      await page.setViewportSize({ width: 1280, height: 800 });
      return { ok: results.every((result) => result.content <= result.viewport && result.title <= result.viewport), detail: JSON.stringify(results) };
    },
  },
  {
    name: "Loop=0 espera replay y el ciclo termina con los mismos valores de transform y opacity",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      const idle = await page.evaluate(() => document.getAnimations().length);
      await send(page, { type: "kp:replay" });
      const states = [];
      for (const at of [0, 5000]) {
        await freeze(page, at);
        states.push(await page.evaluate(() => { const css = getComputedStyle(document.querySelector("#muestra")); return { opacity: css.opacity, transform: css.transform }; }));
      }
      return { ok: idle === 0 && JSON.stringify(states[0]) === JSON.stringify(states[1]), detail: `${idle} animaciones en reposo; ${JSON.stringify(states)}` };
    },
  },
  {
    name: "La preferencia reducida permanece quieta y el botón usa un fundido sin traslación",
    async run(page, { base, freeze }) {
      await page.emulateMedia({ reducedMotion: "reduce" });
      try {
        await page.goto(`${base}?loop=0`);
        const idle = await page.evaluate(() => document.getAnimations().length);
        await page.getByRole("button", { name: "Reproducir", exact: true }).click();
        await freeze(page, 160);
        const middle = await page.evaluate(() => { const css = getComputedStyle(document.querySelector("#muestra")); return { opacity: Number(css.opacity), transform: css.transform }; });
        return { ok: idle === 0 && middle.transform === "none" && middle.opacity < 0.1, detail: `${idle} animaciones iniciales; ${JSON.stringify(middle)}` };
      } finally { await page.emulateMedia({ reducedMotion: "no-preference" }); }
    },
  },
];
