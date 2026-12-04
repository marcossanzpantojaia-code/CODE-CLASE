/**
 * Monta la escena de la portada estrella: busca los marcadores `data-escena` del DOM, crea un módulo
 * por cada uno y arranca el motor. Se importa solo en el cliente (import dinámico).
 */
import type { ReelClip } from "@/lib/portada";

import { crearBobina } from "./bobina";
import { crearCinta } from "./cinta";
import { crearEquilibrio } from "./equilibrio";
import { crearHeroe } from "./heroe";
import { crearMotor, type Modulo } from "./motor";
import { crearPintura } from "./pintura";
import { crearTarjetas } from "./tarjetas";
import { crearTunel } from "./tunel";

export type OpcionesPortada = {
  raiz: HTMLElement;
  canvas: HTMLCanvasElement;
  tunel: { atlas: string; columnas: number; filas: number; total: number };
  bobina: ReelClip[];
  onProgreso?: (p: number) => void;
  onError?: (e: unknown) => void;
};

export async function montarEscena(op: OpcionesPortada) {
  const q = (s: string) => op.raiz.querySelector<HTMLElement>(`[data-escena="${s}"]`);
  const todos = (s: string) => [...op.raiz.querySelectorAll<HTMLElement>(s)];
  const movil = window.matchMedia("(max-width: 767px)").matches;

  const pantalla = q("bobina");
  const tunel = q("tunel");
  const modulos: Modulo[] = [
    crearHeroe(q("heroe"), { cantidad: movil ? 10 : 17 }),
    // Cintas: entran por un lado, se enroscan detrás del titular y salen por el otro.
    crearCinta(q("cinta-bobina"), [
      [-0.08, 0.7, 0],
      [0.12, 0.5, 0.35],
      [0.3, 0.76, -0.25],
      [0.44, 0.38, 0.3],
      [0.36, 0.24, -0.15],
      [0.54, 0.2, 0.3],
      [0.72, 0.55, -0.2],
      [0.86, 0.34, 0.25],
      [1.08, 0.46, 0],
    ]),
    crearCinta(
      q("cinta-objetivo"),
      [
        [1.08, 0.3, 0],
        [0.86, 0.2, 0.3],
        [0.64, 0.42, -0.2],
        [0.7, 0.7, 0.3],
        [0.5, 0.82, -0.1],
        [0.3, 0.5, 0.25],
        [0.16, 0.7, -0.2],
        [-0.08, 0.56, 0],
      ],
      { giros: 3, fase: 1.7 },
    ),
    crearBobina({
      seccion: pantalla?.closest("section") ?? null,
      mini: q("bobina-mini"),
      pista: pantalla?.closest(".kp-p-escenario") ?? null,
      fijo: pantalla?.closest(".kp-p-escenario-fijo") ?? null,
      pantalla,
      clips: op.bobina,
    }),
    crearTarjetas(todos('[data-escena="tarjeta"]'), q("marco")),
    crearEquilibrio({
      pista: q("equilibrio")?.closest<HTMLElement>(".kp-p-equilibrio") ?? null,
      fijo: q("equilibrio"),
      tarjeta: q("equilibrio")?.querySelector<HTMLElement>(".kp-p-capitulos") ?? null,
      capitulos: todos("[data-capitulo]"),
      puntos: todos("[data-punto]"),
    }),
    crearTunel({
      pista: tunel?.closest(".kp-p-tunel") ?? null,
      fijo: tunel,
      palabras: todos("[data-palabra]"),
      atlas: {
        url: op.tunel.atlas,
        columnas: op.tunel.columnas,
        filas: op.tunel.filas,
        total: op.tunel.total,
      },
    }),
  ];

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
      tinta: "--escena-tinta",
      travertino: "--escena-travertino",
      vidrio: "--escena-vidrio",
    },
    suavizarRueda: !movil,
    onProgreso: op.onProgreso,
    onError: op.onError,
  });
  await motor.arrancar();
  return { destruir: motor.destruir, suspender: motor.suspender };
}
