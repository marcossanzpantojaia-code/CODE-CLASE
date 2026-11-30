"use client";

import { Check, ChevronLeft, ChevronRight, CircleOff, Search } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";

import type { GalleryItem } from "@/components/catalog/types";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";
import type { ParamValue } from "@/lib/prompt-render";

const NONE = "ninguna";

function TransitionCard({
  item,
  selected,
  values,
  onSelect,
  focusable,
}: {
  item: GalleryItem;
  selected: boolean;
  values: Record<string, ParamValue>;
  onSelect: () => void;
  focusable: boolean;
}) {
  const card = useRef<HTMLLabelElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [ready, setReady] = useState(false);

  const send = (replay: boolean) => {
    const target = frame.current?.contentWindow;
    target?.postMessage({ type: "kp:params", params: values }, "*");
    if (replay) target?.postMessage({ type: "kp:replay" }, "*");
  };

  useEffect(() => {
    if (!card.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (!entry.isIntersecting) setReady(false);
    });
    observer.observe(card.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = frame.current?.contentWindow;
    target?.postMessage({ type: "kp:params", params: values }, "*");
    if (visible && (hovered || selected)) target?.postMessage({ type: "kp:replay" }, "*");
  }, [values, visible, hovered, selected]);

  return (
    <label
      ref={card}
      className={cn(
        "relative flex w-(--effect-card-width) max-w-(--effect-card-mobile-max) shrink-0 cursor-pointer snap-start flex-col overflow-hidden rounded-card border bg-surface",
        "transition-colors duration-(--dur-hover) ease-kp has-[:focus-visible]:outline-(length:--focus-w) has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent has-[:focus-visible]:outline-solid",
        selected ? "border-accent" : "border-border kp-hover:border-border-strong",
      )}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onClick={() => {
        if (selected) send(true);
      }}
    >
      <input
        type="radio"
        name="transiciones"
        value={item.slug}
        checked={selected}
        onChange={onSelect}
        tabIndex={focusable ? 0 : -1}
        className="sr-only"
        onFocus={(event) =>
          event.currentTarget.closest("label")?.scrollIntoView({ block: "nearest", inline: "nearest" })
        }
      />
      <span
        aria-hidden="true"
        className="pointer-events-none relative block aspect-16/10 overflow-hidden bg-surface-2"
      >
        {item.poster ? (
          // eslint-disable-next-line @next/next/no-img-element -- póster optimizado del contenido
          <img src={item.poster} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        ) : null}
        {visible && item.demo ? (
          <iframe
            ref={frame}
            src={`${item.demo}?loop=0&tarjeta=1`}
            title={`Muestra de ${item.title}`}
            sandbox="allow-scripts"
            tabIndex={-1}
            aria-hidden="true"
            inert
            className={cn(
              "absolute top-0 left-0 h-(--effect-card-frame-height) w-full scheme-light",
              ready ? "opacity-100" : "opacity-0",
            )}
            onLoad={() => {
              setReady(true);
              send(selected || hovered);
            }}
          />
        ) : null}
        {visible && item.demo && !ready && !item.poster ? (
          <span className="absolute inset-0 grid place-items-center">
            <Spinner />
          </span>
        ) : null}
      </span>
      <span className="flex items-start justify-between gap-3 border-t border-border p-4">
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-16 font-medium text-text">{item.title}</span>
          <span className="text-12 text-text-muted">
            {item.levelLabel} · {item.tech.slice(0, 2).join(" · ")}
          </span>
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "grid size-6 shrink-0 place-items-center rounded-full border",
            selected ? "border-accent bg-accent text-on-accent" : "border-border-strong",
          )}
        >
          {selected ? <Icon icon={Check} className="size-4" /> : null}
        </span>
      </span>
    </label>
  );
}

/** Elección horizontal sin autorrotación: gesto nativo, botones y flechas de teclado. */
export function TransitionPicker({
  items,
  selected,
  values,
  onSelect,
}: {
  items: GalleryItem[];
  selected: string;
  values: Record<string, Record<string, ParamValue>>;
  onSelect: (item?: GalleryItem) => void;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ previous: false, next: false });
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState<number | null>(null);
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("es");
  const query = normalize(search.trim());
  const filtered = items.filter(
    (item) =>
      (level === null || item.level === level) &&
      normalize(`${item.title} ${item.summary} ${item.tech.join(" ")}`).includes(query),
  );
  const selectionVisible = filtered.some((item) => item.slug === selected) || selected === NONE;

  useEffect(() => {
    rail.current?.scrollTo({ left: 0, behavior: "instant" });
  }, [search, level]);

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const update = () =>
      setEdges({
        previous: element.scrollLeft > parseFloat(getComputedStyle(element).paddingLeft) + 1,
        next: element.scrollLeft + element.clientWidth < element.scrollWidth - 1,
      });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, [filtered.length]);

  function move(direction: number) {
    const element = rail.current;
    if (!element) return;
    element.scrollBy({
      left: direction * element.clientWidth * 0.85,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (!(event.target instanceof HTMLInputElement)) return;
    const inputs = [...event.currentTarget.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    const current = inputs.indexOf(event.target);
    let next = current;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (current + 1) % inputs.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      next = (current - 1 + inputs.length) % inputs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = inputs.length - 1;
    else return;
    event.preventDefault();
    const input = inputs[next];
    onSelect(items.find((item) => item.slug === input.value));
    input.focus({ preventScroll: true });
    input.closest("label")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  return (
    <div className="flex min-w-0 flex-col gap-3" data-selector-transiciones>
      <Input
        label="Buscar transiciones"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Busca por nombre o técnica…"
        start={<Icon icon={Search} />}
      />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Nivel de las transiciones">
        <Chip active={level === null} onClick={() => setLevel(null)}>
          Todas
        </Chip>
        {[
          { value: 1, label: "Básicas" },
          { value: 2, label: "Intermedias" },
          { value: 3, label: "Avanzadas" },
        ].map((option) => (
          <Chip key={option.value} active={level === option.value} onClick={() => setLevel(option.value)}>
            {option.label}
          </Chip>
        ))}
        {search || level !== null ? (
          <Button
            variant="fantasma"
            onClick={() => {
              setSearch("");
              setLevel(null);
            }}
          >
            Limpiar filtros
          </Button>
        ) : null}
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-14 text-text-muted">
          Desliza para explorar. Elige una tarjeta para usar su transición.
        </p>
        <div className="flex shrink-0 gap-2">
          <Button
            variant="secundario"
            icon={ChevronLeft}
            className="px-3"
            aria-label="Transiciones anteriores"
            aria-controls="opciones-transiciones"
            disabled={!edges.previous}
            onClick={() => move(-1)}
          />
          <Button
            variant="secundario"
            icon={ChevronRight}
            className="px-3"
            aria-label="Más transiciones"
            aria-controls="opciones-transiciones"
            disabled={!edges.next}
            onClick={() => move(1)}
          />
        </div>
      </div>
      <div
        ref={rail}
        id="opciones-transiciones"
        role="radiogroup"
        aria-labelledby="paso-transiciones"
        onKeyDown={keyboard}
        data-paso="transiciones"
        className="kp-effect-rail flex min-w-0 snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain p-1 pb-4"
      >
        {filtered.map((item, index) => (
          <TransitionCard
            key={item.slug}
            item={item}
            selected={selected === item.slug}
            focusable={selected === item.slug || (!selectionVisible && index === 0)}
            values={values[item.slug] ?? {}}
            onSelect={() => onSelect(item)}
          />
        ))}
        <label
          className={cn(
            "relative flex w-(--effect-card-width) max-w-(--effect-card-mobile-max) shrink-0 cursor-pointer snap-start flex-col overflow-hidden rounded-card border bg-surface has-[:focus-visible]:outline-(length:--focus-w) has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent has-[:focus-visible]:outline-solid",
            selected === NONE ? "border-accent" : "border-border kp-hover:border-border-strong",
          )}
        >
          <input
            type="radio"
            name="transiciones"
            value={NONE}
            checked={selected === NONE}
            tabIndex={selected === NONE || filtered.length === 0 ? 0 : -1}
            onChange={() => onSelect()}
            className="sr-only"
          />
          <span aria-hidden="true" className="grid aspect-16/10 place-items-center bg-surface-2">
            <Icon icon={CircleOff} className="size-8 text-text-muted" />
          </span>
          <span className="flex flex-col gap-1 border-t border-border p-4">
            <span className="text-16 font-medium text-text">Sin transición</span>
            <span className="text-12 text-text-muted">Cambio directo entre páginas</span>
          </span>
        </label>
      </div>
      {filtered.length === 0 ? (
        <p className="rounded-card bg-surface-2 p-4 text-14 text-text-muted">
          No hay transiciones con esos filtros. Prueba con otro nombre o nivel.
        </p>
      ) : null}
      <p className="text-14 text-text-muted" aria-live="polite">
        Elegida: {items.find((item) => item.slug === selected)?.title ?? "Sin transición"} · {filtered.length}{" "}
        de {items.length} opciones
      </p>
    </div>
  );
}
