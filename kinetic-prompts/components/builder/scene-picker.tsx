"use client";

import { ArrowLeft, ArrowRight, Check, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import type { GalleryItem } from "@/components/catalog/types";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";
import type { ParamValue } from "@/lib/prompt-render";

function SceneCard({
  item,
  selected,
  values,
  onSelect,
}: {
  item: GalleryItem;
  selected: boolean;
  values: Record<string, ParamValue>;
  onSelect: () => void;
}) {
  const card = useRef<HTMLLabelElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [webgl, setWebgl] = useState<boolean>();
  const send = useCallback(
    (replay: boolean) => {
      frame.current?.contentWindow?.postMessage({ type: "kp:params", params: values }, "*");
      if (replay) frame.current?.contentWindow?.postMessage({ type: "kp:replay" }, "*");
    },
    [values],
  );
  useEffect(() => {
    const node = card.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (!entry.isIntersecting) {
          setReady(false);
          setFailed(false);
          setWebgl(undefined);
        }
      },
      { rootMargin: "80px", threshold: 0.01 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (
        event.source === frame.current?.contentWindow &&
        event.data?.type === "kp:scene-ready" &&
        typeof event.data.webgl === "boolean"
      )
        setWebgl(event.data.webgl);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);
  useEffect(() => {
    if (ready) send(false);
  }, [send, ready]);
  useEffect(() => {
    if (!visible || ready || failed) return;
    const timeout = window.setTimeout(() => setFailed(true), 12000);
    return () => clearTimeout(timeout);
  }, [visible, ready, failed, attempt]);

  return (
    <div className="flex w-(--effect-card-width) max-w-(--effect-card-mobile-max) shrink-0 snap-start flex-col gap-2">
      <label
        ref={card}
        className={cn(
          "relative cursor-pointer overflow-hidden rounded-card border outline-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
          selected ? "border-accent" : "border-border kp-hover:border-border-strong",
        )}
      >
        <input
          type="radio"
          name="escena-3d"
          checked={selected}
          value={item.slug}
          onChange={onSelect}
          className="sr-only"
          onFocus={(event) =>
            event.currentTarget.closest("label")?.scrollIntoView({ block: "nearest", inline: "nearest" })
          }
        />
        <span
          aria-hidden="true"
          className="pointer-events-none relative block aspect-16/10 overflow-hidden bg-stage"
        >
          {visible && !failed && item.demo ? (
            <iframe
              key={attempt}
              ref={frame}
              src={`${item.demo}?loop=0&tarjeta=1`}
              title={`Escultura: ${item.title}`}
              sandbox="allow-scripts"
              tabIndex={-1}
              aria-hidden="true"
              inert
              className={cn("absolute inset-0 size-full scheme-light", ready ? "opacity-100" : "opacity-0")}
              onLoad={() => {
                setReady(true);
                send(false);
              }}
              onError={() => setFailed(true)}
            />
          ) : null}
          {!ready && !failed ? (
            <span className="absolute inset-0 grid place-items-center text-on-stage">
              <Spinner />
            </span>
          ) : null}
          {failed ? (
            <span className="absolute inset-0 grid place-items-center px-4 text-center text-14 text-stage-muted">
              No se pudo cargar la muestra.
            </span>
          ) : null}
        </span>
        <span className="flex items-start justify-between gap-3 border-t border-border bg-surface p-4">
          <span className="flex min-w-0 flex-col gap-2">
            <span className="text-16 font-medium">{item.title}</span>
            <span className="text-12 text-text-muted">
              {item.levelLabel} · {item.tech.slice(0, 2).join(" · ")}
            </span>
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "grid size-6 shrink-0 place-items-center rounded-full border",
              selected ? "border-accent bg-accent text-on-accent" : "border-border",
            )}
          >
            {selected ? <Icon icon={Check} className="size-4" /> : null}
          </span>
        </span>
      </label>
      <Button
        variant="fantasma"
        icon={failed ? undefined : Play}
        disabled={!failed && (!ready || webgl === false)}
        onClick={() => {
          if (failed) {
            setFailed(false);
            setReady(false);
            setAttempt((value) => value + 1);
          } else send(true);
        }}
      >
        {failed ? "Reintentar muestra" : webgl === false ? "Muestra estática" : "Ver movimiento"}
      </Button>
      {webgl === false ? (
        <p className="text-12 text-text-muted">WebGL no está disponible en esta vista.</p>
      ) : null}
    </div>
  );
}

export function ScenePicker({
  items,
  selected,
  values,
  onSelect,
}: {
  items: GalleryItem[];
  selected?: string;
  values: Record<string, Record<string, ParamValue>>;
  onSelect: (item?: GalleryItem) => void;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ previous: false, next: false });
  useEffect(() => {
    const node = rail.current;
    if (!node) return;
    const update = () =>
      setPosition({
        previous: node.scrollLeft > 1,
        next: node.scrollLeft + node.clientWidth < node.scrollWidth - 1,
      });
    const observer = new ResizeObserver(update);
    observer.observe(node);
    node.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      node.removeEventListener("scroll", update);
    };
  }, [items.length]);
  const move = (direction: number) =>
    rail.current?.scrollBy({
      left: direction * rail.current.clientWidth * 0.8,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-14 text-text-muted">
          Compara el volumen. Elige una escena y ajusta su forma, luz y encuadre.
        </p>
        <div className="flex gap-2">
          <Button
            variant="secundario"
            icon={ArrowLeft}
            aria-label="Escenas 3D anteriores"
            disabled={!position.previous}
            onClick={() => move(-1)}
          />
          <Button
            variant="secundario"
            icon={ArrowRight}
            aria-label="Más escenas 3D"
            disabled={!position.next}
            onClick={() => move(1)}
          />
        </div>
      </div>
      <div
        ref={rail}
        className="kp-effect-rail flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pt-1 pb-3"
        role="radiogroup"
        aria-label="Escena 3D de tu web"
        data-escenas-3d
      >
        <label
          className={cn(
            "relative flex w-(--effect-card-width) max-w-(--effect-card-mobile-max) shrink-0 cursor-pointer snap-start flex-col justify-center gap-3 rounded-card border bg-surface p-6 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
            !items.some((item) => item.slug === selected) ? "border-accent" : "border-border",
          )}
        >
          <input
            type="radio"
            name="escena-3d"
            value="ninguna"
            className="sr-only"
            checked={!items.some((item) => item.slug === selected)}
            onChange={() => onSelect()}
          />
          <Icon icon={Pause} className="text-text-muted" />
          <span className="text-20 font-medium">Sin escena 3D</span>
          <span className="text-14 text-text-muted">
            Tu web puede funcionar sin una escultura. Añádela cuando aporte a tu idea.
          </span>
        </label>
        {items.map((item) => (
          <SceneCard
            key={item.slug}
            item={item}
            selected={selected === item.slug}
            values={values[item.slug] ?? {}}
            onSelect={() => onSelect(item)}
          />
        ))}
      </div>
      <p className="text-12 text-text-muted" aria-live="polite">
        {items.find((item) => item.slug === selected)?.title ?? "Sin escena 3D"} · {items.length} esculturas
        disponibles. Las muestras quietas se cargan al entrar en pantalla.
      </p>
    </div>
  );
}
