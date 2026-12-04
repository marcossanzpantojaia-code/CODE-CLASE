import type { Metadata } from "next";
import { Suspense } from "react";
import { BuilderIntro } from "@/components/builder/builder-intro";
import { BuilderFromDirection } from "@/components/builder/builder-from-direction";
import { Ancla, Paso } from "@/components/site/paso";
import { SiteHeader } from "@/components/site/site-header";
import { getGalleryItems } from "@/lib/gallery";
import type { BuilderSearch } from "@/lib/creative-directions";

export const metadata: Metadata = {
  title: "Crea tu web · Kinetic Prompts",
  description: "Personaliza tu texto, combina efectos y copia el prompt de tu próxima web.",
};

export default function CrearPage({ searchParams }: { searchParams: BuilderSearch }) {
  const items = getGalleryItems();
  return (
    <>
      <Ancla>
        <SiteHeader count={items.length} />
      </Ancla>
      <Paso>
        <main className="mx-auto flex max-w-page flex-col gap-8 px-4 pt-8 pb-24 md:px-6">
          <BuilderIntro />
          <Suspense fallback={<p role="status">Preparando tu estudio…</p>}>
            <BuilderFromDirection items={items} searchParams={searchParams} />
          </Suspense>
        </main>
      </Paso>
    </>
  );
}
