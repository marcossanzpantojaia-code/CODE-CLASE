import type { CSSProperties } from "react";

/** Variantes de entrada de styles/movimiento.css. */
export type Movimiento = "sube" | "lineas" | "filo" | "telon" | "cifra" | "desliza";

/**
 * Atributos para que un elemento se anime al aparecer (styles/movimiento.css): `i` es su orden dentro de su
 * grupo (cada paso retrasa --mov-escalon) y `estilo` añade variables propias. Sirve en componentes de servidor
 * y de cliente: `<h1 {...mov("lineas", 1)}>`.
 */
export function mov(tipo: Movimiento, i = 0, estilo?: CSSProperties) {
  return {
    "data-mov": tipo,
    style: { "--i": i, ...estilo } as CSSProperties,
    // El revelador puede marcarlo (data-mov-espera) antes de que React termine de hidratarlo.
    suppressHydrationWarning: true,
  } as const;
}
