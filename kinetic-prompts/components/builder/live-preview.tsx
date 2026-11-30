"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";

/** Tamaño de pantalla con el que se pinta la miniatura antes de reducirla (una web de escritorio). */
const VIEW = { width: 1280, height: 800 };

/**
 * La web montada (/crear/vista) dentro de la app. Se carga una vez y después recibe cada cambio por
 * postMessage («kp:seleccion»), sin recargar: así la vista previa sigue en vivo lo que se elige.
 */
export function PreviewFrame({
  search,
  title,
  className,
  decorative = false,
}: {
  /** La selección en forma de query string (lo mismo que lleva /crear/vista). */
  search: string;
  title: string;
  className?: string;
  /** En la miniatura el marco es decorativo: no recibe foco ni lo leen los lectores de pantalla. */
  decorative?: boolean;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [initial] = useState(search); // la dirección no cambia: los cambios llegan por mensaje
  const path = new URLSearchParams(initial).get("revision") === "1" ? "/revision/vista" : "/crear/vista";
  const latest = useRef(search);

  const post = (value: string) =>
    frame.current?.contentWindow?.postMessage(
      { type: "kp:seleccion", search: value },
      window.location.origin,
    );

  useEffect(() => {
    latest.current = search;
    // Un poco de espera: al escribir el nombre no se manda un mensaje por cada letra.
    const timer = window.setTimeout(() => post(search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  return (
    <iframe
      ref={frame}
      src={`${path}?${initial}`}
      title={title}
      // Mientras carga, el documento inicial del marco es claro: con el mismo esquema no se pinta en blanco.
      className={cn("scheme-light", className)}
      onLoad={() => post(latest.current)}
      tabIndex={decorative ? -1 : undefined}
      aria-hidden={decorative || undefined}
      inert={decorative}
      data-vista-previa={decorative ? "miniatura" : "grande"}
    />
  );
}

/** Miniatura en vivo: la web montada a tamaño de escritorio, reducida al ancho de la tarjeta. */
export function PreviewThumbnail({ search, className }: { search: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry!.contentRect.width / VIEW.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className={cn("relative aspect-16/10 overflow-hidden", className)}>
      {scale > 0 ? (
        <div
          className="absolute top-0 left-0 origin-top-left"
          // Tamaño de la pantalla emulada (dato, no estilo de la interfaz) y su reducción.
          style={{ width: VIEW.width, height: VIEW.height, transform: `scale(${scale})` }}
        >
          <PreviewFrame search={search} title="Miniatura de tu web" className="size-full" decorative />
        </div>
      ) : null}
    </div>
  );
}
