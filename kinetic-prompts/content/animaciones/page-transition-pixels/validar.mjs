// Comprobaciones propuestas para el mosaico. No ejecutadas por Codex.
const DURATION = 1200;
export const config = { freezeAt: 800 + DURATION * 0.25, poster: { at: 800 + DURATION * 0.25 }, video: { start: 0, seconds: 6 } };

export const checks = [
  {
    name: "La meseta cubre todos los píxeles del viewport con el color elegido, sin costuras",
    async run(page, { base, send, freeze }) {
      const sharp = (await import("sharp")).default;
      const original = page.viewportSize();
      const failures = [];
      try {
        for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
          await page.setViewportSize(viewport);
          await page.goto(`${base}?modo=capa&loop=0`);
          await send(page, { type: "kp:params", params: { color: "#315a82" } });
          await send(page, { type: "kp:replay" });
          await freeze(page, DURATION * 0.5);
          const { data, info } = await sharp(await page.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
          let leaks = 0;
          for (let i = 0; i < data.length; i += info.channels)
            if (Math.abs(data[i] - 49) + Math.abs(data[i + 1] - 90) + Math.abs(data[i + 2] - 130) > 6) leaks++;
          if (leaks) failures.push(`${viewport.width}: ${leaks} píxeles sin cubrir`);
        }
      } finally { if (original) await page.setViewportSize(original); }
      return { ok: failures.length === 0, detail: failures.join("; ") || "Cobertura completa a 1366 y 390 px" };
    },
  },
  {
    name: "El escalonado es visible y el mismo replay reconstruye exactamente el mismo mosaico",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?modo=capa&loop=0`);
      await send(page, { type: "kp:replay" });
      await freeze(page, DURATION * 0.25);
      const opacity = await page.evaluate(() => [...document.querySelectorAll(".pixel")].map((cell) => Number(getComputedStyle(cell).opacity)));
      const first = await page.screenshot();
      await send(page, { type: "kp:replay" });
      await freeze(page, DURATION * 0.25);
      const second = await page.screenshot();
      const spread = Math.max(...opacity) - Math.min(...opacity);
      return { ok: opacity.length > 1 && spread > 0.2 && Buffer.compare(first, second) === 0,
        detail: `${opacity.length} bloques; amplitud de opacidades ${spread.toFixed(3)}; capturas ${Buffer.compare(first, second) === 0 ? "iguales" : "distintas"}` };
    },
  },
  {
    name: "En móvil y escritorio, la rejilla se reconstruye y nunca supera 480 bloques",
    async run(page, { base, send }) {
      const original = page.viewportSize();
      const counts = [];
      try {
        await page.goto(`${base}?loop=0`);
        for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
          await page.setViewportSize(viewport);
          await send(page, { type: "kp:params", params: { columns: 16 } });
          counts.push(await page.evaluate(() => ({
            count: document.querySelectorAll(".pixel").length,
            overflow: document.documentElement.scrollWidth - innerWidth,
            columns: getComputedStyle(document.getElementById("cobertura")).gridTemplateColumns.split(" ").length,
          })));
        }
      } finally { if (original) await page.setViewportSize(original); }
      return { ok: counts.every((r) => r.count > 0 && r.count <= 480 && r.columns === 16 && r.overflow <= 0) && counts[0].count !== counts[1].count,
        detail: counts.map((r) => `${r.columns} columnas, ${r.count} celdas, desborde ${r.overflow}px`).join("; ") };
    },
  },
  {
    name: "El aviso de cobertura se emite una sola vez por replay y con todas las celdas opacas",
    async run(page, { base, send, freeze }) {
      await page.addInitScript(() => {
        window.__coberturasPixeles = [];
        addEventListener("message", (event) => {
          if (event.data?.type === "kp:covered") window.__coberturasPixeles.push(Math.min(...[...document.querySelectorAll(".pixel")].map((el) => Number(getComputedStyle(el).opacity))));
        });
      });
      await page.goto(`${base}?modo=capa&loop=0`);
      await send(page, { type: "kp:replay" });
      await freeze(page, DURATION * 0.5);
      await freeze(page, DURATION * 0.8);
      const firstCount = await page.evaluate(() => window.__coberturasPixeles.length);
      await send(page, { type: "kp:replay" });
      await freeze(page, DURATION * 0.5);
      const events = await page.evaluate(() => window.__coberturasPixeles);
      return { ok: firstCount === 1 && events.length === 2 && events.every((opacity) => opacity === 1), detail: `Avisos tras primer replay: ${firstCount}; opacidades mínimas ${events.join(", ")}` };
    },
  },
  {
    name: "loop=0 espera y el ciclo completo regresa al mismo estado inicial",
    async run(page, { base, send, freeze }) {
      await page.goto(`${base}?loop=0`);
      await page.waitForTimeout(200);
      const idle = await page.evaluate(() => document.getAnimations().length === 0);
      const viewport = page.viewportSize();
      const shot = () => page.screenshot({ clip: { x: 0, y: 0, width: viewport.width, height: viewport.height - 64 } });
      const first = await shot();
      await send(page, { type: "kp:replay" });
      await freeze(page, 6000);
      const last = await shot();
      return { ok: idle && Buffer.compare(first, last) === 0, detail: `Espera sin reloj: ${idle}; contenido sin controles: cierre ${Buffer.compare(first, last) === 0 ? "idéntico" : "distinto"}` };
    },
  },
];
