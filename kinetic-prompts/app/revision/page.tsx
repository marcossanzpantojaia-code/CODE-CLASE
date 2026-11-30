import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { BuilderFromDirection } from "@/components/builder/builder-from-direction";
import { BuilderIntro } from "@/components/builder/builder-intro";
import { SiteHeader } from "@/components/site/site-header";
import { getAnimations } from "@/lib/content";
import { getGalleryItems, toGalleryItem } from "@/lib/gallery";
import type { BuilderSearch } from "@/lib/creative-directions";

export const metadata: Metadata = {
  title: "Vista previa de la aplicación · Kinetic Prompts",
  robots: { index: false, follow: false },
};

export default function RevisionPage({ searchParams }: { searchParams: BuilderSearch }) {
  if (process.env.NODE_ENV !== "development") notFound();
  const published = getGalleryItems();
  const pending = getAnimations().filter((item) => item.status === "IMPLEMENTADO" && !item.demo);
  return (
    <>
      <SiteHeader count={published.length} />
      <main className="mx-auto flex max-w-page flex-col gap-8 px-4 pt-8 pb-24 md:px-6">
        <BuilderIntro reviewCount={pending.length} />
        <Suspense fallback={<p role="status">Preparando tu estudio…</p>}>
          <BuilderFromDirection
            items={[...pending.map(toGalleryItem), ...published]}
            searchParams={searchParams}
            review
          />
        </Suspense>
      </main>
    </>
  );
}
