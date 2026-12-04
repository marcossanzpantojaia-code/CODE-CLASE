"use client";

import { ArrowLeft, Contrast, Eye, PenLine, RotateCcw, Sparkles } from "lucide-react";
import { type CSSProperties, useEffect, useState, useSyncExternalStore } from "react";

import { ParamControl } from "@/components/catalog/param-control";
import type { GalleryItem } from "@/components/catalog/types";
import { ApartadoIcon } from "@/components/site/apartado-icon";
import { mov } from "@/components/site/movimiento";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { ColorPicker } from "@/components/ui/color-picker";
import { CopyButton } from "@/components/ui/copy-button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { APARTADOS } from "@/lib/apartados";
import { DEFAULT_BRAND } from "@/lib/brand-colors";
import { BUILD_ORDER, composeWebPrompt, headlineContrast, paramDefaults } from "@/lib/compose";
import { CREATIVE_DIRECTIONS, type CreativeDirection, type CreativeStart } from "@/lib/creative-directions";
import { type ParamValue, STACKS, type StackId } from "@/lib/prompt-render";
import { DEFAULT_TEXT_STYLE, TEXT_LIMIT, type TextStyle } from "@/lib/text-style";
import {
  createBoard,
  EMPTY_ADAPTATION,
  readBoard,
  type Adaptation,
  type BoardDesign,
} from "@/lib/creative-project";
import type { AssistantProposal } from "@/lib/creative-assistant";
import { cn } from "@/lib/cn";

import { BrandSwatches } from "./brand-swatches";
import { DirectionPicker } from "./direction-picker";
import { PreviewThumbnail } from "./live-preview";
import { MicroPicker } from "./micro-picker";
import { PieceOption } from "./piece-option";
import { SelectionMark } from "./selection-mark";
import { PiecePreview } from "./piece-preview";
import { PreviewDialog } from "./preview-dialog";
import { ScenePicker } from "./scene-picker";
import { TextEditor } from "./text-editor";
import { CreativeAssistant } from "./creative-assistant";
import { WhiteboardEditor } from "./whiteboard-editor";
import { TransitionPicker } from "./transition-picker";

const NONE = "ninguna";
function workspaceSnapshot() {
  return window.location.hash.slice(1);
}
function subscribeWorkspace(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
// Estas demos contienen escenas de ejemplo. Solo se incorporan si la persona las elige.
const OPTIONAL_SCENES = new Set(["heros", "scroll", "objetos", "microinteracciones", "3d-webgl"]);
// Base de partida fija y legible (titular claro sobre fondo oscuro). Sin ella, la base sería la pieza más reciente
// de cada apartado y cambiaría con cada pieza publicada. Si falta alguna, se usa la primera de su apartado.
const STARTER: Record<string, string> = {
  fondos: "background-particles-constellation",
  transiciones: "page-transition-curtain",
  tipografia: "typography-pairs",
  texto: "text-scramble",
};

type PieceValues = Record<string, Record<string, ParamValue>>;
type DirectionSnapshot = {
  choice: Record<string, string>;
  values: PieceValues;
  textStyle: TextStyle;
  brand: string;
  brandApplied: string[];
  directionId?: string;
};

function directionValues(items: GalleryItem[], current: PieceValues, d: CreativeDirection): PieceValues {
  const next = { ...current };
  for (const item of items) {
    if (item.slug === "typography-pairs") {
      next[item.slug] = {
        ...current[item.slug],
        pair: d.pair,
        textColor: d.color,
        background: d.background,
        accent: d.accent,
      };
    } else if (item.slug === d.fondo) {
      next[item.slug] = {
        ...current[item.slug],
        base: d.background,
        color1: d.accent,
        color2: d.secondary,
        ...(d.fondo === "background-color-blobs"
          ? { color3: d.background, duration: 12 }
          : { intensity: 0.25 }),
      };
    } else if (item.slug === d.transition && item.brandParam) {
      next[item.slug] = { ...current[item.slug], [item.brandParam]: d.accent };
    }
  }
  return next;
}

/** Constructor de webs por partes: una pieza (o ninguna) por apartado y un solo prompt para la web entera. */
export function WebBuilder({
  items,
  review = false,
  initial,
}: {
  items: GalleryItem[];
  review?: boolean;
  initial?: CreativeStart;
}) {
  const steps = APARTADOS.filter((a) => items.some((i) => i.category === a.id));
  const destination = useSyncExternalStore(subscribeWorkspace, workspaceSnapshot, () => "");
  const panel =
    destination === "pizarra"
      ? "pizarra"
      : destination === "asistente" || destination === "arquitecto"
        ? "asistente"
        : "constructor";
  const step = steps.find((step) => destination === `paso-${step.id}`);
  // Al cambiar de apartado, el nuevo entra deslizándose desde la derecha si se avanza y desde la izquierda si
  // se vuelve atrás (styles/movimiento.css, variante «desliza»).
  const stepIndex = step ? steps.indexOf(step) : -1;
  const [lastStep, setLastStep] = useState(stepIndex);
  const [stepDirection, setStepDirection] = useState(1);
  if (stepIndex !== lastStep) {
    setLastStep(stepIndex);
    setStepDirection(stepIndex >= lastStep ? 1 : -1);
  }
  const directionOpen = destination === "direccion-visual";
  const textOpen = destination === "tu-texto";
  const directoryOpen = !step && !directionOpen && !textOpen;
  useEffect(() => {
    if (!destination) return;
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(panel);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [destination, panel]);
  // La base empieza preparada; las escenas de ejemplo requieren una elección explícita.
  const [choice, setChoice] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      steps.map((s) => [
        s.id,
        initial
          ? ((
              {
                fondos: initial.direction.fondo,
                transiciones: initial.direction.transition,
                tipografia: "typography-pairs",
              } as Record<string, string>
            )[s.id] ?? NONE)
          : OPTIONAL_SCENES.has(s.id)
            ? NONE
            : (items.find((i) => i.slug === STARTER[s.id] && i.category === s.id) ??
                items.find((i) => i.category === s.id))!.slug,
      ]),
    ),
  );
  const [stack, setStack] = useState<StackId>("auto");
  const [name, setName] = useState("");
  const [sector, setSector] = useState("");
  const [customText, setCustomText] = useState(initial?.text ?? "");
  const [textStyle, setTextStyle] = useState<TextStyle>(
    initial
      ? {
          color: initial.direction.color,
          motion: initial.direction.motion,
          alignment: initial.direction.alignment,
        }
      : DEFAULT_TEXT_STYLE,
  );
  // Opciones de cada pieza (empiezan con sus valores por defecto) y color de marca.
  const [values, setValues] = useState<PieceValues>(() => {
    const defaults = Object.fromEntries(items.map((item) => [item.slug, paramDefaults(item.params)]));
    return initial ? directionValues(items, defaults, initial.direction) : defaults;
  });
  const [brand, setBrand] = useState<string>(initial?.direction.accent ?? DEFAULT_BRAND);
  const [brandApplied, setBrandApplied] = useState<string[]>(() =>
    initial
      ? items
          .filter((item) =>
            [initial.direction.fondo, initial.direction.transition, "typography-pairs"].includes(item.slug),
          )
          .map((item) => item.title)
      : [],
  );
  const [previewOpen, setPreviewOpen] = useState(false);
  const [directionId, setDirectionId] = useState<string | undefined>(initial?.direction.id);
  const [beforeDirection, setBeforeDirection] = useState<DirectionSnapshot>();
  const [adaptation, setAdaptation] = useState<Adaptation>(EMPTY_ADAPTATION);
  const [board, setBoard] = useState<BoardDesign>(() => createBoard());

  function applyDirection(direction: CreativeDirection) {
    setBeforeDirection({ choice, values, textStyle, brand, brandApplied, directionId });
    setDirectionId(direction.id);
    setChoice((current) => ({
      ...current,
      fondos: direction.fondo,
      transiciones: direction.transition,
      tipografia: "typography-pairs",
    }));
    setValues((current) => directionValues(items, current, direction));
    setTextStyle({ color: direction.color, motion: direction.motion, alignment: direction.alignment });
    setBrand(direction.accent);
    setBrandApplied(
      items
        .filter((item) => [direction.fondo, direction.transition, "typography-pairs"].includes(item.slug))
        .map((item) => item.title),
    );
  }

  function undoDirection() {
    if (!beforeDirection) return;
    setChoice(beforeDirection.choice);
    setValues(beforeDirection.values);
    setTextStyle(beforeDirection.textStyle);
    setBrand(beforeDirection.brand);
    setBrandApplied(beforeDirection.brandApplied);
    setDirectionId(beforeDirection.directionId);
    setBeforeDirection(undefined);
  }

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
  const sectionPreview = chosen.find((item) => item.category === step?.id);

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
    const previousSlug = choice[stepId];
    if (previousSlug && previousSlug !== NONE && previousSlug !== item?.slug) {
      setBoard((current) => ({
        ...current,
        nodes: current.nodes.map((node) =>
          node.kind === "animation" && node.slug === previousSlug
            ? { ...node, slug: item?.slug ?? "" }
            : node,
        ),
      }));
      setAdaptation((current) =>
        current.sourceSlug === previousSlug
          ? item
            ? { ...current, sourceSlug: item.slug }
            : EMPTY_ADAPTATION
          : current,
      );
    }
    if (item?.brandParam && brandApplied.length) {
      setValue(item.slug, item.brandParam, brand);
      setBrandApplied((list) => (list.includes(item.title) ? list : [...list, item.title]));
    }
  }

  function applyIdea(proposal: AssistantProposal) {
    const item = items.find((i) => i.slug === proposal.adaptation.sourceSlug);
    if (!item) return;
    choose(item.category, item);
    const duration = item.params.find((p) => p.id === "duration" && p.type === "range");
    if (duration?.type === "range" && proposal.speed && proposal.speed !== "conservar") {
      const current = Number(values[item.slug]?.duration ?? duration.default);
      const next = current * (proposal.speed === "lento" ? 1.4 : 1 / 1.4);
      setValue(
        item.slug,
        "duration",
        Number(
          Math.max(
            duration.min,
            Math.min(duration.max, Math.round(next / duration.step) * duration.step),
          ).toFixed(4),
        ),
      );
    }
    setAdaptation(proposal.adaptation);
    setBoard((current) => {
      const keep = current.enabled && proposal.layout === "conservar";
      const next = keep
        ? { ...current, nodes: current.nodes.map((n) => ({ ...n })) }
        : createBoard(proposal.heading || customText || name || proposal.adaptation.subject, item.slug);
      next.enabled = true;
      if (!keep && proposal.layout === "centrado") {
        const boxes = [
          { x: 12, y: 7, width: 76, height: 17 },
          { x: 22, y: 26, width: 56, height: 10 },
          { x: 35, y: 83, width: 30, height: 10 },
          { x: 22, y: 36, width: 56, height: 44 },
        ];
        next.nodes = next.nodes.map((n, index) => ({ ...n, ...boxes[index], align: "center" }));
      } else if (!keep && proposal.layout === "editorial") {
        const boxes = [
          { x: 7, y: 8, width: 85, height: 25 },
          { x: 7, y: 43, width: 30, height: 22 },
          { x: 7, y: 77, width: 28, height: 10 },
          { x: 43, y: 35, width: 53, height: 60 },
        ];
        next.nodes = next.nodes.map((n, index) => ({ ...n, ...boxes[index] }));
      }
      let replaced = false;
      next.nodes = next.nodes.map((n) => {
        if (n.kind === "animation" && (!replaced || n.slug === adaptation.sourceSlug)) {
          replaced = true;
          return { ...n, slug: item.slug };
        }
        if (n.kind === "heading" && proposal.heading) return { ...n, text: proposal.heading };
        if (
          n.kind === "heading" &&
          adaptation.subject &&
          n.text === adaptation.subject &&
          proposal.adaptation.subject !== adaptation.subject
        )
          return { ...n, text: proposal.adaptation.subject };
        if (n.kind === "text" && proposal.description) return { ...n, text: proposal.description };
        if (n.kind === "button" && proposal.cta) return { ...n, text: proposal.cta };
        return n;
      });
      if (!replaced && next.nodes.length < 12)
        next.nodes.push({
          ...createBoard().nodes[3],
          id: `movimiento-${next.nodes.length}`,
          slug: item.slug,
        });
      return readBoard(next);
    });
    window.location.hash = "pizarra";
  }

  // ¿Se lee el titular sobre el fondo? (color de Letras frente al color base de Fondos)
  const fondoItem = chosen.find((i) => i.category === "fondos");
  const textBackground = fondoItem ? values[fondoItem.slug]?.base : undefined;
  const letrasItem = chosen.find((i) => i.category === "texto");
  const typographyItems = items.filter((i) => i.category === "tipografia");
  const typographyItem = typographyItems.find((item) => item.slug === choice.tipografia);
  const pair =
    typographyItem && choice.tipografia === typographyItem.slug
      ? String(values[typographyItem.slug]?.pair ?? "Fuentes del sistema")
      : "Fuentes del sistema";
  const headline =
    fondoItem && (customText.trim() || letrasItem)
      ? headlineContrast(
          values[fondoItem.slug]?.base,
          customText.trim() ? textStyle.color : values[letrasItem!.slug]?.color,
        )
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
      "3d-webgl": "d",
    } as Record<string, string>;
    const qs = new URLSearchParams();
    if (review) qs.set("revision", "1");
    for (const item of chosen) if (key[item.category]) qs.set(key[item.category]!, item.slug);
    if (name.trim()) qs.set("n", name.trim());
    if (adaptation.subject.trim()) qs.set("ad", JSON.stringify(adaptation));
    if (board.enabled) qs.set("pz", JSON.stringify(board));
    if (customText.trim()) {
      qs.set("texto", customText);
      qs.set("colorTexto", textStyle.color);
      qs.set("movimientoTexto", textStyle.motion);
      qs.set("alineacionTexto", textStyle.alignment);
    }
    qs.set("v", JSON.stringify(Object.fromEntries(chosen.map((i) => [i.slug, values[i.slug] ?? {}]))));
    return qs.toString();
  })();
  const assemblyHref = `${review ? "/revision/vista" : "/crear/vista"}?${assemblySearch}`;
  // Dentro de la app (miniatura y pantalla completa) la web va en un marco, sin el enlace de volver.
  const previewSearch = `${assemblySearch}&marco=1`;

  const prompt = composeWebPrompt({
    stack,
    brief: { name, sector, text: customText, textStyle, pair, adaptation, board },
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
      disabled={chosen.length === 0 && !customText.trim() && !(board.enabled && board.nodes.length)}
    />
  );

  const copy = (
    <CopyButton
      source={prompt}
      size="lg"
      label="Copiar el prompt de mi web"
      what="Prompt de tu web"
      className="w-full"
      disabled={chosen.length === 0 && !customText.trim() && !(board.enabled && board.nodes.length)}
    />
  );

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {initial ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-4">
          <div className="flex flex-col gap-1">
            <p className="text-14 font-medium">Tu idea viene del estudio de la portada</p>
            <p className="text-12 text-text-muted">
              Tu idea ya está aquí. Cambia cualquier pieza para hacerla tuya.
            </p>
          </div>
          <Button variant="fantasma" onClick={() => setPreviewOpen(true)}>
            Ver mi composición
          </Button>
        </div>
      ) : null}
      <nav
        aria-label="Espacios de trabajo"
        className="sticky top-16 z-30 grid grid-cols-3 gap-2 rounded-card border border-border bg-bg p-2 sm:flex"
      >
        {[
          { id: "constructor", label: "Constructor" },
          { id: "pizarra", label: "Pizarra" },
          { id: "asistente", label: "Arquitecto final" },
        ].map((view) => (
          <a
            key={view.id}
            href={`#${view.id}`}
            aria-current={panel === view.id ? "page" : undefined}
            className={cn(
              "grid min-h-12 place-items-center rounded-control px-2 py-2 text-center text-14 font-medium outline-none sm:px-4 kp-focus:outline-2 kp-focus:outline-offset-2 kp-focus:outline-accent kp-focus:outline-solid",
              panel === view.id
                ? "bg-accent text-on-accent"
                : "text-text-muted kp-hover:bg-surface-2 kp-hover:text-text",
            )}
          >
            {view.label}
          </a>
        ))}
      </nav>
      <div className={cn("grid grid-cols-1 items-start gap-6", panel !== "pizarra" && "lg:grid-cols-3")}>
        <div className={cn("flex min-w-0 flex-col gap-6", panel !== "pizarra" && "lg:col-span-2")}>
          <CreativeAssistant
            items={items}
            adaptation={adaptation}
            onApply={applyIdea}
            onClear={() => setAdaptation(EMPTY_ADAPTATION)}
            active={panel === "asistente"}
          />
          <WhiteboardEditor
            design={board}
            onChange={setBoard}
            items={chosen}
            values={values}
            adaptation={adaptation}
            title={customText || name || adaptation.subject}
            active={panel === "pizarra"}
          />
          {panel === "pizarra" ? (
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="secundario" icon={Eye} onClick={() => setPreviewOpen(true)}>
                Vista previa de mi diseño
              </Button>
              {copy}
              <details className="w-full rounded-card border border-border bg-surface-2 p-4">
                <summary className="cursor-pointer text-14 font-medium">Ver prompt de la Pizarra</summary>
                <pre
                  data-prompt-pizarra
                  className="max-h-96 overflow-auto pt-4 font-mono text-12 whitespace-pre-wrap"
                >
                  {prompt}
                </pre>
              </details>
            </div>
          ) : null}
          {panel === "constructor" ? (
            <div
              id="constructor"
              role="region"
              aria-label={
                step?.label ?? (directionOpen ? "Dirección visual" : textOpen ? "Tu texto" : "Constructor")
              }
              tabIndex={-1}
              className="flex scroll-mt-(--builder-sticky-offset) flex-col gap-4 outline-none"
            >
              {directoryOpen ? (
                <nav
                  aria-labelledby="apartados-constructor"
                  className="flex flex-col gap-4 rounded-panel border border-border bg-surface p-3 sm:p-4 md:p-6"
                >
                  <h2 id="apartados-constructor" className="text-28">
                    Apartados del Constructor
                  </h2>
                  <p className="text-14 text-text-muted">
                    Entra en cada apartado y elige una pieza: su cuadrado se marca con una cruz. Al final, «Tu
                    web» las junta todas.
                  </p>
                  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      {
                        id: "direccion-visual",
                        label: "Dirección visual",
                        icon: <Icon icon={Sparkles} />,
                        status: CREATIVE_DIRECTIONS.find((d) => d.id === directionId)?.label,
                      },
                      {
                        id: "tu-texto",
                        label: "Tu texto",
                        icon: <Icon icon={PenLine} />,
                        status: customText.trim() ? "Con tu texto" : undefined,
                      },
                      ...steps.map((step) => ({
                        id: `paso-${step.id}`,
                        label: step.label,
                        icon: <ApartadoIcon id={step.id} />,
                        status: items.find((i) => i.slug === choice[step.id])?.title,
                      })),
                    ].map((section) => (
                      <li key={section.id}>
                        <Button
                          asChild
                          variant="secundario"
                          className="h-full! min-h-12 w-full justify-start gap-3 px-2! py-3 text-left sm:px-3! kp-hover:bg-accent-soft"
                        >
                          {/* El nombre accesible dice el apartado y lo elegido; la cruz es la misma marca de las tarjetas. */}
                          <a
                            href={`#${section.id}`}
                            aria-label={`${section.label}: ${section.status ?? "sin elegir"}`}
                            data-apartado={section.id}
                          >
                            <span className="hidden shrink-0 text-accent sm:block">{section.icon}</span>
                            <span className="flex min-w-0 grow flex-col">
                              <span className="wrap-anywhere whitespace-normal">{section.label}</span>
                              <span className="truncate text-12 font-normal text-text-muted">
                                {section.status ?? "Sin elegir"}
                              </span>
                            </span>
                            <SelectionMark checked={Boolean(section.status)} />
                          </a>
                        </Button>
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : (
                <Button asChild variant="fantasma" size="lg" icon={ArrowLeft} className="self-start">
                  <a href="#constructor">Todos los apartados</a>
                </Button>
              )}
              {directionOpen ? (
                <DirectionPicker
                  selected={directionId}
                  onApply={applyDirection}
                  onUndo={undoDirection}
                  canUndo={Boolean(beforeDirection)}
                />
              ) : null}
              {textOpen ? (
                <TextEditor
                  text={customText}
                  onTextChange={(text) => setCustomText(text.slice(0, TEXT_LIMIT))}
                  style={textStyle}
                  onStyleChange={setTextStyle}
                  typographies={typographyItems}
                  pair={pair}
                  onPairChange={(next) => {
                    const owner = typographyItems.find((item) =>
                      item.params.some(
                        (param) =>
                          param.id === "pair" && param.type === "select" && param.options.includes(next),
                      ),
                    );
                    if (!owner) return;
                    choose("tipografia", owner);
                    setValue(owner.slug, "pair", next);
                  }}
                  stack={stack}
                  background={typeof textBackground === "string" ? textBackground : undefined}
                />
              ) : null}
              {step ? (
                <section
                  key={step.id}
                  aria-labelledby={`paso-${step.id}`}
                  className="flex flex-col gap-6 rounded-panel border border-border bg-surface p-4 md:p-6"
                  {...mov("desliza", 0, { "--sentido": stepDirection } as CSSProperties)}
                >
                  <header className="flex items-start gap-4">
                    <div className="flex flex-col gap-1">
                      <h2
                        id={`paso-${step.id}`}
                        className="flex scroll-mt-(--builder-sticky-offset) items-center gap-3 text-28"
                      >
                        <ApartadoIcon id={step.id} className="text-text-muted" />
                        {step.label}
                      </h2>
                      <p className="text-14 text-text-muted">{step.description}</p>
                      {OPTIONAL_SCENES.has(step.id) ? (
                        <p className="text-14 text-text-muted">
                          Opcional. Elige el efecto para tu contenido. Las imágenes y los negocios de las
                          demos son ejemplos; en tu web se usarán los tuyos.
                        </p>
                      ) : null}
                    </div>
                  </header>
                  {step.id === "transiciones" ? (
                    <TransitionPicker
                      items={items.filter((item) => item.category === "transiciones")}
                      selected={choice.transiciones}
                      values={values}
                      onSelect={(item) => choose("transiciones", item)}
                    />
                  ) : step.id === "microinteracciones" ? (
                    <MicroPicker
                      items={items.filter((item) => item.category === "microinteracciones")}
                      selected={choice.microinteracciones}
                      values={values}
                      onSelect={(item) => choose("microinteracciones", item)}
                    />
                  ) : step.id === "3d-webgl" ? (
                    <ScenePicker
                      items={items.filter((item) => item.category === "3d-webgl")}
                      selected={choice["3d-webgl"]}
                      values={values}
                      onSelect={(item) => choose("3d-webgl", item)}
                    />
                  ) : (
                    <div
                      role="radiogroup"
                      aria-labelledby={`paso-${step.id}`}
                      className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-3"
                      data-paso={step.id}
                    >
                      {(() => {
                        const list = items.filter((i) => i.category === step.id);
                        const quiet = list.filter((i) => i.still);
                        const moving = list.filter((i) => !i.still);
                        const option = (item: GalleryItem) => (
                          <PieceOption
                            key={item.slug}
                            name={step.id}
                            value={item.slug}
                            checked={choice[step.id] === item.slug}
                            onSelect={() => choose(step.id, item)}
                            title={item.title}
                            meta={`${item.still ? "Sin movimiento · " : ""}Nivel ${item.levelLabel.toLowerCase()} · ${item.tech.slice(0, 2).join(" · ")}`}
                            poster={item.poster}
                          />
                        );
                        // Los fondos simples (quietos) van primero y con su rótulo, para encontrarlos de un vistazo.
                        const heading = (text: string) => (
                          <p className="col-span-full text-14 font-medium text-text-muted">{text}</p>
                        );
                        return quiet.length && moving.length ? (
                          <>
                            {heading("Simples, sin movimiento")}
                            {quiet.map(option)}
                            {heading("Con movimiento")}
                            {moving.map(option)}
                          </>
                        ) : (
                          list.map(option)
                        );
                      })()}
                      <PieceOption
                        name={step.id}
                        value={NONE}
                        checked={choice[step.id] === NONE}
                        onSelect={() => choose(step.id)}
                        title="Ninguna"
                        meta="Sin pieza de este apartado"
                      />
                    </div>
                  )}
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
                        onClick={() =>
                          customText.trim()
                            ? setTextStyle((current) => ({ ...current, color: headline.suggestion }))
                            : setValue(letrasItem.slug, "color", headline.suggestion)
                        }
                      >
                        Usar texto {headline.tone}
                      </Button>
                    </div>
                  ) : null}
                  {(() => {
                    const item = items.find((i) => i.slug === choice[step.id]);
                    if (!item || item.params.length === 0) return null;
                    return (
                      <details
                        className="rounded-card border border-border bg-surface"
                        data-opciones={step.id}
                      >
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
                        {step.id === "3d-webgl" ? (
                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
                            <p className="text-12 text-text-muted">
                              Vuelve al encuadre y acabado iniciales de esta escultura.
                            </p>
                            <Button
                              variant="secundario"
                              icon={RotateCcw}
                              onClick={() =>
                                setValues((current) => ({
                                  ...current,
                                  [item.slug]: paramDefaults(item.params),
                                }))
                              }
                            >
                              Restablecer escena 3D
                            </Button>
                          </div>
                        ) : null}
                      </details>
                    );
                  })()}
                  {sectionPreview?.demo ? (
                    <PiecePreview
                      key={sectionPreview.slug}
                      title={sectionPreview.title}
                      label={sectionPreview.categoryLabel}
                      demo={sectionPreview.demo}
                      values={values[sectionPreview.slug] ?? {}}
                    />
                  ) : null}
                  {sectionPreview?.demo &&
                  ["scroll-depth-gallery", "hero-editorial-reveal"].includes(sectionPreview.slug) ? (
                    <Button asChild variant="secundario" className="self-start">
                      <a
                        href={`${sectionPreview.demo}?loop=0&v=${encodeURIComponent(JSON.stringify(values[sectionPreview.slug] ?? {}))}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Abrir demo con mis imágenes
                      </a>
                    </Button>
                  ) : null}
                </section>
              ) : null}
            </div>
          ) : null}
        </div>

        {panel !== "pizarra" ? (
          <aside
            aria-labelledby="tu-web"
            className="flex flex-col gap-6 self-start rounded-panel border border-border bg-surface p-6 lg:sticky lg:top-(--builder-sticky-offset)"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="tu-web" className="scroll-mt-(--builder-sticky-offset) text-28">
                Tu web
              </h2>
              <span className="rounded-full bg-accent-soft px-3 py-1 text-12 font-medium text-accent">
                {chosen.length} piezas
              </span>
            </div>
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
                  if (!item) return null;
                  return (
                    <li key={s.id}>
                      <a
                        href={`#paso-${s.id}`}
                        aria-current={step?.id === s.id ? "location" : undefined}
                        className="flex justify-between gap-3 rounded-control py-2 outline-none kp-hover:bg-surface-2 kp-focus:outline-2 kp-focus:outline-accent kp-focus:outline-solid"
                      >
                        <span className="text-text-muted">{s.label}</span>
                        <span className="text-right text-text">{item.title}</span>
                      </a>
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
                placeholder="Estudio Horizonte"
              />
              <Input
                label="Sector (opcional)"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder="Diseño, servicios, comercio…"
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
              {chosen.length} {chosen.length === 1 ? "pieza" : "piezas"} con sus reglas para convivir: capas,
              una sola transición de página, un solo fondo y movimiento reducido para todo.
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
        ) : null}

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
    </div>
  );
}
