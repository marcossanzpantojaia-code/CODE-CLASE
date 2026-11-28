"use client";

import { Maximize2, X } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { type ReactNode, useRef } from "react";

import { IconButton } from "@/components/ui/icon-button";

import { BrandSwatches } from "./brand-swatches";
import { PreviewFrame } from "./live-preview";

/**
 * La vista previa de la web a pantalla completa, dentro del constructor: no se sale de la página ni se
 * pierde lo elegido. Arriba, los botones de color (se ve el cambio al momento) y el botón de copiar.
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
          <div className="min-h-0 flex-1">
            <PreviewFrame search={search} title="Vista previa de tu web" className="size-full" />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
