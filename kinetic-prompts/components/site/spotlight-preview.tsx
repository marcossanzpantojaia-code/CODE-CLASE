"use client";

import { Play, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";

import type { GalleryItem } from "@/components/catalog/types";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { paramDefaults } from "@/lib/compose";
import { renderPrompt, selectStack } from "@/lib/prompt-render";

export function SpotlightPreview({ item }: { item: GalleryItem }) {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const values = paramDefaults(item.params);
  const prompt = renderPrompt(selectStack(item.promptTemplate, "auto"), { ...values, title: item.title });
  const replay = () => {
    frame.current?.contentWindow?.postMessage({ type: "kp:params", params: values }, "*");
    frame.current?.contentWindow?.postMessage({ type: "kp:replay" }, "*");
  };
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-panel bg-stage p-3 text-on-stage md:p-4">
      <div className="flex items-center justify-between gap-3 px-2 py-2 text-12 text-stage-muted">
        <span>Un vistazo a lo que puedes crear</span>
        <span className="rounded-full border border-stage-muted px-2 py-1">Demo</span>
      </div>
      <div className="relative aspect-16/10 overflow-hidden rounded-card bg-surface-2">
        {item.poster ? (
          // eslint-disable-next-line @next/next/no-img-element -- recurso WebP optimizado del catálogo
          <img
            src={item.poster}
            alt={`Vista previa de ${item.title}`}
            className="absolute inset-0 size-full object-cover"
          />
        ) : null}
        {playing && item.demo ? (
          <iframe
            ref={frame}
            src={`${item.demo}?loop=0`}
            title={`Demo de ${item.title}`}
            sandbox="allow-scripts"
            tabIndex={-1}
            aria-hidden="true"
            inert
            className="pointer-events-none absolute top-0 left-0 h-(--effect-card-frame-height) w-full scheme-light"
            onLoad={replay}
          />
        ) : null}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 px-2 pb-2">
        <div className="flex flex-col gap-1">
          <p className="text-16 font-medium">{item.title}</p>
          <p className="text-12 text-stage-muted">
            {item.categoryLabel} · {item.levelLabel}
          </p>
        </div>
        <Button
          icon={playing ? RotateCcw : Play}
          variant="primario"
          onClick={() => (playing ? replay() : setPlaying(true))}
        >
          {playing ? "Repetir" : "Ver en movimiento"}
        </Button>
      </div>
      <div className="border-t border-stage-muted px-2 pt-4 pb-2">
        <CopyButton
          source={prompt}
          label="Copiar este efecto"
          what={`Prompt de ${item.title}`}
          className="w-full"
        />
      </div>
    </div>
  );
}
