import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { WebAssembly } from "@/components/builder/web-assembly";
import { getAnimations } from "@/lib/content";
import { toGalleryItem } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Tu web en revisión · Kinetic Prompts",
  robots: { index: false, follow: false },
};

export default function RevisionVistaPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  const items = getAnimations()
    .filter((item) => !item.demo && ["IMPLEMENTADO", "VALIDADO"].includes(item.status))
    .map(toGalleryItem);
  return (
    <main>
      <WebAssembly items={items} review />
    </main>
  );
}
