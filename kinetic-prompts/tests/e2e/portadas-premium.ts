import type { Page } from "@playwright/test";

import { getPremiumWebs } from "../../lib/premium";

/** Ayudas de los tests de Premium y sus portadas (tests/e2e/premium.spec.ts y tests/e2e/produccion/). */

/** Portadas de las webs premium, tal como las pinta /premium. */
export const portadas = getPremiumWebs().map((w) => w.cover);

/**
 * Lo que no debe salir en la consola: errores, fallos sin capturar y los avisos de Chrome por precargas sin usar
 * («preloaded using link preload but not used within a few seconds»).
 */
export function vigilarConsola(page: Page) {
  const problemas: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" || /preload/i.test(m.text())) problemas.push(`${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => problemas.push(`pageerror: ${e.message}`));
  return problemas;
}

/** Cuántas portadas ha descargado ya la página, por cualquier vía. */
export function portadasDescargadas(page: Page) {
  return page.evaluate(
    (srcs) =>
      srcs.filter((src) =>
        performance
          .getEntriesByName(new URL(src, location.href).href)
          .some((e) => (e as PerformanceResourceTiming).responseEnd > 0),
      ).length,
    portadas,
  );
}

type ConPortadas = typeof window & { __portadasAlLlegar?: boolean[] };

/**
 * Apunta si cada portada de Premium estaba ya cargada en el momento en que aparece en la página, antes de que su
 * telón empiece a destaparla. Se llama antes de navegar a Premium y se lee después con `portadasAlLlegar`.
 */
export function apuntarPortadasAlLlegar(page: Page) {
  return page.evaluate(() => {
    new MutationObserver((_, observador) => {
      const imgs = document.querySelectorAll<HTMLImageElement>("main.kp-pr .kp-p-tarjeta-imagen img");
      if (imgs.length === 0) return;
      (window as ConPortadas).__portadasAlLlegar = [...imgs].map((i) => i.complete && i.naturalWidth > 0);
      observador.disconnect();
    }).observe(document.body, { childList: true, subtree: true });
  });
}

export function portadasAlLlegar(page: Page) {
  return page.evaluate(() => (window as ConPortadas).__portadasAlLlegar ?? null);
}
