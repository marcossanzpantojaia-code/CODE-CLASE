"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

/**
 * Precarga (CASE-005 §4, con nuestra marca): pantalla de escena con tres cifras que ruedan de 000 a 100
 * y una barra de carga que, al llenarse, se parte en los trazos de la K y gira hasta formar la marca.
 * El avance real lo da la escena (`progreso` de 0 a 1); nunca dura menos de MINIMO ni bloquea el contenido
 * para lectores de pantalla (es decorativa y desaparece sola). Sin escena (movimiento reducido o sin
 * WebGL2) no se muestra.
 */
const MINIMO = 1100;

/** Trazos de la K en la caja de 40 × 40 de la marca: centro, largo, grosor y giro. */
const TRAZOS = [
  { x: 9, y: 20, l: 26, g: 5, a: 90 },
  { x: 23, y: 13.5, l: 19.1, g: 5, a: -42.9 },
  { x: 23, y: 26.5, l: 19.1, g: 5, a: 42.9 },
  { x: 34, y: 22, l: 8.5, g: 3, a: 45 },
];

export function Precarga({ progreso, onFin }: { progreso: number; onFin: () => void }) {
  const [mostrado, setMostrado] = useState(0);
  const [fase, setFase] = useState<"carga" | "marca" | "salida">("carga");
  const inicio = useRef(0);
  const actual = useRef(0);
  const fin = useRef(onFin);

  useEffect(() => {
    fin.current = onFin;
  }, [onFin]);

  // El número sigue al progreso real, pero sin correr más que el reloj mínimo.
  useEffect(() => {
    let raf = 0;
    if (!inicio.current) inicio.current = performance.now();
    const tic = () => {
      const tiempo = Math.min(1, (performance.now() - inicio.current) / MINIMO);
      const objetivo = Math.min(progreso, tiempo);
      const m = actual.current;
      const n = m + (objetivo - m) * 0.18;
      actual.current = objetivo - n < 0.004 ? objetivo : n;
      setMostrado(actual.current);
      // Al llegar a 100 la barra se dobla en la K; después la pantalla sube y se va.
      if (actual.current >= 1) setFase((f) => (f === "carga" ? "marca" : f));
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

  const pct = Math.round(mostrado * 100);
  const cifras = String(pct).padStart(3, "0").split("");

  return (
    <div className="kp-pc" data-fase={fase} aria-hidden="true">
      <div className="kp-pc-cifras">
        {cifras.map((d, i) => (
          <span key={i} className="kp-pc-cifra">
            <span style={{ "--d": Number(d) } as CSSProperties}>
              {"0123456789".split("").map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        ))}
      </div>
      <div className="kp-pc-marca">
        <span className="kp-pc-barra" style={{ "--p": mostrado } as CSSProperties} />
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
