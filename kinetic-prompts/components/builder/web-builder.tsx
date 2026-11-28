"use client";

import { Contrast, Eye } from "lucide-react";
import { useState } from "react";

import { ParamControl } from "@/components/catalog/param-control";
import type { GalleryItem } from "@/components/catalog/types";
import { ApartadoIcon } from "@/components/site/apartado-icon";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { ColorPicker } from "@/components/ui/color-picker";
import { CopyButton } from "@/components/ui/copy-button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { APARTADOS } from "@/lib/apartados";
import { DEFAULT_BRAND } from "@/lib/brand-colors";
import { BUILD_ORDER, composeWebPrompt, headlineContrast, paramDefaults } from "@/lib/compose";
import { type ParamValue, STACKS, type StackId } from "@/lib/prompt-render";

import { BrandSwatches } from "./brand-swatches";
import { PreviewThumbnail } from "./live-preview";
import { PieceOption } from "./piece-option";
import { PiecePreview } from "./piece-preview";
import { PreviewDialog } from "./preview-dialog";

const NONE = "ninguna";

/** Constructor de webs por partes: una pieza (o ninguna) por apartado y un solo prompt para la web entera. */
export function WebBuilder({ items }: { items: GalleryItem[] }) {
  const steps = APARTADOS.filter((a) => items.some((i) => i.category === a.id));
  // Muy fácil: cada apartado empieza con su primera pieza elegida, así se puede copiar a la primera.
  const [choice, setChoice] = useState<Record<string, string>>(() =>
    Object.fromEntries(steps.map((s) => [s.id, items.find((i) => i.category === s.id)!.slug])),
  );
  const [stack, setStack] = useState<StackId>("auto");
  const [name, setName] = useState("");
  const [sector, setSector] = useState("");
  // Opciones de cada pieza (empiezan con sus valores por defecto) y color de marca.
  const [values, setValues] = useState<Record<string, Record<string, ParamValue>>>(() =>
    Object.fromEntries(items.map((i) => [i.slug, paramDefaults(i.params)])),
  );
  const [brand, setBrand] = useState<string>(DEFAULT_BRAND);
  const [brandApplied, setBrandApplied] = useState<string[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);

  const setValue = (slug: string, id: string, value: ParamValue) =>
    setValues((v) => ({ ...v, [slug]: { ...v[slug], [id]: value } }));

  /** El nombre del negocio también va a los textos de las piezas (nameParam), salvo si ya se cambiaron a mano. */
  function changeName(next: string) {
    setValues((v) => {
      const out = { ...v };
      for (const item of items) {
        if (!item.nameParam) continue;
        const fallback = item.params.find((p) => p.id === item.nameParam)?.default;
        const current = v[item.slug]?.[item.nameParam];
        if (current === fallback || current === name.trim())
          out[item.slug] = { ...v[item.slug], [item.nameParam]: next.trim() || fallback! };
      }
      return out;
    });
    setName(next);
  }

  // El compilador de React memoiza solo: no hace falta useMemo.
  const chosen = steps
    .map((s) => items.find((i) => i.slug === choice[s.id]))
    .filter((i): i is GalleryItem => Boolean(i))
    .sort((a, b) => BUILD_ORDER.indexOf(a.category) - BUILD_ORDER.indexOf(b.category));

  /**
   * Color de marca con un botón: se aplica al momento al color principal (brandParam) de cada pieza
   * elegida, y la vista previa lo enseña en vivo. Después se puede retocar en las opciones de cada pieza.
   */
  function pickBrand(hex: string) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
    const targets = chosen.filter((item) => item.brandParam);
    setBrand(hex);
    setValues((v) => {
      const next = { ...v };
      for (const item of targets) next[item.slug] = { ...next[item.slug], [item.brandParam!]: hex };
      return next;
    });
    setBrandApplied(targets.map((t) => t.title));
  }

  /** Elegir una pieza; si ya hay color de marca, la pieza nueva también lo toma. */
  function choose(stepId: string, item?: GalleryItem) {
    setChoice((c) => ({ ...c, [stepId]: item ? item.slug : NONE }));
    if (item?.brandParam && brandApplied.length) {
      setValue(item.slug, item.brandParam, brand);
      setBrandApplied((list) => (list.includes(item.title) ? list : [...list, item.title]));
    }
  }

  // ¿Se lee el titular sobre el fondo? (color de Letras frente al color base de Fondos)
  const fondoItem = chosen.find((i) => i.category === "fondos");
  const letrasItem = chosen.find((i) => i.category === "texto");
  const headline =
    fondoItem && letrasItem
      ? headlineContrast(values[fondoItem.slug]?.base, values[letrasItem.slug]?.color)
      : null;

  // La web montada (/crear/vista) con lo elegido, las opciones y el nombre, como query string.
  const assemblySearch = (() => {
    const key = {
      fondos: "f",
      transiciones: "t",
      objetos: "o",
      texto: "l",
      tipografia: "tp",
      scroll: "s",
      microinteracciones: "m",
      heros: "h",
    } as Record<string, string>;
    const qs = new URLSearchParams();
    for (const item of chosen) if (key[item.category]) qs.set(key[item.category]!, item.slug);
    if (name.trim()) qs.set("n", name.trim());
    qs.set("v", JSON.stringify(Object.fromEntries(chosen.map((i) => [i.slug, values[i.slug] ?? {}]))));
    return qs.toString();
  })();
  const assemblyHref = `/crear/vista?${assemblySearch}`;
  // Dentro de la app (miniatura y pantalla completa) la web va en un marco, sin el enlace de volver.
  const previewSearch = `${assemblySearch}&marco=1`;

  const prompt = composeWebPrompt({
    stack,
    brief: { name, sector },
    pieces: chosen.map((i) => ({
      slug: i.slug,
      title: i.title,
      category: i.category,
      categoryLabel: i.categoryLabel,
      promptTemplate: i.promptTemplate,
      values: values[i.slug] ?? paramDefaults(i.params),
    })),
  });

  // En la barra de móvil, más corto para que quepa junto a «Vista previa».
  const copyCompact = (
    <CopyButton
      source={prompt}
      size="lg"
      label="Copiar prompt"
      what="Prompt de tu web"
      className="w-full"
      disabled={chosen.length === 0}
    />
  );

  const copy = (
    <CopyButton
      source={prompt}
      size="lg"
      label="Copiar el prompt de mi web"
      what="Prompt de tu web"
      className="w-full"
      disabled={chosen.length === 0}
    />
  );

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
      <div className="flex flex-col gap-12 lg:col-span-2">
        {steps.map((step, index) => (
          <section key={step.id} aria-labelledby={`paso-${step.id}`} className="flex flex-col gap-4">
            <header className="flex items-start gap-4 border-t border-border pt-6">
              <span className="font-mono text-14 text-text-muted">{String(index + 1).padStart(2, "0")}</span>
              <div className="flex flex-col gap-1">
                <h2 id={`paso-${step.id}`} className="flex items-center gap-3 text-28">
                  <ApartadoIcon id={step.id} className="text-text-muted" />
                  {step.label}
                </h2>
                <p className="text-14 text-text-muted">{step.description}</p>
              </div>
            </header>
            <div
              role="radiogroup"
              aria-labelledby={`paso-${step.id}`}
              className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-3"
              data-paso={step.id}
            >
              {items
                .filter((i) => i.category === step.id)
                .map((item) => (
                  <PieceOption
                    key={item.slug}
                    name={step.id}
                    value={item.slug}
                    checked={choice[step.id] === item.slug}
                    onSelect={() => choose(step.id, item)}
                    title={item.title}
                    meta={`Nivel ${item.levelLabel.toLowerCase()} · ${item.tech.slice(0, 2).join(" · ")}`}
                    poster={item.poster}
                  />
                ))}
              <PieceOption
                name={step.id}
                value={NONE}
                checked={choice[step.id] === NONE}
                onSelect={() => choose(step.id)}
                title="Ninguna"
                meta="Sin pieza de este apartado"
              />
            </div>
            {step.id === "texto" && headline && !headline.ok && fondoItem && letrasItem ? (
              <div
                role="status"
                className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
                data-aviso-contraste
              >
                <p className="flex items-start gap-3 text-14">
                  <Icon icon={Contrast} className="shrink-0 text-warning" />
                  <span>
                    El titular casi no se lee sobre «{fondoItem.title}»: contraste de{" "}
                    {headline.ratio.toLocaleString("es-ES", {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    })}
                    :1 con su color base, y hace falta 4,5:1.
                  </span>
                </p>
                <Button
                  variant="secundario"
                  className="shrink-0"
                  onClick={() => setValue(letrasItem.slug, "color", headline.suggestion)}
                >
                  Usar texto {headline.tone}
                </Button>
              </div>
            ) : null}
            {(() => {
              const item = items.find((i) => i.slug === choice[step.id]);
              if (!item || item.params.length === 0) return null;
              return (
                <details className="rounded-card border border-border bg-surface" data-opciones={step.id}>
                  <summary className="cursor-pointer rounded-card px-4 py-3 text-14 font-medium outline-none kp-focus:outline-(length:--focus-w) kp-focus:outline-offset-2 kp-focus:outline-accent kp-focus:outline-solid">
                    Opciones de «{item.title}»
                  </summary>
                  <div className="grid grid-cols-1 gap-4 px-4 pb-4 md:grid-cols-2">
                    {item.params.map((param) => (
                      <ParamControl
                        key={param.id}
                        param={param}
                        value={values[item.slug]?.[param.id] ?? param.default}
                        onChange={(value) => setValue(item.slug, param.id, value)}
                      />
                    ))}
                  </div>
                </details>
              );
            })()}
          </section>
        ))}
        {chosen.length ? (
          <section
            aria-labelledby="en-marcha"
            className="flex flex-col gap-4 border-t border-border pt-6"
            data-en-marcha
          >
            <div className="flex flex-col gap-1">
              <h2 id="en-marcha" className="text-28">
                Tus piezas en marcha
              </h2>
              <p className="text-14 text-text-muted">
                Cada pieza en su demo, con tus opciones y tu color de marca. Así ves si casan antes de copiar.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {chosen.map((item) =>
                item.demo ? (
                  <PiecePreview
                    key={item.slug}
                    title={item.title}
                    label={item.categoryLabel}
                    demo={item.demo}
                    values={values[item.slug] ?? {}}
                  />
                ) : null,
              )}
            </div>
          </section>
        ) : null}
      </div>

      <aside
        aria-labelledby="tu-web"
        className="flex flex-col gap-6 self-start rounded-panel border border-border bg-surface p-6 lg:sticky lg:top-24"
      >
        <h2 id="tu-web" className="text-28">
          Tu web
        </h2>
        {/* Vista previa en vivo: la web montada, reducida. La tarjeta entera es el botón de verla en grande. */}
        <div
          className="relative overflow-hidden rounded-card border border-border bg-surface-2"
          data-miniatura
        >
          <PreviewThumbnail search={previewSearch} />
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="group absolute inset-0 flex items-end justify-end p-3 outline-none kp-focus:outline-(length:--focus-w) kp-focus:-outline-offset-2 kp-focus:outline-accent kp-focus:outline-solid"
            aria-label="Ver la vista previa de tu web en grande"
          >
            <span className="inline-flex items-center gap-2 rounded-control border border-border bg-bg/80 px-3 py-2 text-14 font-medium text-text backdrop-blur-header kp-hover:border-border-strong">
              <Icon icon={Eye} />
              Ver en grande
            </span>
          </button>
        </div>
        {copy}
        <div className="flex flex-col gap-2">
          <h3 className="font-sans text-16 font-semibold tracking-normal">Piezas</h3>
          <ol className="flex flex-col gap-1 text-14" data-resumen>
            {steps.map((s) => {
              const item = items.find((i) => i.slug === choice[s.id]);
              return (
                <li key={s.id} className="flex justify-between gap-3">
                  <span className="text-text-muted">{s.label}</span>
                  <span className={item ? "text-right text-text" : "text-right text-text-muted"}>
                    {item ? item.title : "Ninguna"}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="flex flex-col gap-4">
          <Input
            label="Nombre del negocio (opcional)"
            value={name}
            onChange={(e) => changeName(e.target.value)}
            placeholder="Café Norte"
          />
          <Input
            label="Sector (opcional)"
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            placeholder="Cafetería de especialidad"
          />
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="font-sans text-16 font-semibold tracking-normal">Color de tu marca</h3>
          <BrandSwatches value={brandApplied.length ? brand : ""} onPick={pickBrand} />
          <ColorPicker label="Otro color" value={brand} onValueChange={pickBrand} />
          <p className="text-12 text-text-muted" aria-live="polite" data-marca>
            {brandApplied.length
              ? `Aplicado a ${brandApplied.join(", ")}.`
              : "Un clic y tu color va al color principal de cada pieza. Después puedes retocarlo en sus opciones."}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-sans text-16 font-semibold tracking-normal">Tu proyecto</h3>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Tu proyecto">
            {STACKS.map((s) => (
              <Chip key={s.id} active={stack === s.id} onClick={() => setStack(s.id)}>
                {s.label}
              </Chip>
            ))}
          </div>
        </div>
        <p className="text-12 text-text-muted">
          {chosen.length} {chosen.length === 1 ? "pieza" : "piezas"} con sus reglas para convivir: capas, una
          sola transición de página, un solo fondo y movimiento reducido para todo.
        </p>
        <details className="rounded-card border border-border bg-surface-2">
          <summary className="cursor-pointer rounded-card px-4 py-3 text-14 font-medium outline-none kp-focus:outline-(length:--focus-w) kp-focus:outline-offset-2 kp-focus:outline-accent kp-focus:outline-solid">
            Ver el prompt
          </summary>
          <pre
            className="max-h-96 overflow-auto px-4 pb-4 font-mono text-12 leading-mono whitespace-pre-wrap"
            data-prompt-web
          >
            {prompt}
          </pre>
        </details>
      </aside>

      {/* En móvil, la vista previa y el botón de copiar siempre a mano. */}
      <div className="sticky bottom-0 z-20 -mx-4 grid grid-cols-2 gap-2 border-t border-border bg-bg px-4 py-3 lg:hidden">
        <Button variant="secundario" size="lg" icon={Eye} onClick={() => setPreviewOpen(true)}>
          Vista previa
        </Button>
        {copyCompact}
      </div>

      <PreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        search={previewSearch}
        fullHref={assemblyHref}
        brand={brandApplied.length ? brand : ""}
        onPickBrand={pickBrand}
        copy={copy}
      />
    </div>
  );
}
