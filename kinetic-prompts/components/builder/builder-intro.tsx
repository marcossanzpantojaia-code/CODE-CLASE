import { Check, Layers, Type, WandSparkles } from "lucide-react";

import { Lineas } from "@/components/site/lineas";
import { mov } from "@/components/site/movimiento";
import { Icon } from "@/components/ui/icon";

const ROUTE = [
  { icon: Type, title: "Dale tu voz", text: "Tu texto y una estética que encaje contigo." },
  { icon: Layers, title: "Encuentra tu movimiento", text: "Combina efectos y mira cómo funcionan juntos." },
  { icon: Check, title: "Llévatelo en un prompt", text: "Cópialo y crea tu web con tu IA." },
];

export function BuilderIntro({ reviewCount }: { reviewCount?: number }) {
  return (
    <header className="grid items-center gap-8 py-4 md:py-8 lg:grid-cols-2 lg:gap-12">
      <div className="flex flex-col items-start gap-6">
        <p
          className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-12 font-medium text-text-muted"
          {...mov("sube")}
        >
          <Icon icon={WandSparkles} className="size-4 text-accent" /> Tu estudio creativo
        </p>
        <h1 className="text-40 md:text-64" {...mov("lineas", 1)}>
          <Lineas
            lineas={[
              "Una web que se",
              <span key="acento" className="text-accent">
                siente tuya.
              </span>,
            ]}
          />
        </h1>
        <p className="max-w-measure text-16 text-text-muted md:text-20" {...mov("sube", 3)}>
          Ponle palabras, elige su movimiento y convierte tu idea en un prompt listo para construir.
        </p>
        {reviewCount !== undefined ? (
          <p className="text-12 text-text-muted">
            Vista de revisión · {reviewCount} piezas IMPLEMENTADO, pendientes de Claude.
          </p>
        ) : null}
      </div>
      <div
        className="flex flex-col gap-6 rounded-panel bg-stage p-6 text-on-stage md:p-8"
        {...mov("sube", 2)}
      >
        <p className="text-12 font-medium tracking-normal text-stage-muted uppercase">
          De la idea a tu próxima web
        </p>
        {ROUTE.map((step, i) => (
          <div key={step.title} className="flex items-start gap-4" {...mov("desliza", 4 + i)}>
            <span className="grid size-10 shrink-0 place-items-center rounded-control border border-stage-muted">
              <Icon icon={step.icon} />
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-16 font-medium">{step.title}</p>
              <p className="text-14 text-stage-muted">{step.text}</p>
            </div>
          </div>
        ))}
      </div>
    </header>
  );
}
