"use client";

import { type CSSProperties, type RefObject, useEffect, useRef, useState } from "react";

/**
 * Precarga (CASE-005 §4, con nuestra marca): pantalla de escena con tres cifras que ruedan de 000 a 100
 * y una barra de carga que, al llenarse, se parte en los trazos de la K y gira hasta formar la marca.
 * El avance real lo da la escena (`progreso` de 0 a 1); nunca dura menos de MINIMO ni bloquea el contenido
 * para lectores de pantalla (es decorativa y desaparece sola). Sin escena (movimiento reducido o sin
 * WebGL2) no se muestra.
 *
 * Las cifras y la barra se escriben en el DOM en cada fotograma, sin estado de React: un render por fotograma
 * competiría con la página nueva si se navega mientras carga.
 */
const MINIMO = 1100;

/** Trazos de la K en la caja de 40 × 40 de la marca: centro, largo, grosor y giro. */
const TRAZOS = [
  { x: 9, y: 20, l: 26, g: 5, a: 90 },
  { x: 23, y: 13.5, l: 19.1, g: 5, a: -42.9 },
  { x: 23, y: 26.5, l: 19.1, g: 5, a: 42.9 },
  { x: 34, y: 22, l: 8.5, g: 3, a: 45 },
];

export function Precarga({ progreso, onFin }: { progreso: RefObject<number>; onFin: () => void }) {
  const [fase, setFase] = useState<"carga" | "marca" | "salida">("carga");
  const cifras = useRef<(HTMLSpanElement | null)[]>([]);
  const barra = useRef<HTMLSpanElement>(null);
  const fin = useRef(onFin);

  useEffect(() => {
    fin.current = onFin;
  }, [onFin]);

  // El número sigue al progreso real, pero sin correr más que el reloj mínimo.
  useEffect(() => {
    const inicio = performance.now();
    let actual = 0;
    let raf = 0;
    const tic = () => {
      const tiempo = Math.min(1, (performance.now() - inicio) / MINIMO);
      const objetivo = Math.min(progreso.current, tiempo);
      const n = actual + (objetivo - actual) * 0.18;
      actual = objetivo - n < 0.004 ? objetivo : n;
      const texto = String(Math.round(actual * 100)).padStart(3, "0");
      cifras.current.forEach((el, i) => el?.style.setProperty("--d", texto[i] ?? "0"));
      barra.current?.style.setProperty("--p", String(actual));
      // Al llegar a 100 la barra se dobla en la K; después la pantalla sube y se va.
      if (actual >= 1) setFase("marca");
      else raf = requestAnimationFrame(tic);
    };
    raf = requestAnimationFrame(tic);
    return () => cancelAnimationFrame(raf);
  }, [progreso]);

  useEffect(() => {
    if (fase === "carga") return;
    const t =
      fase === "marca" ? setTimeout(() => setFase("salida"), 750) : setTimeout(() => fin.current(), 760);
    return () => clearTimeout(t);
  }, [fase]);

  return (
    <div className="kp-pc" data-fase={fase} aria-hidden="true">
      <div className="kp-pc-cifras">
        {[0, 1, 2].map((i) => (
          <span key={i} className="kp-pc-cifra">
            <span
              ref={(el) => {
                cifras.current[i] = el;
              }}
              style={{ "--d": 0 } as CSSProperties}
            >
              {"0123456789".split("").map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        ))}
      </div>
      <div className="kp-pc-marca">
        <span ref={barra} className="kp-pc-barra" style={{ "--p": 0 } as CSSProperties} />
        {TRAZOS.map((t, i) => (
          <span
            key={i}
            className="kp-pc-trazo"
            style={
              {
                "--x": t.x / 40,
                "--y": t.y / 40,
                "--l": t.l / 40,
                "--g": t.g / 40,
                "--a": `${t.a}deg`,
                "--i": i,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
