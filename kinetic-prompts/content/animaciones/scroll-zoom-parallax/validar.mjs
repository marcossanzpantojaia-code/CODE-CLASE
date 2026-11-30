// Comprobaciones propias de Codex, ejecutadas por Claude (27 de 27 en verde).
// El reloj recorre p=0→1 entre 600 y 4000 ms y vuelve entre 4600 y 6000 ms.
const at = (p) => 600 + p * 3400;
const back = (p) => 4600 + (1 - p) * 1400;
const reference = [4, 5, 6, 5, 6, 8, 9];

export const config = {
  freezeAt: at(0.2), // Todavía hay fotos exteriores y rótulos: los parámetros tienen efecto visible.
  poster: { at: 300 }, // Reposo inicial (p=0): el collage entero con sus rótulos, sin fundidos a medias.
  video: { start: 0, seconds: 6 },
};

async function open(page, base, query = "loop=0") {
  await page.goto(`${base}?${query}`, { waitUntil: "load" });
  await page.evaluate(async () => {
    await Promise.all([...document.images].map((img) => img.decode()));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function snapshot(page) {
  return page.evaluate(() => {
    const box = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
    };
    const layers = [...document.querySelectorAll(".capa-zoom")];
    return {
      scales: layers.map((el) => new DOMMatrix(getComputedStyle(el).transform).a),
      photos: layers.map((el) => box(el.querySelector(".foto"))),
      scene: box(document.querySelector(".escena")),
      scroll: scrollY,
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
}

const close = (a, b, tolerance = 0.002) => Number.isFinite(a) && Math.abs(a - b) <= tolerance;
const outside = (r, scene) => r.right <= scene.x || r.x >= scene.right || r.bottom <= scene.y || r.y >= scene.bottom;

export const checks = [
  {
    name: "Las siete capas siguen las escalas lineales de ZOOM-001 y dispersan las fotos desde el centro común",
    async run(page, { base, freeze, send }) {
      await open(page, base);
      await send(page, { type: "kp:replay" });
      await freeze(page, at(0));
      const start = await snapshot(page);
      let scaleError = 0, positionError = 0;
      for (const p of [0.25, 0.5, 1]) {
        await freeze(page, at(p));
        const current = await snapshot(page);
        if (current.scales.length !== 7 || start.photos.length !== 7)
          return { ok: false, detail: `Se encontraron ${current.scales.length} capas, se requieren 7` };
        current.scales.forEach((scale, i) => {
          const expected = 1 + (reference[i] - 1) * p;
          scaleError = Math.max(scaleError, Math.abs(scale - expected));
          const originX = start.scene.x + start.scene.width / 2;
          const originY = start.scene.y + start.scene.height / 2;
          const initial = start.photos[i];
          const photo = current.photos[i];
          const expectedX = originX + (initial.x + initial.width / 2 - originX) * expected;
          const expectedY = originY + (initial.y + initial.height / 2 - originY) * expected;
          positionError = Math.max(positionError,
            Math.abs(photo.x + photo.width / 2 - expectedX),
            Math.abs(photo.y + photo.height / 2 - expectedY));
        });
      }
      return { ok: scaleError < 0.002 && positionError < 2,
        detail: `Error máximo de escala ${scaleError.toFixed(5)}; centros ${positionError.toFixed(3)} px` };
    },
  },
  {
    name: "La central cubre la escena y las seis fotos exteriores salen, con tres anchos y tamaños configurables",
    async run(page, { base, freeze, send }) {
      const original = page.viewportSize();
      let worst = 0, probes = 0;
      const failures = [];
      try {
        for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }]) {
          await page.setViewportSize(viewport);
          await open(page, base);
          for (const centerSize of [22, 25, 32]) {
            for (const depth of [0.6, 1, 1.4]) {
              await send(page, { type: "kp:params", params: { centerSize, depth } });
              await send(page, { type: "kp:replay" });
              await freeze(page, at(1));
              const r = await snapshot(page);
              const photo = r.photos[0], scene = r.scene;
              const error = Math.max(Math.abs(photo.x - scene.x), Math.abs(photo.y - scene.y),
                Math.abs(photo.right - scene.right), Math.abs(photo.bottom - scene.bottom));
              worst = Math.max(worst, error);
              probes++;
              if (r.scales.length !== 7 || error > 2 || r.overflow > 0 || !r.photos.slice(1).every((p) => outside(p, scene)))
                failures.push(`${viewport.width}px, central ${centerSize}%, intensidad ${depth}×`);
            }
          }
        }
      } finally {
        if (original) await page.setViewportSize(original);
      }
      return { ok: failures.length === 0, detail: `${probes} combinaciones; borde central: error máximo ${worst.toFixed(3)} px${failures.length ? `; fallos: ${failures.join(" / ")}` : ""}` };
    },
  },
  {
    name: "El sticky permanece arriba con scroll real y las escalas siguen el desplazamiento en ambos sentidos",
    async run(page, { base }) {
      await open(page, base);
      await page.mouse.wheel(0, 1);
      let worstTop = 0, worstScale = 0;
      for (const p of [0.2, 0.7, 0.4]) {
        await page.evaluate((p) => {
          const container = document.getElementById("recorrido");
          const scene = document.querySelector(".escena");
          scrollTo(0, container.getBoundingClientRect().top + scrollY + p * (container.offsetHeight - scene.offsetHeight));
        }, p);
        await page.waitForTimeout(100);
        const r = await snapshot(page);
        worstTop = Math.max(worstTop, Math.abs(r.scene.y));
        worstScale = Math.max(worstScale, ...r.scales.map((s, i) => Math.abs(s - (1 + (reference[i] - 1) * p))));
      }
      const geometry = await page.evaluate(() => ({
        position: getComputedStyle(document.querySelector(".escena")).position,
        ratio: document.getElementById("recorrido").offsetHeight / document.querySelector(".escena").offsetHeight,
        clocks: document.getAnimations().filter((a) => a.effect.target.id === "reloj").length,
      }));
      return { ok: geometry.position === "sticky" && close(geometry.ratio, 3) && geometry.clocks === 0 && worstTop < 1 && worstScale < 0.01,
        detail: `sticky ${geometry.position}; altura ${geometry.ratio.toFixed(3)} pantallas; top ${worstTop.toFixed(2)} px; error escala ${worstScale.toFixed(4)}; relojes ${geometry.clocks}` };
    },
  },
  {
    name: "Ida y vuelta reconstruyen la misma geometría y el bucle cierra sin salto visible",
    async run(page, { base, freeze, send }) {
      await open(page, base);
      await send(page, { type: "kp:replay" });
      let worst = 0;
      for (const p of [0, 0.3, 0.6, 0.9]) {
        await freeze(page, at(p));
        const a = await snapshot(page);
        await freeze(page, back(p));
        const b = await snapshot(page);
        a.photos.forEach((r, i) => {
          for (const key of ["x", "y", "width", "height"])
            worst = Math.max(worst, Math.abs(r[key] - b.photos[i][key]));
        });
      }
      await freeze(page, at(0));
      const first = await page.screenshot();
      await freeze(page, 6000);
      const last = await page.screenshot();
      return { ok: worst < 0.1 && Buffer.compare(first, last) === 0,
        detail: `Desviación máxima ${worst.toFixed(4)} px; capturas de inicio y cierre ${Buffer.compare(first, last) === 0 ? "idénticas" : "diferentes"}` };
    },
  },
  {
    name: "loop=0 espera; los mensajes malformados se ignoran y los números fuera de rango se limitan",
    async run(page, { base, send, freeze }) {
      await open(page, base);
      const initial = await snapshot(page);
      await page.waitForTimeout(250);
      const idle = await snapshot(page);
      const noClock = await page.evaluate(() => document.getAnimations().length === 0);
      await send(page, { type: "kp:params", params: { centerSize: "32", depth: NaN, accent: "red", name: 123 } });
      await send(page, { type: "kp:params", params: [] });
      await send(page, { type: "kp:params", params: null });
      await send(page, { type: "kp:replay" });
      await freeze(page, at(1));
      const invalid = await snapshot(page);
      await send(page, { type: "kp:params", params: { centerSize: 1000, depth: -100 } });
      const limited = await snapshot(page);
      const textSafe = await page.evaluate(() => document.getElementById("nombre").textContent === "brota café");
      return { ok: noClock && close(initial.scroll, idle.scroll) && initial.scales.every((s) => close(s, 1)) &&
          invalid.scales.every((s, i) => close(s, reference[i])) && close(limited.scales[0], 100 / 32) &&
          limited.scales.slice(1).every((s, i) => close(s, 1 + (reference[i + 1] - 1) * 0.6)) && textSafe,
        detail: `Reloj ausente en reposo: ${noClock}; escalas tras limitar: ${limited.scales.map((s) => s.toFixed(3)).join(", ")}` };
    },
  },
  {
    name: "Movimiento reducido: sin recorrido largo ni zoom; solo el clic produce un fundido de opacidad",
    async run(page, { base, send }) {
      try {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await open(page, base);
        const initial = await snapshot(page);
        await send(page, { type: "kp:replay" });
        await page.waitForTimeout(200);
        const still = await snapshot(page);
        const idleAnimations = await page.evaluate(() => document.getAnimations().length);
        const ratio = await page.evaluate(() => document.getElementById("recorrido").offsetHeight / innerHeight);
        const button = page.getByRole("button", { name: "Reproducir", exact: true });
        const visible = await button.isVisible();
        // Guarda los keyframes al terminar el clic real para no perder el fundido de 160 ms.
        await button.evaluate((el) => {
          el.addEventListener("click", () => queueMicrotask(() => {
            el.dataset.propiedades = JSON.stringify(document.getAnimations()
              .flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k)))
              .filter((key) => !["offset", "computedOffset", "easing", "composite"].includes(key)));
          }), { once: true });
        });
        await button.click();
        const properties = JSON.parse(await button.getAttribute("data-propiedades"));
        await page.waitForTimeout(200);
        const after = await snapshot(page);
        const opacity = await page.evaluate(() => Number(getComputedStyle(document.querySelector(".alternativa")).opacity));
        return { ok: visible && idleAnimations === 0 && close(ratio, 1) && initial.scales.every((s) => close(s, 1)) &&
            still.scales.every((s) => close(s, 1)) && after.scales.every((s) => close(s, 1)) &&
            initial.scroll === after.scroll && properties.length > 0 && properties.every((p) => p === "opacity") && opacity === 1 &&
            await button.evaluate((el) => document.activeElement === el),
          detail: `Altura ${ratio.toFixed(3)} pantallas; animaciones en reposo ${idleAnimations}; fundido: ${properties.join(", ")}; opacidad final ${opacity}` };
      } finally {
        await page.emulateMedia({ reducedMotion: "no-preference" });
      }
    },
  },
  {
    name: "Modo capa: fondo transparente, rótulos ocultos y siete fotos presentes",
    async run(page, { base }) {
      await open(page, base, "modo=capa&loop=0");
      const r = await page.evaluate(() => ({
        backgrounds: [document.documentElement, document.body].map((el) => getComputedStyle(el).backgroundColor),
        labels: [...document.querySelectorAll(".cabecera, .pie")].map((el) => getComputedStyle(el).display),
        photos: document.querySelectorAll(".capa-zoom .foto").length,
        loaded: [...document.images].every((img) => img.complete && img.naturalWidth > 0),
      }));
      return { ok: r.backgrounds.every((c) => c === "rgba(0, 0, 0, 0)") && r.labels.every((d) => d === "none") && r.photos === 7 && r.loaded,
        detail: `Fondos ${r.backgrounds.join(" / ")}; fotos ${r.photos}; imágenes cargadas ${r.loaded}` };
    },
  },
];
