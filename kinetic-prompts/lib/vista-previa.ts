/**
 * Cómo le llega a la web montada (/crear/vista) lo elegido en el constructor sin meterlo entero en su dirección. Con
 * textos largos (el Arquitecto final o la Pizarra llenos, sobre todo en alfabetos como el chino, cuyos caracteres
 * ocupan 9 en una dirección) pasaría del tope de los servidores (Node, 16 KB de cabeceras; Vercel, 14 KB de URL) y la
 * vista daría error (431).
 *
 * - En la miniatura y en «Ver en grande», el marco se carga con `?marco=1&espera=1`: la web montada avisa cuando ya
 *   escucha (`VISTA_LISTA`) y el constructor le manda la selección por mensaje, igual que cada cambio.
 * - «Abrir como página» lleva la selección en la dirección mientras quepa (`VISTA_URL_LIMIT`). Si no, el constructor la
 *   guarda en el navegador antes de que se pulse y la dirección solo lleva su huella: así se abre igual con un clic, con
 *   Ctrl+clic o con el clic central (en una pestaña nueva). En otro navegador no está, y la página lo dice.
 */

/** Mensaje de la web montada a su página madre: ya escucha, que le manden la selección. */
export const VISTA_LISTA = "kp:lista";
/** En la dirección del marco: la selección llegará por mensaje. */
export const VISTA_ESPERA = "espera";
const VISTA_DESDE = "desde";
const NAVEGADOR = "navegador";
const VISTA_ID = "id";
/** Hasta aquí, «Abrir como página» lleva la selección en la dirección (que se puede guardar o compartir tal cual). */
export const VISTA_URL_LIMIT = 8_000;
/** Las que se guardan a la vez (de varias pestañas, o de antes de cambiar algo): las más viejas se borran. */
export const VISTAS_GUARDADAS = 5;
/** Lista de las huellas guardadas, de la más vieja a la más nueva. */
const CLAVE_VISTAS = "kp-vistas";
/** + la huella: la selección. */
const CLAVE_VISTA = "kp-vista-";
/** Lo que da `seleccionDeLaVista` cuando la dirección pide una selección que este navegador no tiene guardada. */
export const VISTA_NO_ESTA = "kp:no-esta";

/** Huella corta de la selección (FNV-1a de 32 bits): la misma selección, la misma huella. */
function huella(search: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < search.length; i++) {
    h ^= search.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

/** La dirección de «Abrir como página»: con la selección, si cabe; si no, con su huella. */
export function direccionVista(path: string, search: string) {
  return search.length <= VISTA_URL_LIMIT
    ? `${path}?${search}`
    : `${path}?${VISTA_DESDE}=${NAVEGADOR}&${VISTA_ID}=${huella(search)}`;
}

function huellasGuardadas(): string[] {
  try {
    const lista: unknown = JSON.parse(localStorage.getItem(CLAVE_VISTAS) ?? "[]");
    return Array.isArray(lista) ? lista.filter((h): h is string => typeof h === "string") : [];
  } catch {
    return [];
  }
}

/** Si la selección no cabe en la dirección, se guarda en el navegador para la página que se abra con su huella. */
export function guardarVista(search: string) {
  if (search.length <= VISTA_URL_LIMIT) return;
  const id = huella(search);
  try {
    const guardadas = huellasGuardadas().filter((h) => h !== id);
    // Primero se hace sitio: las más viejas fuera.
    for (const vieja of guardadas.splice(0, Math.max(0, guardadas.length - (VISTAS_GUARDADAS - 1))))
      localStorage.removeItem(CLAVE_VISTA + vieja);
    guardadas.push(id);
    localStorage.setItem(CLAVE_VISTAS, JSON.stringify(guardadas));
    localStorage.setItem(CLAVE_VISTA + id, search);
  } catch {
    // Sin almacenamiento (o lleno), la página dirá que no la encuentra.
  }
}

/**
 * La selección de la web montada según su dirección: `null` mientras espera la del constructor (no se pinta nada), la
 * guardada en el navegador si la dirección lleva su huella (`VISTA_NO_ESTA` si no está), o la propia dirección.
 */
export function seleccionDeLaVista(search: string): string | null {
  const qs = new URLSearchParams(search);
  if (qs.get(VISTA_ESPERA) === "1") return null;
  if (qs.get(VISTA_DESDE) === NAVEGADOR) {
    try {
      return localStorage.getItem(CLAVE_VISTA + qs.get(VISTA_ID)) ?? VISTA_NO_ESTA;
    } catch {
      return VISTA_NO_ESTA;
    }
  }
  return search;
}
