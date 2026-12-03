/** Datos de la portada (bobina de piezas y caminos), leídos de content/portada.json en el servidor. */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { GalleryItem } from "@/components/catalog/types";

export type ReelClip = {
  slug: string;
  title: string;
  categoryLabel: string;
  video: string;
  videoMp4?: string;
  poster?: string;
};

export type Camino = {
  id: string;
  numero: string;
  titulo: string;
  texto: string;
  href: string;
  /** Ruta sin extensión: se sirven `<imagen>.webp` (1536 px) y `<imagen>-900.webp`. */
  imagen: string;
  etiqueta?: string;
};

type Portada = { bobina: string[]; caminos: Camino[] };

function readPortada(): Portada {
  const raw = JSON.parse(readFileSync(join(process.cwd(), "content", "portada.json"), "utf8")) as Portada;
  if (!Array.isArray(raw.bobina) || !Array.isArray(raw.caminos)) throw new Error("content/portada.json no es válido");
  return raw;
}

/** Piezas de la bobina en el orden de content/portada.json; solo las publicadas que tienen vídeo. */
export function getReel(items: GalleryItem[]): ReelClip[] {
  const bySlug = new Map(items.map((item) => [item.slug, item]));
  return readPortada()
    .bobina.map((slug) => bySlug.get(slug))
    .filter((item): item is GalleryItem & { video: string } => Boolean(item?.video))
    .map((item) => ({
      slug: item.slug,
      title: item.title,
      categoryLabel: item.categoryLabel,
      video: item.video,
      ...(item.videoMp4 ? { videoMp4: item.videoMp4 } : {}),
      ...(item.poster ? { poster: item.poster } : {}),
    }));
}

export function getCaminos(): Camino[] {
  return readPortada().caminos;
}
