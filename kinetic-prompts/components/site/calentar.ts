"use client";

import { useEffect } from "react";

/** Imágenes ya pedidas en esta visita: no se piden dos veces y la referencia las mantiene vivas hasta usarlas. */
const calentadas = new Map<string, HTMLImageElement>();

/**
 * Calienta las imágenes que pintará otra ruta cuando un enlace a ella se acerca a la pantalla, a 200 px: el mismo
 * margen con el que Next precarga la ruta. Las pide con `new Image()`, que las deja en la memoria de la página sin
 * `<link rel="preload">`. Si al final no se navega, Chrome no avisa de una precarga sin usar; si se navega, la
 * página nueva las encuentra listas y el paso entre apartados no espera por ellas.
 *
 * Sigue los enlaces que ya están en la página y los que llegan dentro de un portal, como el menú de la cabecera,
 * que se monta como hijo directo de <body>. Al calentar, deja de observar.
 */
export function useCalentarRuta(href: string, imagenes: readonly string[]) {
  useEffect(() => {
    if (imagenes.length === 0 || typeof IntersectionObserver === "undefined") return;
    const selector = `a[href="${href}"]`;
    const cerca = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        for (const src of imagenes) {
          if (calentadas.has(src)) continue;
          const img = new Image();
          img.src = src;
          calentadas.set(src, img);
        }
        apagar();
      },
      { rootMargin: "200px" },
    );
    const observar = (nodo: Element | Document) => {
      if (nodo instanceof Element && nodo.matches(selector)) cerca.observe(nodo);
      nodo.querySelectorAll(selector).forEach((a) => cerca.observe(a));
    };
    const portales = new MutationObserver((registros) => {
      for (const r of registros) r.addedNodes.forEach((n) => n instanceof Element && observar(n));
    });
    function apagar() {
      cerca.disconnect();
      portales.disconnect();
    }
    observar(document);
    portales.observe(document.body, { childList: true });
    return apagar;
  }, [href, imagenes]);
}
