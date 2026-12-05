"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState, useSyncExternalStore } from "react";

import type { GalleryItem } from "@/components/catalog/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { headlineContrast } from "@/lib/compose";
import type { ParamValue } from "@/lib/prompt-render";
import { readTextStyle, TEXT_LIMIT, type TextStyle } from "@/lib/text-style";
import { seleccionDeLaVista, VISTA_LISTA, VISTA_NO_ESTA } from "@/lib/vista-previa";

import { CustomHeadline } from "./custom-headline";
import { BoardCanvas } from "./board-canvas";
import {
  parseProjectParam,
  readAdaptation,
  readBoard,
  type Adaptation,
  type BoardDesign,
} from "@/lib/creative-project";

/** Transiciones con modo capa: tapan la página y avisan («kp:covered») cuando ya está tapada. */
const LAYER_TRANSITIONS = [
  "page-transition-blinds",
  "page-transition-curtain",
  "page-transition-pixels",
  "page-transition-circle",
  "page-transition-diagonal",
  "page-transition-staggered-bands",
  "page-transition-editorial-panels",
  "page-transition-kinetic-poster",
  "page-transition-depth-diptych",
  "page-transition-iris-shutter",
];

type Selection = {
  adaptation: Adaptation;
  board: BoardDesign;
  f?: string;
  t?: string;
  o?: string;
  l?: string;
  tp?: string;
  s?: string;
  m?: string;
  h?: string;
  d?: string;
  /** Dentro del constructor (miniatura y pantalla completa): sin el enlace de volver. */
  marco: boolean;
  n: string;
  text: string;
  textStyle: TextStyle;
  v: Record<string, Record<string, ParamValue>>;
};

function parseSelection(search: string): Selection {
  const qs = new URLSearchParams(search);
  let v: Selection["v"] = {};
  try {
    v = JSON.parse(qs.get("v") ?? "{}");
  } catch {
    v = {};
  }
  return {
    adaptation: readAdaptation(parseProjectParam(qs.get("ad"))),
    board: readBoard(parseProjectParam(qs.get("pz"))),
    f: qs.get("f") ?? undefined,
    t: qs.get("t") ?? undefined,
    o: qs.get("o") ?? undefined,
    l: qs.get("l") ?? undefined,
    tp: qs.get("tp") ?? undefined,
    s: qs.get("s") ?? undefined,
    m: qs.get("m") ?? undefined,
    h: qs.get("h") ?? undefined,
    d: qs.get("d") ?? undefined,
    marco: qs.get("marco") === "1",
    n: qs.get("n") || "Tu negocio",
    text: (qs.get("texto") ?? "").slice(0, TEXT_LIMIT),
    textStyle: readTextStyle({
      color: qs.get("colorTexto"),
      motion: qs.get("movimientoTexto"),
      alignment: qs.get("alineacionTexto"),
    }),
    v,
  };
}

function Layer({
  item,
  values,
  query = "modo=capa",
  className,
  title,
  interactive = false,
}: {
  item: GalleryItem;
  values?: Record<string, ParamValue>;
  query?: string;
  className: string;
  title: string;
  interactive?: boolean;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const send = () =>
    frame.current?.contentWindow?.postMessage({ type: "kp:params", params: values ?? {} }, "*");
  useEffect(send);
  return (
    <iframe
      ref={frame}
      src={`${item.demo}?${query}`}
      title={title}
      sandbox="allow-scripts"
      tabIndex={interactive ? undefined : -1}
      // La app es color-scheme: dark y las demos no declaran ninguno: si no coinciden, el navegador
      // pinta el iframe opaco y la capa taparía la página. Con el mismo esquema queda transparente.
      className={cn("scheme-light", className)}
      onLoad={send}
      data-capa={item.slug}
    />
  );
}

/** Cambios de la selección que manda el constructor cuando la web va dentro de su vista previa. */
const SELECTION_EVENT = "kp:seleccion";
function subscribeSelection(onChange: () => void) {
  window.addEventListener(SELECTION_EVENT, onChange);
  return () => window.removeEventListener(SELECTION_EVENT, onChange);
}

/**
 * «Abrir como página» con una web que no cabía en la dirección, en un navegador que no la tiene guardada (otro
 * navegador, o una de las que ya se borraron): en vez de una web vacía, se dice qué pasa y cómo volver a verla.
 */
function VistaNoEsta({ review }: { review: boolean }) {
  return (
    <div className="mx-auto flex max-w-page flex-col gap-6 px-4 pt-12 pb-24 md:px-6" data-vista-no-esta>
      <div className="flex max-w-measure flex-col gap-4">
        <h1 className="text-28 md:text-40">Esta web no está guardada en este navegador.</h1>
        <p className="text-16 text-text-muted">
          Era demasiado grande para ir en la dirección, así que se guardó en el navegador desde el que la
          abriste. Vuelve al constructor y ábrela otra vez desde «Ver en grande».
        </p>
      </div>
      <Button asChild className="w-fit">
        <Link href={review ? "/revision" : "/crear"}>Volver al constructor</Link>
      </Button>
    </div>
  );
}

/** La web montada: las piezas elegidas en el constructor, juntas en una misma página de ejemplo. */
export function WebAssembly({ items, review = false }: { items: GalleryItem[]; review?: boolean }) {
  // La selección viene en la dirección, o guardada en el navegador si no cabía, o por mensaje dentro del constructor
  // (lib/vista-previa.ts). Mientras no la hay (en el servidor, o esperando el mensaje) no se pinta nada.
  const search = useSyncExternalStore(
    subscribeSelection,
    () => seleccionDeLaVista(window.location.search),
    () => null,
  );
  const sel = search === null || search === VISTA_NO_ESTA ? null : parseSelection(search);
  const [page, setPage] = useState<"inicio" | "proyectos">("inicio");
  const overlay = useRef<HTMLDivElement>(null);
  const pending = useRef<null | (() => void)>(null);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      // Vista previa en vivo: el constructor (misma web, página madre) manda la selección nueva.
      if (
        e.data?.type === SELECTION_EVENT &&
        typeof e.data.search === "string" &&
        e.origin === window.location.origin &&
        e.source === window.parent
      ) {
        if (`?${e.data.search}` !== window.location.search) {
          window.history.replaceState(
            window.history.state,
            "",
            `${window.location.pathname}?${e.data.search}`,
          );
          window.dispatchEvent(new Event(SELECTION_EVENT));
        }
        return;
      }
      if (
        e.data?.type === "kp:covered" &&
        pending.current &&
        e.source === overlay.current?.querySelector("iframe")?.contentWindow
      ) {
        const arrive = pending.current;
        pending.current = null;
        arrive();
      }
    };
    window.addEventListener("message", onMessage);
    // Dentro del constructor: ya escucha, que le manden la selección.
    if (window.parent !== window) window.parent.postMessage({ type: VISTA_LISTA }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  if (search === VISTA_NO_ESTA) return <VistaNoEsta review={review} />;
  if (!sel) return null;
  const find = (slug?: string) => items.find((i) => i.slug === slug);
  const fondo = find(sel.f),
    transicion = find(sel.t),
    objeto = find(sel.o),
    letras = find(sel.l),
    tipografia = find(sel.tp),
    scroll = find(sel.s),
    micro = find(sel.m),
    hero = find(sel.h),
    escena3d = find(sel.d);
  const layerTransition = transicion && LAYER_TRANSITIONS.includes(transicion.slug);
  // Las piezas con titular editable conservan el texto propio al montar la web.
  const titleParam = letras?.params.find((param) => param.id === letras.nameParam);
  const titleValue = letras && titleParam ? sel.v[letras.slug]?.[titleParam.id] : undefined;
  const effectTitle =
    typeof titleValue === "string" && titleValue.trim() && titleValue !== titleParam?.default
      ? titleValue.trim()
      : sel.n;
  // Tipografía: la pareja elegida se aplica a toda la página con el fuentes.css de su pieza
  // (una sola fuente de verdad: la demo y la web montada usan el mismo archivo).
  const pair = tipografia
    ? String(sel.v[tipografia.slug]?.pair ?? tipografia.params.find((p) => p.id === "pair")?.default ?? "")
    : "";
  const fontsCss = tipografia?.demo ? tipografia.demo.replace(/index\.html$/, "fuentes/fuentes.css") : null;
  const pairStyle = (
    pair
      ? {
          // Las utilidades usan --family-* (tema inline) y los estilos base, --font-*: se cambian las dos.
          "--family-display": "var(--fuente-titulos)",
          "--family-sans": "var(--fuente-texto)",
          "--font-display": "var(--fuente-titulos)",
          "--font-sans": "var(--fuente-texto)",
        }
      : {}
  ) as CSSProperties;
  const titleWeight = pair ? ({ fontWeight: "var(--peso-titulos)" } as CSSProperties) : undefined;
  const headline =
    fondo && (sel.text.trim() || letras)
      ? headlineContrast(
          sel.v[fondo.slug]?.base,
          sel.text.trim() ? sel.textStyle.color : sel.v[letras!.slug]?.color,
        )
      : null;

  function go(next: "inicio" | "proyectos") {
    if (next === page || pending.current) return;
    const swap = () => setPage(next);
    const frame = overlay.current?.querySelector("iframe");
    if (layerTransition && frame?.contentWindow) {
      // La capa tapa la página y avisa; si no avisa a tiempo, se cambia igual.
      pending.current = swap;
      frame.contentWindow.postMessage({ type: "kp:replay" }, "*");
      window.setTimeout(() => {
        if (pending.current !== swap) return;
        pending.current = null;
        swap();
      }, 2500);
      return;
    }
    // Si el paso se corta (por ejemplo, porque cambia el tamaño de la ventana), el cambio ya está hecho: no es un
    // error que deba llegar a la consola.
    if (typeof document.startViewTransition === "function")
      document.startViewTransition(swap).ready.catch(() => {});
    else swap();
  }

  const link = (target: "inicio" | "proyectos", label: string) => (
    <button
      type="button"
      onClick={() => go(target)}
      aria-current={page === target ? "page" : undefined}
      className={cn(
        "rounded-control px-3 py-2 text-14 font-medium outline-none kp-focus:outline-(length:--focus-w) kp-focus:outline-offset-2 kp-focus:outline-accent kp-focus:outline-solid",
        page === target ? "bg-surface-2 text-text" : "text-text-muted kp-hover:text-text",
      )}
    >
      {label}
    </button>
  );

  return (
    <div
      // text-text: el color de texto se resuelve aquí, con el --text del marco oscuro; si no, los titulares
      // sin clase de color heredarían la tinta oscura que el body calcula con el tema claro de la app.
      className="flex flex-col bg-bg font-sans text-text"
      data-pareja={pair || undefined}
      style={
        {
          ...pairStyle,
          "--bg": "var(--stage)",
          "--surface": "var(--stage)",
          "--surface-2": "var(--stage)",
          "--text": "var(--on-stage)",
          "--text-muted": "var(--stage-muted)",
        } as CSSProperties
      }
    >
      {fontsCss ? <link rel="stylesheet" href={fontsCss} precedence="default" /> : null}
      {sel.board.enabled ? (
        <section aria-label="Composición de Pizarra">
          <BoardCanvas
            design={sel.board}
            items={items.filter((i) => [sel.f, sel.o, sel.l, sel.s, sel.m, sel.h, sel.d].includes(i.slug))}
            values={sel.v}
            adaptation={sel.adaptation}
          />
        </section>
      ) : (
        <>
          <section
            className="relative h-svh overflow-hidden bg-surface"
            aria-label={`Web de ejemplo de ${sel.n}`}
          >
            {fondo ? (
              <Layer
                item={fondo}
                values={sel.v[fondo.slug]}
                title={`Fondo: ${fondo.title}`}
                className="pointer-events-none absolute inset-0 size-full"
              />
            ) : null}
            <div className="relative z-10 flex h-full flex-col gap-6 p-6 md:p-12">
              <nav aria-label="Web de ejemplo" className="flex items-center justify-between gap-4">
                <span
                  className="font-display text-20 font-bold tracking-display text-text"
                  style={titleWeight}
                >
                  {sel.n}
                </span>
                {/* Los enlaces van sobre una pastilla para leerse encima de cualquier fondo. */}
                <span className="flex gap-1 rounded-control bg-bg/80 p-1 backdrop-blur-header">
                  {link("inicio", "Inicio")}
                  {link("proyectos", "Proyectos")}
                </span>
              </nav>
              {page === "inicio" ? (
                <div className="flex flex-1 flex-col justify-end gap-4" data-pagina="inicio">
                  {sel.text.trim() ? (
                    <CustomHeadline text={sel.text} style={sel.textStyle} />
                  ) : letras ? (
                    <Layer
                      item={letras}
                      values={sel.v[letras.slug]}
                      query={`modo=capa&texto=${encodeURIComponent(effectTitle)}${pair ? `&pareja=${encodeURIComponent(pair)}` : ""}`}
                      title={`Titular: ${letras.title}`}
                      className="pointer-events-none w-full flex-1"
                    />
                  ) : (
                    <h1 className="font-display text-40 md:text-64" style={titleWeight}>
                      {sel.n}
                    </h1>
                  )}
                </div>
              ) : (
                <div className="flex flex-1 flex-col justify-end gap-6" data-pagina="proyectos">
                  <h1 className="font-display text-40 md:text-64" style={titleWeight}>
                    Proyectos
                  </h1>
                  <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {["Primero", "Segundo", "Tercero"].map((p) => (
                      <li
                        key={p}
                        className="aspect-16/10 rounded-card border border-border bg-surface-2 p-4 text-14 text-text-muted"
                      >
                        Proyecto {p.toLowerCase()}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {layerTransition && transicion ? (
              <div ref={overlay} className="pointer-events-none absolute inset-0 z-20">
                <Layer
                  item={transicion}
                  values={sel.v[transicion.slug]}
                  title={`Transición: ${transicion.title}`}
                  className="size-full"
                />
              </div>
            ) : null}
          </section>
          {hero ? (
            <section className="h-svh border-t border-border" aria-label={`Portada: ${hero.title}`}>
              <Layer
                item={hero}
                values={sel.v[hero.slug]}
                query=""
                title={`Portada: ${hero.title}`}
                className="size-full"
                interactive={hero.slug === "hero-editorial-reveal"}
              />
            </section>
          ) : null}
          {objeto ? (
            <section
              className="h-svh border-t border-border"
              aria-label={`Transición de objeto: ${objeto.title}`}
            >
              <Layer
                item={objeto}
                values={sel.v[objeto.slug]}
                query=""
                title={`Transición de objeto: ${objeto.title}`}
                className="size-full"
              />
            </section>
          ) : null}
          {scroll ? (
            <section className="h-svh border-t border-border" aria-label={`Scroll: ${scroll.title}`}>
              <Layer
                item={scroll}
                values={sel.v[scroll.slug]}
                query={scroll.slug === "scroll-depth-gallery" ? "montaje=1" : ""}
                title={`Scroll: ${scroll.title}`}
                className="size-full"
                interactive={scroll.slug === "scroll-depth-gallery"}
              />
            </section>
          ) : null}
          {micro ? (
            <section className="h-svh border-t border-border" aria-label={`Microinteracción: ${micro.title}`}>
              <Layer
                item={micro}
                values={sel.v[micro.slug]}
                query=""
                title={`Microinteracción: ${micro.title}`}
                className="size-full"
              />
            </section>
          ) : null}
          {escena3d ? (
            <section className="h-svh border-t border-border" aria-label={`Escena 3D: ${escena3d.title}`}>
              <Layer
                item={escena3d}
                values={sel.v[escena3d.slug]}
                query=""
                title={`Escena 3D: ${escena3d.title}`}
                className="size-full"
              />
            </section>
          ) : null}
        </>
      )}
      <footer className="flex flex-col gap-2 border-t border-border p-6 text-14 text-text-muted md:p-12">
        <p>
          {sel.board.enabled ? (
            "Composición de Pizarra con tus textos, posiciones y movimientos de referencia."
          ) : (
            <>
              Web de ejemplo montada con tus piezas
              {transicion && !layerTransition
                ? `. «${transicion.title}» se muestra aquí como un fundido; se ve entera en su demo`
                : ""}
              . Pulsa «Proyectos» para ver la transición de página.
            </>
          )}
        </p>
        {hero || objeto || scroll || micro || escena3d ? (
          <p>
            Las escenas de las demos solo muestran los efectos que has elegido. Sus imágenes y textos son
            ejemplos: el prompt usará el contenido de tu negocio, sin añadir esas secciones por obligación.
          </p>
        ) : null}
        {headline && !headline.ok ? (
          <p data-aviso-contraste>
            El titular tiene poco contraste con el fondo. En el constructor, pulsa «Usar texto {headline.tone}
            ».
          </p>
        ) : null}
        {sel.marco ? null : (
          <Link
            href={review ? "/revision" : "/crear"}
            className="w-fit rounded-control text-text underline underline-offset-4 outline-none kp-focus:outline-(length:--focus-w) kp-focus:outline-offset-2 kp-focus:outline-accent kp-focus:outline-solid"
          >
            Volver al constructor
          </Link>
        )}
      </footer>
    </div>
  );
}
