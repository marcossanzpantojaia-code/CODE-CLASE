import type { CSSProperties, ReactNode } from "react";

/**
 * Titular que se revela línea a línea: cada línea sube desde detrás de su máscara, una detrás de otra. Va
 * dentro de un elemento con `mov("lineas", i)`; las líneas se escriben aquí, no con `<br />`.
 */
export function Lineas({ lineas }: { lineas: ReactNode[] }) {
  return (
    <>
      {lineas.map((linea, i) => (
        <span key={i} className="kp-mov-linea">
          <span style={{ "--linea": i } as CSSProperties}>{linea}</span>
          {i < lineas.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}
