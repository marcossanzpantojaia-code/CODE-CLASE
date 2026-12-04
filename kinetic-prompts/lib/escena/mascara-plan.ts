/**
 * Cuándo se abre o se cierra cada lámina de la máscara del héroe (lib/escena/mascara.ts). Lógica pura, sin
 * WebGL, para poder probarla.
 *
 * - Al cerrar, las láminas encajan de la barbilla (0) a la frente (n − 1), una tras otra.
 * - Al abrir, salen al revés: de la frente a la barbilla.
 * - Si se pide lo contrario a mitad de camino, cada lámina parte de lo que estaba haciendo: no hay saltos.
 * - Al bajar la página (apertura de 0 a 1), las láminas se abren de la frente a la barbilla aunque la máscara
 *   esté cerrada; al volver arriba, se cierran otra vez.
 */
export type PlanMascara = {
  /** Pide cerrar (true) o abrir (false) en el instante t (segundos). */
  pedir(cerrar: boolean, t: number): void;
  /** Objetivo de la lámina i en el instante t: 1 cerrada, 0 abierta. */
  objetivo(i: number, t: number, apertura: number): 0 | 1;
  /** Lo último que se pidió. */
  readonly cerrada: boolean;
};

export function crearPlanMascara(n: number, retardo: number): PlanMascara {
  const pasos = Array.from({ length: n }, () => ({ antes: 0 as 0 | 1, despues: 0 as 0 | 1, cuando: 0 }));
  let cerrada = false;
  const actual = (i: number, t: number) => {
    const p = pasos[i]!;
    return t >= p.cuando ? p.despues : p.antes;
  };
  return {
    get cerrada() {
      return cerrada;
    },
    pedir(cerrar, t) {
      cerrada = cerrar;
      for (let i = 0; i < n; i++) {
        const p = pasos[i]!;
        const ahora = actual(i, t);
        const orden = cerrar ? i : n - 1 - i;
        p.antes = ahora;
        p.despues = cerrar ? 1 : 0;
        p.cuando = t + orden * retardo;
      }
    },
    objetivo(i, t, apertura) {
      // La frente se abre primero al bajar: umbrales de 0,1 (frente) a 0,1 + 0,06·(n − 1) (barbilla).
      const umbral = 0.1 + (n - 1 - i) * 0.06;
      return apertura > umbral ? 0 : actual(i, t);
    },
  };
}
