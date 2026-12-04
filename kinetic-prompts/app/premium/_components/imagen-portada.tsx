"use client";

/**
 * Imagen de portada de una web premium. Es un componente cliente a propósito: React emite una pista de precarga
 * (`<link rel="preload" as="image">`) por cada `<img>` de un Server Component que no lleve `loading="lazy"` ni
 * `fetchPriority="low"`, y esa pista viaja en el payload RSC también cuando Next solo precarga /premium desde otra
 * página. Allí nadie usaba la imagen y Chrome avisaba («preloaded using link preload but not used within a few
 * seconds»). Pintada desde el cliente, el payload ya no lleva la pista. En la carga directa de /premium, la
 * respuesta del servidor sigue precargando la portada (cabecera Link), así que su LCP no cambia. Inicio calienta
 * estas portadas por su cuenta antes de ir a Premium (components/site/calentar.ts).
 */
export function ImagenPortada({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={900} height={600} decoding="async" className="kp-p-respaldo" />;
}
