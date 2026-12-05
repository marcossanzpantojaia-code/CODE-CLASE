"use client";

import { useRef, useState } from "react";
import { Search } from "lucide-react";

import { ApartadoIcon } from "@/components/site/apartado-icon";
import { mov } from "@/components/site/movimiento";
import { useRecolocar } from "@/components/site/recolocar";
import { Chip } from "@/components/ui/chip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/ui/icon";
import { APARTADOS } from "@/lib/apartados";

import { EffectTile } from "./effect-tile";
import type { GalleryItem } from "./types";

const LEVELS = [
  { value: 1, label: "Básico" },
  { value: 2, label: "Intermedio" },
  { value: 3, label: "Avanzado" },
] as const;

const grid = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3";

/**
 * Galería por apartados numerados, con filtro de nivel. Los apartados vacíos salen como «Próximamente».
 * Movimiento (styles/movimiento.css): las cabeceras trazan su raya y las tarjetas entran escalonadas; al
 * filtrar, las que siguen se recolocan deslizándose y las nuevas suben.
 */
export function AnimationsGallery({ items }: { items: GalleryItem[] }) {
  const [apartado, setApartado] = useState<string | null>(null);
  const [nivel, setNivel] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("es");
  const query = normalize(search.trim());
  const matches = items.filter(
    (item) =>
      (nivel === null || item.level === nivel) &&
      normalize(`${item.title} ${item.summary} ${item.tech.join(" ")}`).includes(query),
  );

  const withItems = APARTADOS.filter((a) => items.some((i) => i.category === a.id));
  const upcoming = APARTADOS.filter((a) => !items.some((i) => i.category === a.id));
  const levels = LEVELS.filter((l) => items.some((i) => i.level === l.value));
  const shown = withItems.filter(
    (a) => (apartado === null || a.id === apartado) && matches.some((item) => item.category === a.id),
  );
  const resultCount = matches.filter((item) => apartado === null || item.category === apartado).length;
  const termino = search.trim();
  // Sin resultados: tres apartados para seguir, los que más efectos tienen (salvo el que ya está elegido).
  const sugeridos = withItems
    .filter((a) => a.id !== apartado)
    .map((a) => ({ ...a, total: items.filter((i) => i.category === a.id).length }))
    .sort((x, y) => y.total - x.total)
    .slice(0, 3);
  const galeria = useRef<HTMLDivElement>(null);
  const medir = useRecolocar(galeria, `${apartado}|${nivel}|${query}`);
  /** Cada cambio de filtro mide antes dónde está cada pieza, para que se recoloque deslizándose. */
  const filtrar = (cambio: () => void) => {
    medir();
    cambio();
  };

  return (
    <div ref={galeria} className="flex flex-col gap-12">
      <div
        className="flex flex-col gap-4 rounded-panel border border-border bg-surface p-4 md:p-6"
        {...mov("sube", 5)}
      >
        <Input
          label="Buscar efectos"
          value={search}
          onChange={(event) => filtrar(() => setSearch(event.target.value))}
          placeholder="Texto, partículas, cortina…"
          start={<Icon icon={Search} />}
        />
        <div className="kp-effect-rail flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Apartado">
          <Chip active={apartado === null} onClick={() => filtrar(() => setApartado(null))}>
            Todos ({items.length})
          </Chip>
          {withItems.map((a) => (
            <Chip
              key={a.id}
              active={apartado === a.id}
              onClick={() => filtrar(() => setApartado(apartado === a.id ? null : a.id))}
            >
              {a.label} ({items.filter((i) => i.category === a.id).length})
            </Chip>
          ))}
        </div>
        {levels.length > 1 ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Nivel">
            <Chip active={nivel === null} onClick={() => filtrar(() => setNivel(null))}>
              Todos los niveles
            </Chip>
            {levels.map((l) => (
              <Chip
                key={l.value}
                active={nivel === l.value}
                onClick={() => filtrar(() => setNivel(nivel === l.value ? null : l.value))}
              >
                {l.label}
              </Chip>
            ))}
          </div>
        ) : null}
      </div>
      <p className="text-14 text-text-muted" aria-live="polite">
        {resultCount} {resultCount === 1 ? "efecto para explorar" : "efectos para explorar"}
      </p>

      {items.length > 0 && resultCount === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-panel border border-border bg-surface p-8">
          <h2 className="max-w-full text-28 break-words">
            {termino ? `Todavía no encontramos «${termino}».` : "Todavía no encontramos ese movimiento."}
          </h2>
          <p className="text-16 text-text-muted">
            Prueba con otro nombre, una técnica o un nivel distinto, o empieza por uno de estos apartados:
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Apartados sugeridos">
            {sugeridos.map((a) => (
              <Button
                key={a.id}
                variant="secundario"
                onClick={() =>
                  filtrar(() => {
                    setSearch("");
                    setNivel(null);
                    setApartado(a.id);
                  })
                }
              >
                <ApartadoIcon id={a.id} className="text-text-muted" />
                {a.label} ({a.total})
              </Button>
            ))}
          </div>
          <Button
            variant="fantasma"
            onClick={() =>
              filtrar(() => {
                setSearch("");
                setNivel(null);
                setApartado(null);
              })
            }
          >
            Ver todos los efectos
          </Button>
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="flex flex-col gap-2 rounded-card border border-border bg-surface p-6">
          <p className="text-16 font-medium">Todavía no hay animaciones publicadas</p>
          <p className="text-14 text-text-muted">Cada efecto aparece aquí en cuanto pasa la validación.</p>
        </div>
      ) : null}

      {shown.map((a) => {
        const number = String(APARTADOS.findIndex((x) => x.id === a.id) + 1).padStart(2, "0");
        const visible = matches.filter((i) => i.category === a.id);
        return (
          <section
            key={a.id}
            id={a.id}
            aria-labelledby={`apartado-${a.id}`}
            className="flex scroll-mt-24 flex-col gap-6"
          >
            <header
              className="flex flex-col gap-3 pt-6 md:flex-row md:items-end md:justify-between"
              data-recolocar={`apartado-${a.id}`}
              {...mov("filo")}
            >
              <div className="flex items-start gap-4">
                <span className="font-mono text-14 text-text-muted">{number}</span>
                <div className="flex flex-col gap-1">
                  <h2 id={`apartado-${a.id}`} className="flex items-center gap-3 text-28">
                    <ApartadoIcon id={a.id} className="text-text-muted" />
                    {a.label}
                  </h2>
                  <p className="text-14 text-text-muted">{a.description}</p>
                </div>
              </div>
              <span className="font-mono text-12 text-text-muted">
                {visible.length} {visible.length === 1 ? "efecto" : "efectos"}
              </span>
            </header>
            {visible.length === 0 ? (
              <p className="text-14 text-text-muted">No hay efectos de ese nivel en este apartado todavía.</p>
            ) : (
              <ul className={grid} data-galeria>
                {visible.map((item, i) => (
                  <li key={item.slug} data-recolocar={item.slug} {...mov("sube", i)}>
                    <EffectTile item={item} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}

      {upcoming.length && apartado === null ? (
        <section aria-labelledby="proximamente" className="flex flex-col gap-6 pt-6" {...mov("filo")}>
          <div className="flex flex-col gap-1">
            <h2 id="proximamente" className="text-28">
              Próximamente
            </h2>
            <p className="text-14 text-text-muted">
              Apartados en preparación. Cada efecto se construye desde una ficha de la biblioteca y se valida
              antes de aparecer aquí.
            </p>
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((a, i) => (
              <li
                key={a.id}
                id={a.id}
                className="flex scroll-mt-24 items-start gap-3 rounded-card border border-dashed border-border p-4"
                {...mov("sube", i)}
              >
                <ApartadoIcon id={a.id} className="mt-1 text-text-muted" />
                <div className="flex flex-col gap-1">
                  <p className="text-16 font-medium">{a.label}</p>
                  <p className="text-14 text-text-muted">{a.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
