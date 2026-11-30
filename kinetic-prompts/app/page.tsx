import { ArrowUpRight, ClipboardCopy, MousePointerClick, SlidersHorizontal } from "lucide-react";
import Link from "next/link";

import { EffectTile } from "@/components/catalog/effect-tile";
import { StudioIndex } from "@/components/site/studio-index";
import { HomeSidebar } from "@/components/site/home-sidebar";
import { CreativePlayground } from "@/components/site/creative-playground";
import { SpotlightPreview } from "@/components/site/spotlight-preview";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { knowledgeCount } from "@/lib/content";
import { getGalleryItems } from "@/lib/gallery";

const STEPS = [
  {
    icon: MousePointerClick,
    title: "Encuentra ese efecto",
    text: "Explora las demos y quédate con el movimiento que encaja con tu idea.",
  },
  {
    icon: SlidersHorizontal,
    title: "Hazlo tuyo",
    text: "Cambia colores, textos y tiempos. Mira el resultado antes de decidir.",
  },
  {
    icon: ClipboardCopy,
    title: "Copia y empieza a crear",
    text: "Lleva el prompt a tu IA dentro de tu proyecto y construye tu web.",
  },
];

export default function Home() {
  const items = getGalleryItems();
  const builderHref = "/crear";
  const spotlight = items.find((item) => item.slug === "background-light-waves") ?? items[0];
  return (
    <div className="kp-home-shell">
      <HomeSidebar
        builderHref={builderHref}
        knowledge={knowledgeCount()}
        available={[...new Set(items.map((item) => item.category))]}
      />
      <main id="contenido" className="kp-home-main">
        <StudioIndex builderHref={builderHref} />

        <section
          id="explorar"
          className="grid scroll-mt-24 items-center gap-8 border-t border-border pt-12 lg:gap-12 xl:grid-cols-2"
          aria-labelledby="caracter"
        >
          <div className="flex flex-col items-start gap-6">
            <p className="text-12 font-medium text-text-muted">UNA IDEA, MUCHAS POSIBILIDADES</p>
            <h2 id="caracter" className="text-40 md:text-64">
              Encuentra
              <br />
              tu carácter.
            </h2>
            <p className="text-16 text-text-muted md:text-20">
              Las mismas palabras pueden sentirse de mil formas. Escribe las tuyas y encuentra una dirección
              que encaje contigo.
            </p>
            <div className="flex flex-wrap gap-6 border-t border-border pt-6 text-14 text-text-muted">
              <span>
                <strong className="text-text">{items.length}</strong> efectos publicados
              </span>
              <span>
                <strong className="text-text">{knowledgeCount()}</strong> fichas de conocimiento
              </span>
            </div>
          </div>
          <CreativePlayground builderHref={builderHref} />
        </section>

        {spotlight ? (
          <section
            className="grid items-center gap-8 lg:gap-12 xl:grid-cols-2"
            aria-labelledby="detalle-movimiento"
          >
            <div className="flex flex-col items-start gap-6">
              <p className="text-12 font-medium tracking-normal text-text-muted">
                02 / EL DETALLE QUE CAMBIA TODO
              </p>
              <h2 id="detalle-movimiento" className="text-40 md:text-64">
                No solo se ve.
                <br />
                Se siente.
              </h2>
              <p className="text-16 text-text-muted md:text-20">
                Una entrada que sorprende. Un fondo que respira. Un texto que encuentra su ritmo. Prueba el
                movimiento antes de llevártelo a tu web.
              </p>
              <Button asChild variant="secundario">
                <Link href="/animaciones">
                  Encontrar mi efecto <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <SpotlightPreview item={spotlight} />
          </section>
        ) : null}

        {items.length ? (
          <section className="flex flex-col gap-6" aria-labelledby="novedades">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-3">
                <p className="text-12 font-medium tracking-normal text-accent uppercase">
                  El movimiento cambia todo
                </p>
                <h2 id="novedades" className="text-28 md:text-40">
                  Una idea para cada estilo.
                </h2>
              </div>
              <Button asChild variant="secundario">
                <Link href="/animaciones">Ver la biblioteca</Link>
              </Button>
            </div>
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-2">
              {items.slice(0, 6).map((item) => (
                <li key={item.slug}>
                  <EffectTile item={item} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section
          id="como-funciona"
          aria-labelledby="como-funciona-t"
          className="flex scroll-mt-24 flex-col gap-8"
        >
          <div className="flex flex-col gap-3">
            <p className="text-12 font-medium tracking-normal text-accent uppercase">Así de sencillo</p>
            <h2 id="como-funciona-t" className="text-28 md:text-40">
              De «me gusta» a «es mi web».
            </h2>
          </div>
          <ol className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <li
                key={step.title}
                className="flex flex-col gap-4 rounded-panel border border-border bg-surface p-6 md:p-8"
              >
                <span className="grid size-12 place-items-center rounded-card bg-accent-soft text-accent">
                  <Icon icon={step.icon} />
                </span>
                <h3 className="text-20">{step.title}</h3>
                <p className="text-14 text-text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col items-start justify-between gap-6 rounded-panel bg-stage p-8 text-on-stage md:flex-row md:items-center md:p-12">
          <div className="flex flex-col gap-3">
            <h2 className="text-28 md:text-40">Tu idea merece una gran web.</h2>
            <p className="text-16 text-stage-muted">Elige las piezas. El prompt las reúne por ti.</p>
          </div>
          <Button asChild size="lg">
            <Link href={builderHref}>Empezar a crear</Link>
          </Button>
        </section>
      </main>
    </div>
  );
}
