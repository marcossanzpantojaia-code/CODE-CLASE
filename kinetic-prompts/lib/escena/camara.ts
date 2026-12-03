/**
 * Cámara narrativa (CASE-006, patrón BAL-P02, escrita desde cero): una lista de fotogramas clave
 * { t, pos, mira, fov, encuadre } recorrida con el progreso del scroll.
 *
 * - Entre dos fotogramas, la pose se interpola con una curva que frena cerca de cada uno: la cámara
 *   «se posa» mientras se lee el capítulo, sin pararse del todo.
 * - El FOV de cada fotograma es un mínimo: si la pantalla es estrecha (un móvil en vertical), se abre lo
 *   justo para que el encuadre (ancho × alto en unidades del mundo) quepa en la parte útil de la pantalla.
 * - El fotograma más cercano decide el capítulo del DOM: texto y cámara no se desincronizan.
 */
import { clamp, mix, smooth, type V3 } from "./mates";

export type Fotograma = {
  /** Progreso (0..1) en el que la cámara está exactamente aquí. */
  t: number;
  pos: V3;
  mira: V3;
  /** FOV vertical mínimo, en grados. */
  fov: number;
  /** Lo que tiene que caber: ancho y alto en unidades del mundo, a la distancia de `mira`. */
  encuadre: [number, number];
};

export type Pose = { pos: V3; mira: V3; fov: number; encuadre: [number, number] };

const mezclar = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Tramo en el que cae `p` y avance dentro de él (0..1), ya suavizado. */
export function tramo(fotos: Fotograma[], p: number): { i: number; u: number } {
  if (fotos.length < 2) return { i: 0, u: 0 };
  const q = clamp(p, fotos[0]!.t, fotos[fotos.length - 1]!.t);
  let i = 0;
  while (i < fotos.length - 2 && q > fotos[i + 1]!.t) i++;
  const a = fotos[i]!;
  const b = fotos[i + 1]!;
  const u = clamp((q - a.t) / Math.max(1e-6, b.t - a.t));
  // 70 % de frenada en los extremos: la cámara se posa en cada fotograma sin quedarse quieta.
  return { i, u: mix(u, smooth(u), 0.7) };
}

export function poseEn(fotos: Fotograma[], p: number): Pose {
  const { i, u } = tramo(fotos, p);
  const a = fotos[i]!;
  const b = fotos[Math.min(i + 1, fotos.length - 1)]!;
  return {
    pos: mezclar(a.pos, b.pos, u),
    mira: mezclar(a.mira, b.mira, u),
    fov: mix(a.fov, b.fov, u),
    encuadre: [mix(a.encuadre[0], b.encuadre[0], u), mix(a.encuadre[1], b.encuadre[1], u)],
  };
}

/**
 * FOV vertical (radianes) que deja ver el encuadre entero a la distancia dada. `utilX` y `utilY` son la
 * parte de la pantalla libre para la escena (por ejemplo 0,6 si el texto ocupa el 40 % de la izquierda).
 */
export function fovQueEncaja(
  fovMinimo: number,
  encuadre: [number, number],
  distancia: number,
  aspecto: number,
  utilX = 1,
  utilY = 1,
): number {
  const d = Math.max(1e-3, distancia);
  const porAncho = 2 * Math.atan(encuadre[0] / 2 / (d * Math.max(1e-3, aspecto * utilX)));
  const porAlto = 2 * Math.atan(encuadre[1] / 2 / (d * Math.max(1e-3, utilY)));
  return Math.min((170 * Math.PI) / 180, Math.max(fovMinimo, porAncho, porAlto));
}

/** Índice del fotograma clave más cercano a `p`: el capítulo que se muestra en el DOM. */
export function capitulo(fotos: Fotograma[], p: number): number {
  let mejor = 0;
  let d = Infinity;
  fotos.forEach((f, i) => {
    const e = Math.abs(f.t - p);
    if (e < d) {
      d = e;
      mejor = i;
    }
  });
  return mejor;
}
