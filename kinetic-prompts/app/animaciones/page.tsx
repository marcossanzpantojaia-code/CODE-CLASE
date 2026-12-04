import type { Metadata } from "next";
import Link from "next/link";
import { AnimationsGallery } from "@/components/catalog/animations-gallery";
import { Cifra } from "@/components/site/cifra";
import { Lineas } from "@/components/site/lineas";
import { mov } from "@/components/site/movimiento";
import { Ancla, Paso } from "@/components/site/paso";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/ui/button";
import { getGalleryItems } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Animaciones · Kinetic Prompts",
  description: "Encuentra un movimiento, personalízalo y copia su prompt.",
};

export default function AnimacionesPage() {
  const items = getGalleryItems();
  const builderHref = "/crear";
  return (
    <>
      <Ancla>
        <SiteHeader count={items.length} />
      </Ancla>
      <Paso>
        <main className="mx-auto flex max-w-page flex-col gap-8 px-4 pt-12 pb-24 md:px-6">
          <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-4">
              <p className="text-12 font-medium tracking-normal text-accent uppercase" {...mov("sube")}>
                La biblioteca de movimiento
              </p>
              <h1 className="text-40 md:text-64" {...mov("lineas", 1)}>
                <Lineas lineas={["Encuentra tu próximo", "«así lo quiero»."]} />
              </h1>
              <p className="text-16 text-text-muted md:text-20" {...mov("sube", 3)}>
                Explora <Cifra valor={items.length} i={3} /> efectos, prueba sus opciones y llévate el prompt
                a tu proyecto.
              </p>
            </div>
            <div {...mov("sube", 4)}>
              <Button asChild size="lg" variant="secundario">
                <Link href={builderHref}>Combinar en mi web</Link>
              </Button>
            </div>
          </header>
          <AnimationsGallery items={items} />
        </main>
      </Paso>
    </>
  );
}
