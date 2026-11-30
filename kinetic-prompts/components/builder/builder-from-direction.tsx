import type { GalleryItem } from "@/components/catalog/types";
import { type BuilderSearch, DEFAULT_IDEA, findDirection, IDEA_LIMIT } from "@/lib/creative-directions";

import { WebBuilder } from "./web-builder";

/** Lee únicamente la dirección conocida y texto literal. Las demás opciones siguen en el editor. */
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
  const direction = findDirection(query.direccion);
  const text =
    typeof query.idea === "string" && query.idea.trim() ? query.idea.slice(0, IDEA_LIMIT) : DEFAULT_IDEA;
  return (
    <WebBuilder
      key={direction ? `${direction.id}:${text}` : "libre"}
      items={items}
      review={review}
      initial={direction ? { direction, text } : undefined}
    />
  );
}
