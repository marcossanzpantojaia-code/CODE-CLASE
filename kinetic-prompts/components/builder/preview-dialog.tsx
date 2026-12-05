"use client";

import { Maximize2, Monitor, Smartphone, Tablet, X } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { type ReactNode, useRef, useState } from "react";

import { Chip } from "@/components/ui/chip";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/cn";

import { BrandSwatches } from "./brand-swatches";
import { PreviewFrame } from "./live-preview";

/**
 * Pantallas para ver la web: en tablet y en móvil, el marco tiene el ancho de ese aparato, así que la web se
 * coloca como se colocaría en él. El tamaño es un dato de la pantalla emulada, no un estilo de la interfaz.
 */
const PANTALLAS = [
  { id: "escritorio", label: "Escritorio", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet, size: { width: 768, height: 1024 } },
  { id: "movil", label: "Móvil", icon: Smartphone, size: { width: 390, height: 844 } },
] as const;
type PantallaId = (typeof PANTALLAS)[number]["id"];

/**
 * La vista previa de la web a pantalla completa, dentro del constructor: no se sale de la página ni se
 * pierde lo elegido. Arriba, la pantalla (escritorio, tablet o móvil), los botones de color (se ve el cambio al
 * momento) y el botón de copiar.
 */
export function PreviewDialog({
  open,
  onOpenChange,
  search,
  fullHref,
  brand,
  onPickBrand,
  copy,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  search: string;
  /** /crear/vista con lo elegido, para abrirla como página. */
  fullHref: string;
  brand: string;
  onPickBrand: (hex: string) => void;
  copy: ReactNode;
}) {
  const content = useRef<HTMLDivElement>(null);
  const [pantalla, setPantalla] = useState<PantallaId>("escritorio");
  // Espacio para la web: en tablet y en móvil, si el aparato no cabe, se reduce entero (como la miniatura).
  const [hueco, setHueco] = useState({ width: 0, height: 0 });
  const medirHueco = (el: HTMLDivElement | null) => {
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setHueco({ width: entry!.contentRect.width, height: entry!.contentRect.height }),
    );
    observer.observe(el);
    return () => observer.disconnect();
  };
  const aparato = PANTALLAS.find((p) => p.id === pantalla);
  const size = aparato && "size" in aparato ? aparato.size : undefined;
  const escala =
    size && hueco.width > 0 ? Math.min(1, hueco.width / size.width, hueco.height / size.height) : 1;
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-bg" />
        <Dialog.Content
          ref={content}
          className="fixed inset-0 z-50 flex flex-col bg-bg outline-none motion-safe:animate-pop-in"
          // Al abrir, el foco va a la vista previa y no al primer color (que abriría su tooltip).
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            content.current?.focus();
          }}
          data-vista-dialogo
        >
          <header className="flex flex-col gap-3 border-b border-border px-4 py-3 md:px-6 xl:flex-row xl:items-center xl:gap-6">
            <div className="flex items-start justify-between gap-4 xl:min-w-0 xl:flex-1">
              <div className="flex min-w-0 flex-col gap-1">
                <Dialog.Title className="text-20 md:text-28">Vista previa de tu web</Dialog.Title>
                <Dialog.Description className="text-14 text-text-muted max-sm:sr-only">
                  Prueba un color y pulsa «Proyectos» para ver la transición.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <IconButton
                  icon={X}
                  label="Cerrar la vista previa"
                  variant="secundario"
                  className="xl:hidden"
                />
              </Dialog.Close>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center xl:flex-nowrap">
              {/* En un móvil ya se ve la web de móvil: el selector, desde tablet. */}
              <div className="flex gap-2 max-md:hidden" role="group" aria-label="Pantalla">
                {PANTALLAS.map((p) => (
                  <Chip key={p.id} icon={p.icon} active={pantalla === p.id} onClick={() => setPantalla(p.id)}>
                    {p.label}
                  </Chip>
                ))}
              </div>
              <BrandSwatches value={brand} onPick={onPickBrand} size="sm" />
              {/* En móvil, «Abrir como página» se queda en un icono junto al botón de copiar. */}
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1 sm:flex-none">{copy}</div>
                <Link
                  href={fullHref}
                  // El diálogo se cierra antes de cambiar de página: su capa va en un portal y se quedaría encima.
                  onClick={() => onOpenChange(false)}
                  className="inline-flex shrink-0 items-center gap-2 rounded-control px-2 py-2 text-14 text-text-muted outline-none kp-hover:text-text kp-focus:outline-(length:--focus-w) kp-focus:outline-offset-2 kp-focus:outline-accent kp-focus:outline-solid"
                  data-ver-montada
                >
                  <Maximize2 aria-hidden className="kp-icon" />
                  <span className="max-sm:sr-only">Abrir como página</span>
                </Link>
              </div>
              <Dialog.Close asChild>
                <IconButton
                  icon={X}
                  label="Cerrar la vista previa"
                  variant="secundario"
                  className="shrink-0 max-xl:hidden"
                />
              </Dialog.Close>
            </div>
          </header>
          <div
            ref={medirHueco}
            className={cn("relative min-h-0 flex-1 overflow-hidden", size && "m-4 md:m-6")}
            data-pantalla={pantalla}
          >
            {/* El marco es siempre el mismo: al cambiar de pantalla no se recarga, solo cambia de ancho. */}
            <div
              className={cn(
                size
                  ? "absolute top-0 left-1/2 box-content origin-top overflow-hidden rounded-card border border-border"
                  : "size-full",
              )}
              style={
                size
                  ? { width: size.width, height: size.height, transform: `translateX(-50%) scale(${escala})` }
                  : undefined
              }
            >
              <PreviewFrame search={search} title="Vista previa de tu web" className="size-full" />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
