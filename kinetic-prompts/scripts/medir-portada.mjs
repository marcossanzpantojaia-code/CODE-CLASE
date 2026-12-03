#!/usr/bin/env node
/**
 * Mide la portada como CASE-006 recomienda medir una web con 3D, sin fiarse de lo que diga nadie:
 *
 *   - LCP (candidato y momento), CLS y tareas largas (con el tiempo bloqueado, como aproximación al INP);
 *   - el primer fotograma 3D útil (marca `kp-escena-primer-fotograma` del motor), aparte del LCP;
 *   - bytes transferidos por tipo (JS, CSS, letra, imagen, vídeo) en la primera visita;
 *   - fotogramas por segundo en reposo con la escena viva.
 *
 * Uso: node scripts/medir-portada.mjs [url] [--json salida.json]
 *      (por defecto http://localhost:3000/; para cifras con sentido, contra `npm run build && npm start`)
 *
 * Aviso: en un contenedor sin GPU, Chromium dibuja WebGL por software (SwiftShader). Los fotogramas por
 * segundo y las tareas largas salen peores que en un portátil o un móvil reales: sirven para comparar
 * versiones entre sí, no como cifra absoluta.
 */
import { writeFileSync } from "node:fs";

import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const url = args.find((a) => !a.startsWith("--")) ?? "http://localhost:3000/";
const salida = args.includes("--json") ? args[args.indexOf("--json") + 1] : null;

const PERFILES = [
  { nombre: "escritorio", viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  {
    nombre: "movil",
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
];

async function medir(navegador, perfil) {
  const { nombre, ...opciones } = perfil;
  const contexto = await navegador.newContext(opciones);
  const pagina = await contexto.newPage();
  // Observadores antes de que cargue nada.
  await pagina.addInitScript(() => {
    const m = { lcp: [], cls: 0, largas: [] };
    window.__medida = m;
    try {
      new PerformanceObserver((l) => {
        for (const e of l.getEntries())
          m.lcp.push({
            t: Math.round(e.startTime),
            el: e.element ? e.element.tagName + "." + e.element.className : "",
            tam: e.size,
          });
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (!e.hadRecentInput) m.cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries())
          m.largas.push({ t: Math.round(e.startTime), d: Math.round(e.duration) });
      }).observe({ type: "longtask", buffered: true });
    } catch {
      /* navegador sin alguno de los tipos */
    }
  });
  const t0 = Date.now();
  await pagina.goto(url, { waitUntil: "load", timeout: 90_000 });
  const carga = Date.now() - t0;
  const viva = await pagina
    .waitForSelector('[data-escena-estado="viva"]', { timeout: 90_000 })
    .then(() => true)
    .catch(() => false);
  await pagina.waitForTimeout(2500);
  const fps = await pagina.evaluate(
    () =>
      new Promise((r) => {
        let n = 0;
        const fin = performance.now() + 3000;
        const tic = () => {
          n++;
          if (performance.now() < fin) requestAnimationFrame(tic);
          else r(Math.round(n / 3));
        };
        requestAnimationFrame(tic);
      }),
  );
  const datos = await pagina.evaluate(() => {
    const m = window.__medida;
    const nav = performance.getEntriesByType("navigation")[0];
    const marca = (n) => {
      const e = performance.getEntriesByName(n)[0];
      return e ? Math.round(e.startTime) : null;
    };
    const tipos = {};
    for (const r of performance.getEntriesByType("resource")) {
      const ext = (r.name.split("?")[0].match(/\.([a-z0-9]+)$/i)?.[1] ?? "").toLowerCase();
      const tipo =
        r.initiatorType === "script" || ext === "js"
          ? "js"
          : ext === "css"
            ? "css"
            : ["woff2", "woff", "ttf"].includes(ext)
              ? "letra"
              : ["webp", "avif", "png", "jpg", "jpeg", "svg"].includes(ext)
                ? "imagen"
                : ["mp4", "webm"].includes(ext)
                  ? "video"
                  : "otro";
      tipos[tipo] ??= { n: 0, kb: 0 };
      tipos[tipo].n++;
      tipos[tipo].kb += (r.transferSize || r.encodedBodySize || 0) / 1024;
    }
    for (const t of Object.values(tipos)) t.kb = Math.round(t.kb);
    const bloqueo = m.largas.reduce((s, l) => s + Math.max(0, l.d - 50), 0);
    // Lo que bloquea el arranque (hasta el primer fotograma 3D): sin GPU, después cuenta cada fotograma.
    const primero = marca("kp-escena-primer-fotograma") ?? Infinity;
    const bloqueoArranque = m.largas
      .filter((l) => l.t < primero)
      .reduce((s, l) => s + Math.max(0, l.d - 50), 0);
    return {
      ttfb: nav ? Math.round(nav.responseStart) : null,
      domListo: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
      lcp: m.lcp.at(-1) ?? null,
      cls: Math.round(m.cls * 10000) / 10000,
      tareasLargas: m.largas.length,
      tiempoBloqueado: bloqueo,
      bloqueoArranque,
      escenaArranque: marca("kp-escena-arranque"),
      primerFotograma3d: marca("kp-escena-primer-fotograma"),
      transferido: tipos,
      html: nav ? Math.round(nav.transferSize / 1024) : null,
    };
  });
  await contexto.close();
  return { perfil: nombre, carga, viva, fpsReposo: fps, ...datos };
}

const navegador = await chromium.launch();
const resultados = [];
for (const p of PERFILES) resultados.push(await medir(navegador, p));
await navegador.close();
const informe = { fecha: new Date().toISOString(), url, resultados };
console.log(JSON.stringify(informe, null, 2));
if (salida) writeFileSync(salida, JSON.stringify(informe, null, 2) + "\n");
