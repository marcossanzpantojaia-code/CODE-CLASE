import { X } from "lucide-react";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

/**
 * Marca de elección del constructor (pedida por el dueño): un cuadrado en la esquina, vacío si la pieza no está
 * elegida y relleno con una cruz si lo está. Es decorativa: la elección real es el radio de su tarjeta (una por
 * apartado), que es lo que leen el teclado y los lectores de pantalla.
 */
export function SelectionMark({ checked, className }: { checked: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-marca-seleccion={checked ? "elegida" : "vacia"}
      className={cn(
        "grid size-8 shrink-0 place-items-center border-2 transition-colors duration-(--dur-hover) ease-kp",
        checked ? "border-accent bg-accent text-on-accent" : "border-border-strong bg-surface",
        className,
      )}
    >
      {checked ? <Icon icon={X} /> : null}
    </span>
  );
}
