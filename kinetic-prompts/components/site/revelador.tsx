"use client";

import { useEffect } from "react";

const MOV = "[data-mov]";

/** Los elementos con data-mov de un nodo (incluido él mismo). */
function conMovimiento(nodo: Element): HTMLElement[] {
  const lista = [...nodo.querySelectorAll<HTMLElement>(MOV)];
  if (nodo instanceof HTMLElement && nodo.matches(MOV)) lista.unshift(nodo);
  return lista;
}

/**
 * Revelado al bajar (styles/movimiento.css): lo que nace por debajo de la pantalla espera oculto
 * (data-mov-espera) y se anima al llegar, en el orden en que llega. Lo que nace a la vista no se toca: ya se
 * anima solo con CSS desde la primera pintura. Vive en el layout y sigue con un MutationObserver los cambios de
 * ruta, los filtros y los pasos del constructor. Sin JavaScript no hay espera: todo se ve.
 */
export function Revelador() {
  useEffect(() => {
    const llega = new IntersectionObserver(
      (entradas) => {
        const vistos = entradas
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top ||
              a.boundingClientRect.left - b.boundingClientRect.left,
          );
        vistos.forEach((entrada, orden) => {
          const el = entrada.target as HTMLElement;
          llega.unobserve(el);
          el.style.setProperty("--mov-lote", String(orden));
          delete el.dataset.movEspera;
        });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    const preparar = (nodos: Element[]) => {
      const alto = window.innerHeight;
      const lista = nodos.flatMap(conMovimiento);
      // Lo que ya esperaba y React ha movido de sitio se sigue observando (observar dos veces no hace nada).
      for (const el of lista) if ("movEspera" in el.dataset) llega.observe(el);
      // Primero se mide todo y después se marca, para no forzar un cálculo de diseño por elemento.
      const debajo = lista.filter(
        (el) => !("movEspera" in el.dataset) && el.getBoundingClientRect().top > alto,
      );
      for (const el of debajo) {
        el.dataset.movEspera = "";
        llega.observe(el);
      }
    };

    preparar([document.body]);
    const cambios = new MutationObserver((registros) => {
      const nuevos: Element[] = [];
      for (const r of registros) {
        r.addedNodes.forEach((n) => n instanceof Element && n.isConnected && nuevos.push(n));
        // Solo se deja de observar lo que ha salido del documento, no lo que se ha movido.
        r.removedNodes.forEach((n) => {
          if (n instanceof Element && !n.isConnected) for (const el of conMovimiento(n)) llega.unobserve(el);
        });
      }
      if (nuevos.length) preparar(nuevos);
    });
    cambios.observe(document.body, { childList: true, subtree: true });
    return () => {
      cambios.disconnect();
      llega.disconnect();
    };
  }, []);

  return null;
}
