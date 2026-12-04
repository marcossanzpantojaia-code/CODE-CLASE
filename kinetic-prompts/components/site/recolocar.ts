"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";

const ID = "kp-recolocar";

/**
 * Recolocación al filtrar (técnica FLIP, sin librerías): lo que sigue en pantalla se desliza desde donde se
 * veía hasta su sitio nuevo en vez de saltar. Se llama a `medir()` justo antes de cambiar el filtro; cuando
 * React pinta el cambio (`cambio` distinto), cada elemento con data-recolocar="clave" que ya estaba se anima
 * con transform, --ease y --dur-signature. Lo que entra lo anima su data-mov y lo que sale desaparece. El
 * recorrido vertical se limita a una pantalla y, con movimiento reducido, nada se desliza.
 */
export function useRecolocar(raiz: RefObject<HTMLElement | null>, cambio: string) {
  const antes = useRef<Map<string, DOMRect> | null>(null);

  // Solo se llama desde manejadores de eventos: no hace falta que conserve la identidad entre renders.
  const medir = () => {
    const el = raiz.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mapa = new Map<string, DOMRect>();
    for (const n of el.querySelectorAll<HTMLElement>("[data-recolocar]"))
      mapa.set(n.dataset.recolocar ?? "", n.getBoundingClientRect());
    antes.current = mapa;
  };

  useLayoutEffect(() => {
    const previas = antes.current;
    antes.current = null;
    const el = raiz.current;
    if (!previas || !el) return;
    const piezas = [...el.querySelectorAll<HTMLElement>("[data-recolocar]")];
    // Un deslizamiento a medias se corta: el nuevo sale de donde se veía la pieza.
    for (const n of piezas) for (const a of n.getAnimations()) if (a.id === ID) a.cancel();
    const raizEstilo = getComputedStyle(document.documentElement);
    const duracion = parseFloat(raizEstilo.getPropertyValue("--dur-signature")) || 600;
    const curva = raizEstilo.getPropertyValue("--ease").trim() || "ease-out";
    const alto = window.innerHeight;
    const movimientos = piezas.flatMap((n) => {
      const previa = previas.get(n.dataset.recolocar ?? "");
      if (!previa) return [];
      const ahora = n.getBoundingClientRect();
      const dx = previa.left - ahora.left;
      const dy = Math.max(-alto, Math.min(alto, previa.top - ahora.top));
      return Math.abs(dx) < 1 && Math.abs(dy) < 1 ? [] : [{ n, dx, dy }];
    });
    for (const { n, dx, dy } of movimientos)
      n.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
        id: ID,
        duration: duracion,
        easing: curva,
      });
  }, [cambio, raiz]);

  return medir;
}
