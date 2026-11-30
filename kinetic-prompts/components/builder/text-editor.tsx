"use client";

import { RotateCcw, Type } from "lucide-react";
import { useId, useState } from "react";

import type { GalleryItem } from "@/components/catalog/types";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import { CopyButton } from "@/components/ui/copy-button";
import { Icon } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";
import { disabledState, fieldBase, fieldLabel, focusRing, stateTransition } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { composeTextPrompt, headlineContrast } from "@/lib/compose";
import type { StackId } from "@/lib/prompt-render";
import {
  DEFAULT_TEXT_BACKGROUND,
  TEXT_LIMIT,
  TEXT_MOTIONS,
  textAesthetic,
  type TextStyle,
} from "@/lib/text-style";

import { CustomHeadline } from "./custom-headline";

export function TextEditor({
  text,
  onTextChange,
  style,
  onStyleChange,
  typographies,
  pair,
  onPairChange,
  stack,
  background = DEFAULT_TEXT_BACKGROUND,
}: {
  text: string;
  onTextChange: (text: string) => void;
  style: TextStyle;
  onStyleChange: (style: TextStyle) => void;
  typographies: GalleryItem[];
  pair: string;
  onPairChange: (pair: string) => void;
  stack: StackId;
  background?: string;
}) {
  const id = useId();
  const [replay, setReplay] = useState(0);
  const pairs = [
    ...new Set(
      typographies.flatMap((item) => {
        const options = item.params.find((param) => param.id === "pair");
        return options?.type === "select" ? options.options : [];
      }),
    ),
  ];
  const fontsCss = [
    ...new Set(
      typographies.flatMap((item) =>
        item.demo ? [item.demo.replace(/index\.html$/, "fuentes/fuentes.css")] : [],
      ),
    ),
  ];
  const prompt = composeTextPrompt({ text, pair, style, stack });
  const contrast = headlineContrast(background, style.color);

  return (
    <section
      id="tu-texto"
      aria-labelledby="titulo-tu-texto"
      className="flex scroll-mt-(--builder-sticky-offset) flex-col gap-6 rounded-panel border border-border bg-surface p-4 md:p-6"
    >
      {fontsCss.map((href) => (
        <link key={href} rel="stylesheet" href={href} precedence="default" />
      ))}
      <header className="flex flex-col gap-2">
        <span className="flex items-center gap-2 text-12 font-medium text-text-muted">
          <Icon icon={Type} /> HECHO A TU MANERA
        </span>
        <h2 id="titulo-tu-texto" className="text-28">
          Tu texto, tu estilo
        </h2>
        <p className="text-14 text-text-muted">
          Escribe tu idea, elige cómo se ve y llévatela en un prompt. También aparecerá como titular de tu
          web.
        </p>
      </header>
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className={fieldLabel}>
          ¿Qué quieres decir?
        </label>
        <textarea
          id={id}
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          placeholder="Las buenas ideas merecen una gran web."
          maxLength={TEXT_LIMIT}
          rows={3}
          aria-describedby={`${id}-ayuda`}
          className={cn(fieldBase, focusRing, stateTransition, disabledState, "h-auto resize-y py-3 text-16")}
        />
        <p id={`${id}-ayuda`} className="flex flex-wrap justify-between gap-2 text-12 text-text-muted">
          <span>Tu texto se conserva tal como lo escribes.</span>
          <span>
            {text.length} / {TEXT_LIMIT}
          </span>
        </p>
      </div>
      {pairs.length ? (
        <fieldset className="flex min-w-0 flex-col gap-3">
          <legend className="mb-3 text-14 font-medium">Elige una estética · {pairs.length} opciones</legend>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {pairs.map((option) => (
              <label
                key={option}
                data-pareja={option}
                className={cn(
                  "relative flex cursor-pointer flex-col gap-2 rounded-card border p-4",
                  stateTransition,
                  "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
                  pair === option
                    ? "border-accent bg-surface-2"
                    : "border-border kp-hover:border-border-strong",
                )}
              >
                <input
                  type="radio"
                  name={`${id}-estetica`}
                  value={option}
                  checked={pair === option}
                  onChange={() => onPairChange(option)}
                  className="sr-only"
                />
                <span className="kp-custom-headline text-40" aria-hidden="true">
                  Aa
                </span>
                <span className="text-14 font-medium">{textAesthetic(option)}</span>
                <span className="text-12 text-text-muted">{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ColorPicker
          label="Color de tu texto"
          value={style.color}
          onValueChange={(color) => onStyleChange({ ...style, color })}
        />
        <Select
          label="Movimiento"
          value={style.motion}
          options={[...TEXT_MOTIONS]}
          onValueChange={(motion) => onStyleChange({ ...style, motion: motion as TextStyle["motion"] })}
        />
        <Select
          label="Alineación"
          value={style.alignment}
          options={[
            { value: "left", label: "A la izquierda" },
            { value: "center", label: "Centrado" },
          ]}
          onValueChange={(alignment) =>
            onStyleChange({ ...style, alignment: alignment as TextStyle["alignment"] })
          }
        />
      </div>
      {contrast && !contrast.ok ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 text-14">
          <p className="text-warning">El texto tiene poco contraste con el fondo elegido.</p>
          <Button
            variant="secundario"
            onClick={() => onStyleChange({ ...style, color: contrast.suggestion })}
          >
            Mejorar contraste
          </Button>
        </div>
      ) : null}
      <div
        data-pareja={pair}
        style={{ backgroundColor: background }}
        className="flex min-h-64 min-w-0 flex-col justify-center gap-4 rounded-card border border-border bg-bg p-6 md:p-8"
        aria-label="Vista previa de tu texto"
      >
        <span className="text-12 text-stage-muted">VISTA PREVIA</span>
        <CustomHeadline
          text={text.trim() ? text : "Las buenas ideas merecen una gran web."}
          style={style}
          preview
          replay={replay}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <CopyButton
          source={prompt}
          label="Copiar prompt de mi texto"
          what="Prompt de tu texto"
          disabled={!text.trim()}
        />
        <Button
          variant="secundario"
          icon={RotateCcw}
          onClick={() => setReplay((value) => value + 1)}
          disabled={style.motion === "quieto"}
        >
          Repetir
        </Button>
      </div>
      <details className="rounded-card border border-border bg-surface-2">
        <summary className={cn("cursor-pointer rounded-card px-4 py-3 text-14 font-medium", focusRing)}>
          Ver prompt de mi texto
        </summary>
        <pre className="max-h-96 overflow-auto px-4 pb-4 font-mono text-12 leading-mono whitespace-pre-wrap">
          {prompt}
        </pre>
      </details>
    </section>
  );
}
