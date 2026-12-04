"use client";

import { useEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { GalleryItem } from "@/components/catalog/types";
import {
  BOARD_LABELS,
  safeDestination,
  type Adaptation,
  type BoardDesign,
  type BoardNode,
} from "@/lib/creative-project";
import type { ParamValue } from "@/lib/prompt-render";
import { cn } from "@/lib/cn";
import { MoveDiagonal2 } from "lucide-react";
import { Icon } from "@/components/ui/icon";

function MotionReference({
  item,
  values,
  playing = true,
}: {
  item: GalleryItem;
  values: Record<string, ParamValue>;
  playing?: boolean;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ type: "kp:params", params: values }, "*");
  }, [values]);
  return (
    <iframe
      ref={frame}
      src={`${item.demo}?modo=capa&tarjeta=1&loop=${playing ? 1 : 0}`}
      title={`Movimiento de referencia: ${item.title}`}
      sandbox="allow-scripts"
      className="pointer-events-none absolute inset-0 size-full scheme-light"
      tabIndex={-1}
      aria-hidden="true"
      inert
      loading="lazy"
      onLoad={() => frame.current?.contentWindow?.postMessage({ type: "kp:params", params: values }, "*")}
    />
  );
}

export function BoardCanvas({
  design,
  items,
  values,
  adaptation,
  editable = false,
  selected,
  onSelect,
  onStart,
  onMove,
  onEnd,
  onCancel,
  onKey,
  grid = false,
  playing = true,
  activeAnimation,
  movingId,
}: {
  design: BoardDesign;
  items: GalleryItem[];
  values: Record<string, Record<string, ParamValue>>;
  adaptation: Adaptation;
  editable?: boolean;
  selected?: string;
  onSelect?: (id: string) => void;
  onStart?: (id: string, event: PointerEvent<HTMLElement>, resize: boolean) => void;
  onMove?: (event: PointerEvent<HTMLElement>) => void;
  onEnd?: () => void;
  onCancel?: () => void;
  onKey?: (id: string, event: KeyboardEvent<HTMLElement>) => void;
  grid?: boolean;
  playing?: boolean;
  activeAnimation?: string;
  movingId?: string;
}) {
  return (
    <div
      data-pizarra-lienzo
      className={cn(
        "isolate w-full",
        editable
          ? "relative aspect-16/10 overflow-hidden rounded-card"
          : "relative flex flex-col gap-6 overflow-hidden p-6 sm:block sm:aspect-16/10 sm:p-0",
      )}
      style={{ background: design.background, containerType: "inline-size" }}
    >
      {grid && editable ? (
        <svg
          className="pointer-events-none absolute inset-0 size-full opacity-30"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {Array.from({ length: 9 }, (_, index) => {
            const p = (index + 1) * 10;
            return (
              <g key={p} stroke="var(--stage-muted)" strokeWidth=".1">
                <path d={`M${p} 0V100M0 ${p}H100`} />
              </g>
            );
          })}
        </svg>
      ) : null}
      {design.nodes.map((node) => {
        const item = items.find((i) => i.slug === node.slug);
        const adapted =
          node.kind === "animation" && adaptation.sourceSlug === node.slug && adaptation.subject;
        // Posiciones, tamaños y colores son datos del diseño del cliente, no estilos de interfaz.
        const position = {
          "--node-x": `${node.x}%`,
          "--node-y": `${node.y}%`,
          "--node-w": `${node.width}%`,
          "--node-h": `${node.height}%`,
          "--node-font": `${node.font / 12.8}cqw`,
          "--node-color": node.color,
          textAlign: node.align,
        } as CSSProperties;
        const content =
          node.kind === "animation" ? (
            <>
              {item?.demo && (!editable || (activeAnimation === node.id && movingId !== node.id)) ? (
                <MotionReference item={item} values={values[item.slug] ?? {}} playing={playing} />
              ) : (
                <span className="absolute inset-0 grid place-items-center rounded-control border border-border p-4 text-center text-14 text-stage-muted">
                  {item
                    ? `${item.title} · selecciona para previsualizar`
                    : "Elige una animación del constructor"}
                </span>
              )}
              {adapted ? (
                <span className="absolute inset-x-0 bottom-0 z-10 bg-surface px-3 py-2 text-12 text-text">
                  {adaptation.subject} · Movimiento de referencia; recurso pendiente de representar.
                </span>
              ) : null}
            </>
          ) : node.kind === "heading" ? (
            <h1 className="font-display leading-display font-bold tracking-display wrap-anywhere">
              {node.text}
            </h1>
          ) : node.kind === "button" ? (
            <span className="flex size-full min-h-12 items-center justify-center rounded-control border border-current px-4 py-2 text-center font-semibold wrap-anywhere">
              {node.text || "Texto del botón"}
            </span>
          ) : (
            <p className="wrap-anywhere whitespace-pre-wrap">{node.text}</p>
          );
        return (
          <div
            key={node.id}
            data-pizarra-nodo={node.id}
            style={position}
            className={cn(
              "min-w-0 text-(--node-color)",
              editable
                ? "absolute top-(--node-y) left-(--node-x) h-(--node-h) w-(--node-w) touch-none text-(length:--node-font)"
                : "relative w-full text-20 sm:absolute sm:top-(--node-y) sm:left-(--node-x) sm:h-(--node-h) sm:w-(--node-w) sm:text-(length:--node-font)",
              !editable && node.kind === "animation" && "aspect-square sm:aspect-auto",
              !editable && node.kind === "heading" && "text-40 sm:text-(length:--node-font)",
              editable && selected === node.id && "outline-2 outline-offset-2 outline-accent",
              editable &&
                "cursor-grab rounded-control kp-focus:outline-2 kp-focus:outline-offset-2 kp-focus:outline-accent kp-focus:outline-solid kp-active:cursor-grabbing",
            )}
            role={editable ? "button" : undefined}
            tabIndex={editable ? 0 : undefined}
            aria-label={
              editable
                ? `Seleccionar ${BOARD_LABELS[node.kind]}: ${node.text.slice(0, 32) || item?.title || node.id}`
                : undefined
            }
            aria-pressed={editable ? selected === node.id : undefined}
            onClick={editable ? () => onSelect?.(node.id) : undefined}
            onPointerDown={editable ? (event) => onStart?.(node.id, event, false) : undefined}
            onPointerMove={editable ? onMove : undefined}
            onPointerUp={editable ? onEnd : undefined}
            onPointerCancel={editable ? onCancel : undefined}
            onKeyDown={editable ? (event) => onKey?.(node.id, event) : undefined}
          >
            <div
              className={cn(
                "relative size-full",
                node.kind === "animation" && "overflow-hidden rounded-control",
                editable && "pointer-events-none",
              )}
            >
              {!editable && node.kind === "button" ? (
                <a
                  href={safeDestination(node.href) || "#"}
                  className="block size-full rounded-control outline-none kp-focus:outline-2 kp-focus:outline-offset-2 kp-focus:outline-current kp-focus:outline-solid"
                >
                  {content}
                </a>
              ) : (
                content
              )}
            </div>
            {editable && selected === node.id ? (
              <button
                type="button"
                aria-label={`Redimensionar ${BOARD_LABELS[node.kind]}`}
                className="absolute right-0 bottom-0 z-20 grid size-6 cursor-nwse-resize place-items-center rounded-control border border-on-accent bg-accent text-12 text-on-accent"
                onPointerDown={(event) => {
                  event.stopPropagation();
                  onStart?.(node.id, event, true);
                }}
              >
                <Icon icon={MoveDiagonal2} className="size-4" />
              </button>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function firstMotion(items: GalleryItem[]): string {
  return (
    items.find((i) => i.category === "3d-webgl")?.slug ??
    items.find((i) => !["tipografia", "transiciones", "texto"].includes(i.category))?.slug ??
    ""
  );
}
export function changedNode(design: BoardDesign, id: string, patch: Partial<BoardNode>): BoardDesign {
  return { ...design, enabled: true, nodes: design.nodes.map((n) => (n.id === id ? { ...n, ...patch } : n)) };
}
