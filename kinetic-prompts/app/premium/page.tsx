import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Cabecera } from "@/components/portada/cabecera";
import { Cifra } from "@/components/site/cifra";
import { Lineas } from "@/components/site/lineas";
import { mov } from "@/components/site/movimiento";
import { Ancla, Paso } from "@/components/site/paso";
import { Icon } from "@/components/ui/icon";
import { getPremiumWebs } from "@/lib/premium";

export const metadata: Metadata = {
  title: "Premium · Kinetic Prompts",
  description: "Webs completas de nivel cine, personalizables eligiendo opciones, con una sola suscripción.",
};

/**
 * Premium: las webs completas del catálogo. Se personalizan eligiendo opciones (sin prompts) y todas
 * entran en una sola suscripción. El pago todavía no está activo: la página lo dice tal cual.
 * Movimiento: el titular sube línea a línea, cada portada se descubre tras un telón y la banda de la
 * suscripción sube al llegar (styles/movimiento.css).
 */
export default function PremiumPage() {
  const webs = getPremiumWebs();
  return (
    <div className="kp-p" data-escena-estado="estatica">
      <Ancla>
        <Cabecera actual="premium" />
      </Ancla>
      <Paso>
        <main id="contenido" className="kp-pr">
          <header className="kp-pr-cabeza">
            <p className="kp-p-cierre-sub" {...mov("sube")}>
              Premium · <Cifra valor={webs.length} /> webs completas
            </p>
            <h1 className="kp-p-titulo" {...mov("lineas", 1)}>
              <Lineas lineas={["Todas las webs premium,", "una suscripción."]} />
            </h1>
            <p className="kp-pr-entrada" {...mov("sube", 3)}>
              Webs enteras, con sus transiciones propias. Las haces tuyas eligiendo letra, colores, fondos y
              transiciones: sin prompts y sin tocar código. Cada opción se verifica antes de ofrecerse.
            </p>
          </header>

          <ul className="kp-p-rejilla">
            {webs.map((web, i) => (
              <li key={web.slug} className="kp-p-tarjeta" {...mov("sube", 4 + i)}>
                <a href={web.demo} target="_blank" rel="noopener" className="kp-p-tarjeta-enlace">
                  <span className="kp-p-tarjeta-imagen" {...mov("telon", 4 + i)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={web.cover}
                      alt=""
                      width={900}
                      height={600}
                      decoding="async"
                      className="kp-p-respaldo"
                    />
                  </span>
                  <span className="kp-p-tarjeta-etiquetas">{web.acts.join(" • ")}</span>
                  <span className="kp-p-tarjeta-nombre">
                    <Icon icon={ArrowRight} className="kp-p-tarjeta-flecha" />
                    <span>{web.title}</span>
                    <span className="sr-only">(se abre en una pestaña nueva)</span>
                  </span>
                  <span className="kp-pr-resumen">{web.summary}</span>
                  <span className="kp-pr-meta">
                    {web.pages.length} páginas{web.configurable ? " · personalizable sin prompts" : ""}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <section className="kp-pr-suscripcion" aria-labelledby="suscripcion-t" {...mov("sube")}>
            <div>
              <h2 id="suscripcion-t" className="kp-pr-suscripcion-titulo" {...mov("lineas", 1)}>
                <Lineas lineas={["Una suscripción", "para todas."]} />
              </h2>
              <p className="kp-pr-suscripcion-texto" {...mov("sube", 3)}>
                El pago todavía no está activo. Mientras tanto puedes recorrer cada web en vivo y montar la
                tuya con las piezas gratuitas de la biblioteca.
              </p>
            </div>
            <div className="kp-pr-acciones" {...mov("sube", 4)}>
              <Link href="/crear" className="kp-p-pildora">
                <span className="kp-p-pildora-punto" aria-hidden="true" />
                Crear mi web
                <Icon icon={ArrowRight} className="size-4" />
              </Link>
              <Link href="/animaciones" className="kp-pr-enlace">
                Ver la biblioteca <Icon icon={ArrowUpRight} className="size-4" />
              </Link>
            </div>
          </section>
        </main>
      </Paso>
    </div>
  );
}
