"use client";

import { Check } from "lucide-react";

import { Icon } from "@/components/ui/icon";
import { focusRing, pressState, stateTransition } from "@/components/ui/styles";
import { Tooltip } from "@/components/ui/tooltip";
import { BRAND_COLORS } from "@/lib/brand-colors";
import { cn } from "@/lib/cn";
import { relativeLuminance } from "@/lib/contrast";

/**
 * El color de marca con un botón: un clic y se aplica a todas las piezas. El color de cada muestra es
 * contenido del usuario (va en style), no un color de la interfaz.
 */
export function BrandSwatches({
  value,
  onPick,
  label = "Color de tu marca",
  size = "md",
}: {
  value: string;
  onPick: (hex: string) => void;
  label?: string;
  /** «sm» (32 px) para la barra de la vista previa, donde tienen que caber en una fila en móvil. */
  size?: "md" | "sm";
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2" data-muestras-marca>
      {BRAND_COLORS.map((c) => {
        const on = value.toLowerCase() === c.hex;
        return (
          <Tooltip key={c.hex} content={c.name}>
            <button
              type="button"
              aria-label={c.name}
              aria-pressed={on}
              onClick={() => onPick(c.hex)}
              className={cn(
                "grid place-items-center rounded-control border border-border outline-none",
                size === "sm" ? "size-8" : "size-10",
                // La marca de elegido, oscura o clara según la muestra.
                relativeLuminance(c.hex) > 0.35 ? "text-bg" : "text-text",
                "kp-hover:border-border-strong",
                on && "border-text",
                stateTransition,
                pressState,
                focusRing,
              )}
              style={{ backgroundColor: c.hex }}
              data-color={c.hex}
            >
              {on ? <Icon icon={Check} /> : null}
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
}
