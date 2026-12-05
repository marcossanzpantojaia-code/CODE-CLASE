"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";
import { VISTA_ESPERA, VISTA_LISTA } from "@/lib/vista-previa";

/** Tamaño de pantalla con el que se pinta la miniatura antes de reducirla (una web de escritorio). */
const VIEW = { width: 1280, height: 800 };

function enviar(frame: HTMLIFrameElement | null, search: string) {
  frame?.contentWindow?.postMessage({ type: "kp:seleccion", search }, window.location.origin);
}

/**
 * La web montada (/crear/vista) dentro de la app. Se carga una vez y recibe la selección por postMessage
 * («kp:seleccion»), también cada cambio, sin recargar: así la vista previa sigue en vivo lo que se elige. La selección
 * no va en la dirección del marco: con textos largos pasaría del tope de los servidores (lib/vista-previa.ts).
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
  // La dirección no cambia: la selección y sus cambios llegan por mensaje.
  const [path] = useState(() =>
    new URLSearchParams(search).get("revision") === "1" ? "/revision/vista" : "/crear/vista",
  );
  const latest = useRef(search);

  useEffect(() => {
    latest.current = search;
    // Un poco de espera: al escribir el nombre no se manda un mensaje por cada letra.
    const timer = window.setTimeout(() => enviar(frame.current, search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  // En cuanto la web montada escucha (avisa con «kp:lista»), se le manda la selección.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (
        e.data?.type === VISTA_LISTA &&
        e.origin === window.location.origin &&
        e.source === frame.current?.contentWindow
      )
        enviar(frame.current, latest.current);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <iframe
      ref={frame}
      src={`${path}?marco=1&${VISTA_ESPERA}=1`}
      title={title}
      // Mientras carga, el documento inicial del marco es claro: con el mismo esquema no se pinta en blanco.
      className={cn("scheme-light", className)}
      onLoad={() => enviar(frame.current, latest.current)}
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
