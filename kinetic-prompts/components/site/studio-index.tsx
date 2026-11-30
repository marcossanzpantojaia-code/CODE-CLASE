import { ArrowDown, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

/** Portada editorial, adaptada a la captura aportada por el dueño y a las tareas de Kinetic. */
export function StudioIndex({ builderHref }: { builderHref: string }) {
  return (
    <section aria-labelledby="portada" className="kp-home-hero">
      <div className="kp-home-topline">
        <span className="kp-home-signature">KINETIC PROMPTS</span>
        <Link href={builderHref} className="kp-home-quiet-link">
          IR AL ESTUDIO <Icon icon={ArrowUpRight} className="size-4" />
        </Link>
      </div>
      <div className="kp-home-hero-content">
        <p className="kp-home-eyebrow">MENOS CÓDIGO. MÁS CARÁCTER.</p>
        <h1 id="portada" className="kp-home-title">
          KINETIC <br />
          <span>PROMPTS.</span>
        </h1>
        <p className="kp-home-description">
          Tu próxima web empieza con una idea.
          <br />
          <strong>Elige. Combina. Hazla tuya.</strong>
        </p>
        <p className="kp-home-explanation">
          Personaliza textos, fondos y transiciones. Copia un único prompt para construir tu web con tu IA.
        </p>
        <Button asChild size="lg" className="kp-home-primary">
          <Link href={builderHref}>
            Crear mi web <Icon icon={ArrowUpRight} />
          </Link>
        </Button>
      </div>
      <a href="#explorar" className="kp-home-discover">
        <Icon icon={ArrowDown} />
        <span>EXPLORA LAS POSIBILIDADES</span>
      </a>
    </section>
  );
}
