import type { GalleryItem } from "@/components/catalog/types";
import { type BuilderSearch, DEFAULT_IDEA, findDirection, IDEA_LIMIT } from "@/lib/creative-directions";
import { desempaquetarWeb, leerWeb, WEB_PARAM } from "@/lib/web-guardada";

import { WebBuilder } from "./web-builder";

/**
 * Lee la web guardada (?web=…, al recargar o desde un enlace compartido) o, si no hay, la dirección conocida y el
 * texto literal que llegan de la portada. Las demás opciones siguen en el editor.
 */
export async function BuilderFromDirection({
  items,
  searchParams,
  review = false,
}: {
  items: GalleryItem[];
  searchParams: BuilderSearch;
  review?: boolean;
}) {
  const query = await searchParams;
  const raw = typeof query[WEB_PARAM] === "string" ? query[WEB_PARAM] : undefined;
  const saved = raw ? leerWeb(await desempaquetarWeb(raw), items) : null;
  const direction = saved ? undefined : findDirection(query.direccion);
  const text =
    typeof query.idea === "string" && query.idea.trim() ? query.idea.slice(0, IDEA_LIMIT) : DEFAULT_IDEA;
  return (
    <WebBuilder
      // Otra web (u otra dirección) es otro constructor: se monta de nuevo con su estado.
      key={
        saved && raw ? `web:${raw.length}:${raw.slice(-24)}` : direction ? `${direction.id}:${text}` : "libre"
      }
      items={items}
      review={review}
      initial={direction ? { direction, text } : undefined}
      saved={saved}
    />
  );
}
