"use client";

import { ArrowUpRight, Undo2 } from "lucide-react";
import { type CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { CREATIVE_DIRECTIONS, type CreativeDirection } from "@/lib/creative-directions";

export function DirectionPicker({
  selected,
  onApply,
  onUndo,
  canUndo,
}: {
  selected?: string;
  onApply: (direction: CreativeDirection) => void;
  onUndo: () => void;
  canUndo: boolean;
}) {
  return (
    <section
      id="direccion-visual"
      aria-labelledby="titulo-direccion"
      className="flex scroll-mt-(--builder-sticky-offset) flex-col gap-6 rounded-panel border border-border bg-surface p-4 md:p-6"
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-12 font-medium text-text-muted">UNA BASE PARA EXPLORAR</p>
          <h2 id="titulo-direccion" className="text-28">
            ¿Qué quieres transmitir?
          </h2>
          <p className="text-14 text-text-muted">
            Tres combinaciones de letra, color y movimiento. Tu texto se conserva.
          </p>
        </div>
        <Button variant="fantasma" icon={Undo2} onClick={onUndo} disabled={!canUndo}>
          Deshacer dirección
        </Button>
      </header>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="group" aria-label="Aplicar una dirección">
        {CREATIVE_DIRECTIONS.map((direction) => (
          <button
            key={direction.id}
            type="button"
            onClick={() => onApply(direction)}
            aria-label={`Aplicar dirección ${direction.label}`}
            className={cn(
              "group flex min-w-0 flex-col overflow-hidden rounded-card border text-left transition-colors duration-(--dur-hover) outline-none kp-hover:border-accent kp-focus:outline-2 kp-focus:outline-offset-2 kp-focus:outline-accent kp-focus:outline-solid kp-active:border-accent",
              selected === direction.id ? "border-accent" : "border-border",
            )}
          >
            <div
              data-pareja={direction.pair}
              className="kp-direction-swatch"
              style={
                {
                  "--idea-bg": direction.background,
                  "--idea-ink": direction.color,
                  "--idea-accent": direction.accent,
                } as CSSProperties
              }
              aria-hidden="true"
            >
              <span className="kp-swatch-shape" data-shape={direction.id} />
              <span className="kp-swatch-word">
                Tu
                <br />
                idea.
              </span>
              <ArrowUpRight className="relative size-6 self-start" />
            </div>
            <span className="flex grow flex-col gap-2 p-4">
              <span className="text-16 font-semibold">{direction.label}</span>
              <span className="text-12 text-text-muted">{direction.description}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="text-12 text-text-muted" role="status">
        {selected
          ? `Base de inspiración: ${CREATIVE_DIRECTIONS.find((item) => item.id === selected)?.label}. Todos sus ajustes siguen siendo editables.`
          : "Elige una dirección o empieza directamente con tu texto y tus propias piezas."}
      </p>
    </section>
  );
}
