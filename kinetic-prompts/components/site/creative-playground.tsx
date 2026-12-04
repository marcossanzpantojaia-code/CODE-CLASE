"use client";

import { ArrowUpRight, Play } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { CREATIVE_DIRECTIONS, DEFAULT_IDEA, IDEA_LIMIT } from "@/lib/creative-directions";

import { KineticMark } from "./kinetic-mark";

// Mismo recurso local compartido por el editor y la web montada, sin duplicar fuentes.
const fontsCss = "/contenido/animaciones/typography-pairs/preview/fuentes/fuentes.css";

/** Un boceto tipográfico propio; no sustituye la vista de la web montada. */
export function CreativePlayground({ builderHref }: { builderHref: string }) {
  const [directionId, setDirectionId] = useState("editorial");
  const [text, setText] = useState(DEFAULT_IDEA);
  const [replay, setReplay] = useState(0);
  const board = useRef<HTMLDivElement>(null);
  const direction = CREATIVE_DIRECTIONS.find((item) => item.id === directionId)!;
  const idea = text.trim() ? text : DEFAULT_IDEA;
  const search = new URLSearchParams({ direccion: direction.id, idea });

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const animations: Animation[] = [];
    const tokens = getComputedStyle(document.documentElement);
    const stop = () => animations.forEach((animation) => animation.cancel());
    // La entrada solo se reproduce tras pulsar Reproducir o elegir otra dirección.
    if (replay > 0) {
      board.current?.querySelectorAll<HTMLElement>("[data-trazo]").forEach((element, index) => {
        const natural = getComputedStyle(element);
        const end = { opacity: natural.opacity, transform: natural.transform };
        animations.push(
          element.animate(
            reduced.matches
              ? [{ opacity: 0 }, { opacity: end.opacity }]
              : [
                  {
                    opacity: 0,
                    transform: `translateY(var(--idea-enter)) ${end.transform === "none" ? "" : end.transform}`,
                  },
                  end,
                ],
            {
              duration: parseFloat(tokens.getPropertyValue("--dur-signature")),
              delay: reduced.matches ? 0 : index * parseFloat(tokens.getPropertyValue("--idea-stagger")),
              easing: tokens.getPropertyValue("--ease").trim(),
            },
          ),
        );
      });
    }
    reduced.addEventListener("change", stop);
    return () => {
      stop();
      reduced.removeEventListener("change", stop);
    };
  }, [directionId, replay]);

  return (
    <section className="flex min-w-0 flex-col gap-4" aria-label="Prueba una dirección visual">
      <link rel="stylesheet" href={fontsCss} precedence="default" />
      <div className="flex items-center justify-between gap-3 px-1 text-12 font-medium text-text-muted">
        <span>01 / ESTUDIO DE SENSACIONES</span>
        <span>Hecho por ti</span>
      </div>
      <div
        ref={board}
        data-direction={direction.id}
        data-pareja={direction.pair}
        className="kp-direction-board"
        style={
          {
            "--idea-bg": direction.background,
            "--idea-ink": direction.color,
            "--idea-accent": direction.accent,
          } as CSSProperties
        }
      >
        <div className="kp-direction-top">
          <KineticMark className="size-8" />
          <span>KINETIC / {direction.label.toLocaleUpperCase("es")}</span>
          <ArrowUpRight className="size-6" aria-hidden="true" />
        </div>
        <div className="kp-direction-art" aria-hidden="true">
          <span data-trazo className="kp-art-orbit" />
          <span data-trazo className="kp-art-disc" />
          <span data-trazo className="kp-art-line" />
        </div>
        <p data-trazo className={cn("kp-direction-type", idea.length > 42 && "kp-direction-type-long")}>
          {idea}
        </p>
        <div className="kp-direction-bottom">
          <span>Una idea. Tres formas de sentirla.</span>
          <span aria-hidden="true">
            {String(CREATIVE_DIRECTIONS.indexOf(direction) + 1).padStart(2, "0")} / 03
          </span>
        </div>
      </div>
      <fieldset className="grid grid-cols-3 gap-2">
        <legend className="sr-only">Dirección visual</legend>
        {CREATIVE_DIRECTIONS.map((option) => (
          <label
            key={option.id}
            className={cn(
              "relative cursor-pointer rounded-control border px-3 py-3 text-center text-14 font-medium transition-colors duration-(--dur-hover) kp-hover:border-accent",
              direction.id === option.id
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-surface text-text-muted",
            )}
          >
            <input
              type="radio"
              name="direccion-portada"
              value={option.id}
              checked={direction.id === option.id}
              onChange={() => {
                setDirectionId(option.id);
                setReplay((value) => value + 1);
              }}
              className="absolute inset-0 size-full cursor-pointer appearance-none rounded-control outline-none kp-focus:outline-2 kp-focus:outline-offset-2 kp-focus:outline-accent kp-focus:outline-solid"
            />
            {option.label}
          </label>
        ))}
      </fieldset>
      <p className="text-14 text-text-muted" aria-live="polite">
        {direction.description}
      </p>
      <Input
        label="Prueba con tus palabras"
        value={text}
        maxLength={IDEA_LIMIT}
        onChange={(event) => setText(event.target.value)}
        placeholder={DEFAULT_IDEA}
      />
      <div className="flex flex-wrap gap-3">
        <Button variant="secundario" icon={Play} onClick={() => setReplay((value) => value + 1)}>
          Reproducir
        </Button>
        <Button asChild className="grow">
          <Link href={`${builderHref}?${search}#tu-texto`}>
            Crear con esta dirección <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
      <p className="text-12 text-text-muted">
        Boceto tipográfico. Continúa para combinar efectos y ver tu web.
      </p>
    </section>
  );
}
