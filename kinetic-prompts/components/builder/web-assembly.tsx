"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState, useSyncExternalStore } from "react";

import type { GalleryItem } from "@/components/catalog/types";
import { cn } from "@/lib/cn";
import { headlineContrast } from "@/lib/compose";
import type { ParamValue } from "@/lib/prompt-render";

/** Transiciones con modo capa: tapan la página y avisan («kp:covered») cuando ya está tapada. */
const LAYER_TRANSITIONS = ["page-transition-blinds", "page-transition-curtain"];

type Selection = {
  f?: string;
  t?: string;
  o?: string;
  l?: string;
  tp?: string;
  s?: string;
  m?: string;
  h?: string;
  /** Dentro del constructor (miniatura y pantalla completa): sin el enlace de volver. */
  marco: boolean;
  n: string;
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
    f: qs.get("f") ?? undefined,
    t: qs.get("t") ?? undefined,
    o: qs.get("o") ?? undefined,
    l: qs.get("l") ?? undefined,
    tp: qs.get("tp") ?? undefined,
    s: qs.get("s") ?? undefined,
    m: qs.get("m") ?? undefined,
    h: qs.get("h") ?? undefined,
    marco: qs.get("marco") === "1",
    n: qs.get("n") || "Tu negocio",
    v,
  };
}

function Layer({
  item,
  values,
  query = "modo=capa",
  className,
  title,
}: {
  item: GalleryItem;
  values?: Record<string, ParamValue>;
  query?: string;
  className: string;
  title: string;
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
      tabIndex={-1}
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

/** La web montada: las piezas elegidas en el constructor, juntas en una misma página de ejemplo. */
export function WebAssembly({ items }: { items: GalleryItem[] }) {
  // La selección viene en la dirección; en el servidor no hay dirección (null) y se pinta al hidratar.
  const search = useSyncExternalStore(
    subscribeSelection,
    () => window.location.search,
    () => null,
  );
  const sel = search === null ? null : parseSelection(search);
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
      if (e.data && e.data.type === "kp:covered" && pending.current) {
        pending.current();
        pending.current = null;
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  if (!sel) return null;
  const find = (slug?: string) => items.find((i) => i.slug === slug);
  const fondo = find(sel.f),
    transicion = find(sel.t),
    objeto = find(sel.o),
    letras = find(sel.l),
    tipografia = find(sel.tp),
    scroll = find(sel.s),
    micro = find(sel.m),
    hero = find(sel.h);
  const layerTransition = transicion && LAYER_TRANSITIONS.includes(transicion.slug);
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
    fondo && letras ? headlineContrast(sel.v[fondo.slug]?.base, sel.v[letras.slug]?.color) : null;

  function go(next: "inicio" | "proyectos") {
    if (next === page) return;
    const swap = () => setPage(next);
    const frame = overlay.current?.querySelector("iframe");
    if (layerTransition && frame?.contentWindow) {
      // La capa tapa la página y avisa; si no avisa a tiempo, se cambia igual.
      pending.current = swap;
      frame.contentWindow.postMessage({ type: "kp:replay" }, "*");
      window.setTimeout(() => pending.current?.(), 2500);
      return;
    }
    if (typeof document.startViewTransition === "function") document.startViewTransition(swap);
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
    <div className="flex flex-col font-sans" data-pareja={pair || undefined} style={pairStyle}>
      {fontsCss ? <link rel="stylesheet" href={fontsCss} precedence="default" /> : null}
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
            <span className="font-display text-20 font-bold tracking-display text-text" style={titleWeight}>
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
              {letras ? (
                <Layer
                  item={letras}
                  values={sel.v[letras.slug]}
                  query={`modo=capa&texto=${encodeURIComponent(sel.n)}${pair ? `&pareja=${encodeURIComponent(pair)}` : ""}`}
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
            query=""
            title={`Scroll: ${scroll.title}`}
            className="size-full"
          />
        </section>
      ) : null}
      {micro ? (
        <section className="h-svh border-t border-border" aria-label={`Contacto: ${micro.title}`}>
          <Layer
            item={micro}
            values={sel.v[micro.slug]}
            query=""
            title={`Microinteracción: ${micro.title}`}
            className="size-full"
          />
        </section>
      ) : null}
      <footer className="flex flex-col gap-2 border-t border-border p-6 text-14 text-text-muted md:p-12">
        <p>
          Web de ejemplo montada con tus piezas
          {transicion && !layerTransition
            ? `. «${transicion.title}» se muestra aquí como un fundido; se ve entera en su demo`
            : ""}
          . Pulsa «Proyectos» para ver la transición de página.
        </p>
        {headline && !headline.ok ? (
          <p data-aviso-contraste>
            El titular tiene poco contraste con el fondo. En el constructor, pulsa «Usar texto {headline.tone}
            ».
          </p>
        ) : null}
        {sel.marco ? null : (
          <Link
            href="/crear"
            className="w-fit rounded-control text-text underline underline-offset-4 outline-none kp-focus:outline-(length:--focus-w) kp-focus:outline-offset-2 kp-focus:outline-accent kp-focus:outline-solid"
          >
            Volver al constructor
          </Link>
        )}
      </footer>
    </div>
  );
}
