/**
 * Monta la escena de la portada estrella: busca los marcadores `data-escena` del DOM, crea un módulo
 * por cada uno y arranca el motor. Se importa solo en el cliente (import dinámico).
 */
import type { ReelClip } from "@/lib/portada";

import { crearHeroe } from "./heroe";
import { crearMotor, type Modulo } from "./motor";
import { crearPintura } from "./pintura";

export type OpcionesPortada = {
  raiz: HTMLElement;
  canvas: HTMLCanvasElement;
  tunel: { atlas: string; columnas: number; filas: number; total: number };
  bobina: ReelClip[];
  onProgreso?: (p: number) => void;
  onError?: (e: unknown) => void;
};

export async function montarEscena(op: OpcionesPortada) {
  const q = (s: string) => op.raiz.querySelector(`[data-escena="${s}"]`);
  const movil = window.matchMedia("(max-width: 767px)").matches;
  const modulos: Modulo[] = [crearHeroe(q("heroe"), { cantidad: movil ? 16 : 26 })];

  const motor = crearMotor({
    canvas: op.canvas,
    modulos,
    compositor: crearPintura(),
    colores: {
      papel: "--escena-papel",
      noche: "--escena-noche",
      laca: "--escena-laca",
      marfil: "--escena-marfil",
      laton: "--escena-laton",
    },
    suavizarRueda: !movil,
    onProgreso: op.onProgreso,
    onError: op.onError,
  });
  await motor.arrancar();
  return { destruir: motor.destruir };
}
