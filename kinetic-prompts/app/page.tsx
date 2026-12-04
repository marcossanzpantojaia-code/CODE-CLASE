import { readFileSync } from "node:fs";
import { join } from "node:path";

import { Portada, type DatosPortada, type Destacado } from "@/components/portada/portada";
import { APARTADOS } from "@/lib/apartados";
import { getGalleryItems } from "@/lib/gallery";
import { getReel } from "@/lib/portada";
import { getPremiumWebs } from "@/lib/premium";

/** Webs premium destacadas: se abren en su vista previa completa. */
const WEBS: Omit<Destacado, "imagen" | "profundidad">[] = [
  {
    slug: "corvo",
    titulo: "Corvo",
    etiquetas: ["Web premium", "Automoción", "3D"],
    href: "/contenido/webs/corvo/preview/index.html",
    externo: true,
  },
  {
    slug: "basalto",
    titulo: "Basalto",
    etiquetas: ["Web premium", "Arquitectura", "Scroll"],
    href: "/contenido/webs/basalto/preview/index.html",
    externo: true,
  },
];

/** Piezas de la biblioteca destacadas (con su recorte y mapa de profundidad en public/app/portada). */
const PIEZAS = [
  "scene-flight-globe",
  "scene-city-rise",
  "object-light-seam",
  "hero-window-reveal",
  "scene-mobius-ribbon",
  "background-silk-aurora",
];

function leerTunel(): DatosPortada["tunel"] {
  const f = JSON.parse(
    readFileSync(join(process.cwd(), "public", "app", "portada", "tunel.json"), "utf8"),
  ) as {
    columnas: number;
    filas: number;
    total: number;
  };
  return { atlas: "/app/portada/tunel.webp", columnas: f.columnas, filas: f.filas, total: f.total };
}

export default function Home() {
  const items = getGalleryItems();
  const porSlug = new Map(items.map((item) => [item.slug, item]));
  const recursos = (slug: string) => ({
    imagen: `/app/portada/destacados/${slug}.webp`,
    profundidad: `/app/portada/destacados/${slug}-prof.webp`,
  });

  const destacados: Destacado[] = [
    ...WEBS.map((w) => ({ ...w, ...recursos(w.slug) })),
    ...PIEZAS.flatMap((slug) => {
      const item = porSlug.get(slug);
      if (!item) return [];
      return [
        {
          slug,
          titulo: item.title,
          etiquetas: ["Pieza verificada", item.categoryLabel],
          href: `/animaciones#${item.category}`,
          ...recursos(slug),
        },
      ];
    }),
  ];

  const datos: DatosPortada = {
    piezas: items.length,
    destacados,
    bobina: getReel(items),
    apartados: APARTADOS.map((a) => ({
      id: a.id,
      label: a.label,
      count: items.filter((item) => item.category === a.id).length,
    })),
    tunel: leerTunel(),
    portadasPremium: getPremiumWebs().map((w) => w.cover),
    builderHref: "/crear",
  };

  return <Portada datos={datos} />;
}
