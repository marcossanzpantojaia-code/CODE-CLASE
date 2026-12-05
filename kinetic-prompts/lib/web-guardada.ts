/**
 * La web que se está montando en el constructor, guardada para no perderla: va en la URL (`/crear?web=…`), así que
 * recargar la conserva y la misma dirección sirve para compartirla, y en el navegador, para ofrecerla al volver.
 * Sin fs: se usa en el servidor (para pintar la web guardada desde el primer momento) y en el cliente.
 */
import type { GalleryItem } from "@/components/catalog/types";
import type { Param } from "@/lib/content";
import { CREATIVE_DIRECTIONS } from "@/lib/creative-directions";
import { readAdaptation, readBoard, type Adaptation, type BoardDesign } from "@/lib/creative-project";
import { OPCION_TEXTO_LIMIT, type ParamValue, STACKS, type StackId } from "@/lib/prompt-render";
import { readTextStyle, TEXT_LIMIT, type TextStyle } from "@/lib/text-style";

export type WebGuardada = {
  /** Pieza elegida en cada apartado (su slug) o «ninguna». */
  choice: Record<string, string>;
  /** Opciones de las piezas elegidas. */
  values: Record<string, Record<string, ParamValue>>;
  stack: StackId;
  name: string;
  sector: string;
  text: string;
  textStyle: TextStyle;
  brand: string;
  brandApplied: string[];
  directionId?: string;
  adaptation: Adaptation;
  board: BoardDesign;
};

/** Parámetro de la URL con la web guardada. */
export const WEB_PARAM = "web";
/**
 * Tope del parámetro, en caracteres. Con la compresión, una web normal ocupa entre 1 y 3 KB; el tope deja margen
 * frente a los servidores (Node admite 16 KB de cabeceras; Vercel, 14 KB de URL).
 */
export const WEB_LIMIT = 12_000;
/**
 * Lo más largo del nombre y del sector del negocio. Sus campos no dejan escribir más: si dejaran, al recargar o al
 * abrir el enlace el texto saldría cortado y el prompt, distinto.
 */
export const NOMBRE_LIMIT = 120;
/** Lo más que puede ocupar una web ya descomprimida: frena los enlaces hechos a mano para inflarse sin fin. */
const JSON_LIMIT = 64_000;
const VERSION = 1;
const NONE = "ninguna";

/** Lee un flujo entero; si pasa de `max` bytes, para y falla. */
async function leerFlujo(flujo: ReadableStream<Uint8Array>, max: number) {
  const lector = flujo.getReader();
  const trozos: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    total += value.length;
    if (total > max) {
      await lector.cancel();
      throw new Error("La web guardada es demasiado grande.");
    }
    trozos.push(value);
  }
  const bytes = new Uint8Array(total);
  let desde = 0;
  for (const trozo of trozos) {
    bytes.set(trozo, desde);
    desde += trozo.length;
  }
  return bytes;
}

function transformar(
  bytes: Uint8Array<ArrayBuffer>,
  paso: CompressionStream | DecompressionStream,
  max = Infinity,
) {
  const entrada = new ReadableStream<BufferSource>({
    start(control) {
      control.enqueue(bytes);
      control.close();
    },
  });
  return leerFlujo(entrada.pipeThrough(paso), max);
}

function aBase64Url(bytes: Uint8Array) {
  let binario = "";
  for (const byte of bytes) binario += String.fromCharCode(byte);
  return btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function deBase64Url(texto: string) {
  const binario = atob(texto.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binario, (letra) => letra.charCodeAt(0));
}

/** JSON comprimido y en base64url: cabe en una URL sin caracteres que haya que escapar. */
export async function empaquetarWeb(web: WebGuardada): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify({ version: VERSION, ...web }));
  return aBase64Url(await transformar(json, new CompressionStream("deflate-raw")));
}

/** Lo contrario de `empaquetarWeb`. Con un parámetro roto, largo de más o manipulado devuelve `undefined`. */
export async function desempaquetarWeb(texto: string | undefined): Promise<unknown> {
  if (!texto || texto.length > WEB_LIMIT || !/^[\w-]+$/.test(texto)) return undefined;
  try {
    const json = await transformar(deBase64Url(texto), new DecompressionStream("deflate-raw"), JSON_LIMIT);
    return JSON.parse(new TextDecoder().decode(json));
  } catch {
    return undefined;
  }
}

const objeto = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
const texto = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");
const esColor = (value: unknown): value is string =>
  typeof value === "string" && /^#[\da-f]{6}$/i.test(value);

/** El valor de una opción declarada, si es válido para ella. */
function valorDeParam(param: Param, value: unknown): ParamValue | undefined {
  switch (param.type) {
    case "range":
      return typeof value === "number" && Number.isFinite(value)
        ? Math.min(param.max, Math.max(param.min, value))
        : undefined;
    case "color":
      return esColor(value) ? value : undefined;
    case "select":
      return typeof value === "string" && param.options.includes(value) ? value : undefined;
    case "text":
      return typeof value === "string" ? value.slice(0, OPCION_TEXTO_LIMIT) : undefined;
    case "palette":
      return Array.isArray(value) && value.length > 0 && value.length <= 12 && value.every(esColor)
        ? value
        : undefined;
  }
}

/** Otros valores que el constructor guarda en una pieza (p. ej. los de una dirección visual): solo simples. */
function valorLibre(value: unknown): ParamValue | undefined {
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value === "string") return value.slice(0, 300);
  if (Array.isArray(value) && value.length <= 12 && value.every((v) => typeof v === "string"))
    return value.map((v: string) => v.slice(0, 300));
  return undefined;
}

/**
 * Comprueba una web guardada con lo que hay publicado. Lo que no se reconoce se descarta: una pieza que ya no
 * existe, una opción con un valor que no le corresponde, un color mal escrito. Si no es una web guardada, `null`.
 */
export function leerWeb(raw: unknown, items: GalleryItem[]): WebGuardada | null {
  const web = objeto(raw);
  if (web.version !== VERSION) return null;

  const elegidas = objeto(web.choice);
  const choice: Record<string, string> = {};
  for (const [paso, slug] of Object.entries(elegidas)) {
    if (!items.some((i) => i.category === paso)) continue;
    if (slug === NONE || items.some((i) => i.slug === slug && i.category === paso))
      choice[paso] = slug as string;
  }

  const opciones = objeto(web.values);
  const values: WebGuardada["values"] = {};
  for (const item of items) {
    if (!Object.hasOwn(opciones, item.slug)) continue;
    const guardadas = objeto(opciones[item.slug]);
    const limpias: Record<string, ParamValue> = {};
    for (const [id, value] of Object.entries(guardadas).slice(0, 40)) {
      const param = item.params.find((p) => p.id === id);
      const valor = param ? valorDeParam(param, value) : valorLibre(value);
      if (valor !== undefined) limpias[id] = valor;
    }
    values[item.slug] = limpias;
  }

  const titulos = new Set(items.map((i) => i.title));
  return {
    choice,
    values,
    stack: STACKS.find((s) => s.id === web.stack)?.id ?? "auto",
    name: texto(web.name, NOMBRE_LIMIT),
    sector: texto(web.sector, NOMBRE_LIMIT),
    text: texto(web.text, TEXT_LIMIT),
    textStyle: readTextStyle(objeto(web.textStyle) as Parameters<typeof readTextStyle>[0]),
    brand: esColor(web.brand) ? web.brand : "",
    brandApplied: Array.isArray(web.brandApplied)
      ? web.brandApplied.filter((t): t is string => typeof t === "string" && titulos.has(t))
      : [],
    directionId: CREATIVE_DIRECTIONS.find((d) => d.id === web.directionId)?.id,
    adaptation: readAdaptation(web.adaptation),
    board: readBoard(web.board),
  };
}

/**
 * La web a partir de su firma (el JSON que guarda el constructor), comprobada con lo publicado como si llegara por la
 * URL. Sirve para recuperarla del navegador aunque no quepa en un enlace. Si no es una web, `null`.
 */
export function webDeFirma(firma: string, items: GalleryItem[]): WebGuardada | null {
  try {
    const raw: unknown = JSON.parse(firma);
    return raw && typeof raw === "object" && !Array.isArray(raw)
      ? leerWeb({ ...raw, version: VERSION }, items)
      : null;
  } catch {
    return null;
  }
}

/** Clave del navegador (localStorage) para la última web montada. */
export const CLAVE_NAVEGADOR = "kp-constructor";

/** Lo que se guarda en el navegador: el JSON de la web (su firma), para ofrecerla al volver y recuperarla entera. */
export type WebEnNavegador = { firma: string };

export function leerNavegador(valor: string | null): WebEnNavegador | null {
  if (!valor) return null;
  try {
    const raw = objeto(JSON.parse(valor));
    return typeof raw.firma === "string" ? { firma: raw.firma } : null;
  } catch {
    return null;
  }
}

/**
 * Clave de la pestaña (sessionStorage) para lo que la URL todavía no tiene: el último cambio, mientras se guarda, o
 * la web entera si ya no cabe en un enlace. Al recargar esa misma dirección, el constructor lo recupera.
 */
export const CLAVE_PENDIENTE = "kp-constructor-pendiente";

/** Lo pendiente y la dirección (ruta y parámetros, sin #) en la que estaba la página al apuntarlo. */
export type WebPendiente = { desde: string; firma: string };

export function leerPendiente(valor: string | null): WebPendiente | null {
  if (!valor) return null;
  try {
    const raw = objeto(JSON.parse(valor));
    return typeof raw.desde === "string" && typeof raw.firma === "string"
      ? { desde: raw.desde, firma: raw.firma }
      : null;
  } catch {
    return null;
  }
}
