// Comprobaciones propias de «Pareja de tipografías» para scripts/validar-animacion.mjs.
// Bucle de 5 s: el espécimen a la vista, se apaga (3,0–3,4 s), vuelve a entrar (3,4–4,7 s) y se queda.
const PAIRS = {
  "Libre Franklin + Libre Baskerville": [["700", "Libre Franklin"], ["400", "Libre Baskerville"]],
  "Alegreya + Alegreya Sans": [["700", "Alegreya"], ["400", "Alegreya Sans"]],
  "DM Serif Display + DM Sans": [["400", "DM Serif Display"], ["400", "DM Sans"]],
};

export const config = {
  freezeAt: 3900, // a mitad de la entrada: se ve el titular subiendo y los párrafos apareciendo
  poster: { at: 2000 }, // espécimen entero, quieto
  video: { start: 0, seconds: 5 },
};

export const checks = [
  {
    name: "Cada pareja carga sus dos fuentes, y estas tienen la ñ, los acentos y ¿ ¡",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      const parts = [];
      let ok = true;
      for (const [pair, faces] of Object.entries(PAIRS)) {
        await send(page, { type: "kp:params", params: { pair } });
        const result = await page.evaluate(async (faces) => {
          const sample = "Ññ Áé Íó Úü ¿? ¡!";
          const out = [];
          for (const [weight, family] of faces) {
            const loaded = await document.fonts.load(`${weight} 40px "${family}"`, sample);
            // La fuente cargada tiene que cubrir los caracteres: si no, el navegador usaría la de reserva.
            const covers = loaded.length > 0 && document.fonts.check(`${weight} 40px "${family}"`, sample);
            out.push(`${family} ${covers ? "✓" : "✗"}`);
          }
          return out;
        }, faces);
        if (result.some((r) => r.endsWith("✗"))) ok = false;
        parts.push(result.join(", "));
      }
      return { ok, detail: parts.join(" · ") };
    },
  },
  {
    name: "Solo se descargan los archivos de la pareja elegida (3 a 1280 px, 2 en móvil sin cursiva)",
    async run(page, { base }) {
      const counts = [];
      let ok = true;
      for (const [w, h, expected] of [[1280, 800, 3], [390, 844, 2]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto(`${base}?loop=0`, { waitUntil: "load" });
        await page.evaluate(() => document.fonts.ready);
        const files = await page.evaluate(() =>
          performance.getEntriesByType("resource").map((r) => r.name).filter((n) => n.endsWith(".woff2")).map((n) => n.split("/").pop()),
        );
        const unique = [...new Set(files)];
        const right = unique.every((f) => f.startsWith("libre-franklin-") || f.startsWith("libre-baskerville-"));
        if (!right || unique.length !== expected) ok = false;
        counts.push(`${w} px: ${unique.join(", ") || "ninguno"}`);
      }
      await page.setViewportSize({ width: 1280, height: 800 });
      return { ok, detail: counts.join(" · ") };
    },
  },
  {
    name: "Con «Fuentes del sistema» no se descarga ninguna fuente",
    async run(page, { base, send }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      const before = await page.evaluate(() => performance.getEntriesByType("resource").filter((r) => r.name.endsWith(".woff2")).length);
      await page.evaluate(() => performance.clearResourceTimings());
      await send(page, { type: "kp:params", params: { pair: "Fuentes del sistema" } });
      await page.waitForTimeout(300);
      const after = await page.evaluate(() => performance.getEntriesByType("resource").filter((r) => r.name.endsWith(".woff2")).length);
      const families = await page.evaluate(() => getComputedStyle(document.querySelector("h1")).fontFamily);
      return { ok: after === 0 && families.startsWith("system-ui"), detail: `${after} descargas nuevas (antes, ${before} de la pareja por defecto) · titular en ${families.split(",")[0]}` };
    },
  },
  {
    name: "El bucle cierra sin salto: el primer fotograma y el del final son iguales",
    async run(page, { base, freeze, send }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await send(page, { type: "kp:replay" });
      await freeze(page, 0);
      const a = await page.screenshot();
      await freeze(page, 5000);
      const b = await page.screenshot();
      return { ok: Buffer.compare(a, b) === 0, detail: "fotograma 0 frente a fotograma 5 000 ms" };
    },
  },
  {
    name: "El titular respeta el zoom: con el texto del navegador al 200 %, crece",
    async run(page, { base }) {
      await page.goto(`${base}?loop=0`, { waitUntil: "load" });
      const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector("h1")).fontSize));
      const normal = await size();
      await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
      const zoomed = await size();
      await page.evaluate(() => (document.documentElement.style.fontSize = ""));
      return { ok: zoomed > normal * 1.3, detail: `${normal.toFixed(1)} px → ${zoomed.toFixed(1)} px` };
    },
  },
];
