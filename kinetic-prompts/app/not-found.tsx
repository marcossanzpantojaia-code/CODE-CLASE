import type { Metadata } from "next";
import Link from "next/link";
import { mov } from "@/components/site/movimiento";
import { Ancla, Paso } from "@/components/site/paso";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/ui/button";
import { getGalleryItems } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Página no encontrada · Kinetic Prompts",
};

/**
 * Para las direcciones que no existen y para `notFound()`. Sin este archivo, Next enseña su página en inglés y sin
 * ningún enlace de vuelta. Next lo envía con todas las rutas: va sin componentes de cliente propios.
 */
export default function NoEncontrada() {
  const items = getGalleryItems();
  return (
    <>
      <Ancla>
        <SiteHeader count={items.length} />
      </Ancla>
      <Paso>
        <main className="mx-auto flex max-w-page flex-col gap-8 px-4 pt-12 pb-24 md:px-6">
          <div className="flex max-w-measure flex-col gap-4">
            <p className="text-12 font-medium tracking-normal text-accent uppercase" {...mov("sube")}>
              Error 404
            </p>
            <h1 className="text-40 md:text-64" {...mov("sube", 1)}>
              Esta página no existe.
            </h1>
            <p className="text-16 text-text-muted md:text-20" {...mov("sube", 2)}>
              Puede que el enlace esté mal escrito o que la página ya no esté aquí. Sigue por uno de estos
              caminos:
            </p>
          </div>
          <div className="flex flex-wrap gap-3" {...mov("sube", 3)}>
            <Button asChild size="lg">
              <Link href="/">Ir a Inicio</Link>
            </Button>
            <Button asChild size="lg" variant="secundario">
              <Link href="/animaciones">Ver la biblioteca</Link>
            </Button>
            <Button asChild size="lg" variant="secundario">
              <Link href="/crear">Crear mi web</Link>
            </Button>
          </div>
        </main>
      </Paso>
    </>
  );
}
