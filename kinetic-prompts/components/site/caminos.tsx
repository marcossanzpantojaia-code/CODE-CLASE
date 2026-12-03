import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import type { Camino } from "@/lib/portada";
import type { PremiumWeb } from "@/lib/premium";

/** Los tres caminos de la portada, con sus imágenes de estudio (APP-1, APP-2 y APP-3). */
export function Caminos({ caminos, builderHref = "/crear" }: { caminos: Camino[]; builderHref?: string }) {
  return (
    <section className="kp-caminos" aria-labelledby="caminos-t">
      <div className="kp-section-head">
        <p className="kp-section-eyebrow">Tres formas de empezar</p>
        <h2 id="caminos-t" className="kp-section-title">
          Elige tu camino.
        </h2>
      </div>
      <ul className="kp-caminos-grid">
        {caminos.map((camino) => (
          <li key={camino.id} className={`kp-camino is-${camino.id}`}>
            <Link href={camino.id === "crear" ? builderHref : camino.href} className="kp-camino-link">
              {/* Imagen de estudio con aire a la izquierda para el texto. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${camino.imagen}.webp`}
                srcSet={`${camino.imagen}-900.webp 900w, ${camino.imagen}.webp 1536w`}
                sizes="(max-width: 767px) 92vw, (max-width: 1279px) 50vw, 46vw"
                width={1536}
                height={1024}
                alt=""
                loading="lazy"
                decoding="async"
              />
              <span className="kp-camino-text">
                <span className="kp-camino-num">{camino.numero}</span>
                <span className="kp-camino-title">
                  {camino.titulo}
                  {camino.etiqueta ? <span className="kp-camino-tag">{camino.etiqueta}</span> : null}
                </span>
                <span className="kp-camino-desc">{camino.texto}</span>
                <span className="kp-camino-go">
                  Entrar <Icon icon={ArrowUpRight} className="size-4" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Vitrina oscura con las webs premium (el único tramo oscuro de la app). */
export function Vitrina({ webs, heading = "h2" }: { webs: PremiumWeb[]; heading?: "h1" | "h2" }) {
  const Heading = heading;
  return (
    <section className="kp-vitrina" aria-labelledby="vitrina-t">
      <div className="kp-vitrina-head">
        <p className="kp-vitrina-eyebrow">Premium · incluidas en la suscripción</p>
        <Heading id="vitrina-t" className="kp-vitrina-title">
          Webs completas, de nivel cine.
        </Heading>
        <p className="kp-vitrina-lead">
          Personalízalas eligiendo letra, colores, fondos y transiciones. Sin prompts y sin tocar código: cada
          opción está verificada antes de ofrecerse.
        </p>
      </div>
      <ul className="kp-vitrina-grid">
        {webs.map((web) => (
          <li key={web.slug} className="kp-vitrina-card">
            <div className="kp-vitrina-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={web.cover} alt="" width={900} height={600} loading="lazy" decoding="async" />
            </div>
            <div className="kp-vitrina-body">
              <h3 className="kp-vitrina-name">{web.title}</h3>
              <p className="kp-vitrina-summary">{web.summary}</p>
              <ul className="kp-vitrina-acts" aria-label="Transiciones propias">
                {web.acts.map((act) => (
                  <li key={act}>{act}</li>
                ))}
              </ul>
              <p className="kp-vitrina-meta">
                {web.pages.length} páginas{web.configurable ? " · personalizable sin prompts" : ""}
              </p>
              <a className="kp-vitrina-link" href={web.demo} target="_blank" rel="noopener">
                Ver la web en vivo <Icon icon={ArrowUpRight} className="size-4" />
                <span className="sr-only">(se abre en una pestaña nueva)</span>
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
