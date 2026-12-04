import type { CSSProperties } from "react";

import { mov } from "./movimiento";

/**
 * Número que sube desde 0 una sola vez al aparecer (styles/movimiento.css, solo CSS: no espera a JavaScript).
 * Lo visible es decorativo; el lector de pantalla lee el número final.
 */
export function Cifra({ valor, i = 0 }: { valor: number; i?: number }) {
  return (
    <>
      <span
        className="kp-mov-cifra"
        aria-hidden="true"
        {...mov("cifra", i, { "--cifra": valor, "--digitos": String(valor).length } as CSSProperties)}
      />
      <span className="sr-only">{valor}</span>
    </>
  );
}
