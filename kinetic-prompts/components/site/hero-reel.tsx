"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";

import { Icon } from "@/components/ui/icon";
import type { ReelClip } from "@/lib/portada";

const STRIPS = 7;

/**
 * Portada: una bobina con los vídeos de nuestras piezas validadas. Entre pieza y pieza, un corte de persianas
 * (solo transform): las bandas cubren la escena, se cambia el vídeo debajo y se retiran por el otro lado.
 * El ritmo lo marca la barra de progreso (su animación termina → corte), así la pausa lo detiene todo.
 * Con movimiento reducido no se reproduce nada: póster fijo y botones para pasar de pieza.
 */
export function HeroReel({
  clips,
  pieces,
  builderHref = "/crear",
}: {
  clips: ReelClip[];
  pieces: number;
  builderHref?: string;
}) {
  const [index, setIndex] = useState(0);
  const [layer, setLayer] = useState(0); // capa visible (0 o 1)
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [cut, setCut] = useState<"" | "in" | "out">("");
  const videos = [useRef<HTMLVideoElement>(null), useRef<HTMLVideoElement>(null)];
  const sources = useRef<[number, number]>([0, clips.length > 1 ? 1 : 0]);
  const pending = useRef<number | null>(null);
  const [, force] = useState(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const play = useCallback((video: HTMLVideoElement | null) => {
    if (!video) return;
    try {
      const result = video.play();
      if (result && typeof result.catch === "function") result.catch(() => {});
    } catch {
      /* sin reproducción automática (navegador o entorno de pruebas): queda el póster */
    }
  }, []);

  // Reproduce solo la capa visible, y solo si no hay pausa ni movimiento reducido.
  useEffect(() => {
    videos.forEach((ref, i) => {
      const video = ref.current;
      if (!video) return;
      if (i === layer && !paused && !reduced) play(video);
      else video.pause();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layer, paused, reduced, index, play]);

  const go = useCallback(
    (next: number) => {
      if (clips.length < 2 || cut) return;
      const target = (next + clips.length) % clips.length;
      const hidden = 1 - layer;
      sources.current[hidden] = target;
      force((n) => n + 1); // pinta la capa oculta con la pieza siguiente (se precarga debajo)
      pending.current = target;
      if (reduced) {
        setLayer(hidden);
        setIndex(target);
        pending.current = null;
        return;
      }
      setCut("in");
    },
    [clips.length, cut, layer, reduced],
  );

  // Fin de cada mitad del corte: al cubrir, cambia la capa; al descubrir, termina.
  const onStripEnd = (strip: number) => {
    if (strip !== STRIPS - 1) return;
    if (cut === "in" && pending.current !== null) {
      setLayer((l) => 1 - l);
      setIndex(pending.current);
      pending.current = null;
      setCut("out");
    } else if (cut === "out") setCut("");
  };

  if (!clips.length) return null;
  const clip = clips[index]!;
  const counter = `${String(index + 1).padStart(2, "0")} / ${String(clips.length).padStart(2, "0")}`;

  return (
    <section className="kp-reel" aria-labelledby="portada" data-paused={paused || reduced || undefined}>
      <div className="kp-reel-stage" aria-hidden="true">
        {videos.map((ref, i) => {
          const source = clips[sources.current[i]]!;
          return (
            <video
              key={i}
              ref={ref}
              className="kp-reel-video"
              data-visible={layer === i || undefined}
              src={source.videoMp4 && !source.video ? source.videoMp4 : source.video}
              poster={source.poster}
              muted
              loop
              playsInline
              preload={layer === i ? "auto" : "metadata"}
              tabIndex={-1}
            />
          );
        })}
        <div className="kp-reel-strips" data-cut={cut || undefined}>
          {Array.from({ length: STRIPS }, (_, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties} onAnimationEnd={() => onStripEnd(i)} />
          ))}
        </div>
        <div className="kp-reel-scrim" />
      </div>

      <div className="kp-reel-content">
        <p className="kp-reel-eyebrow">{pieces} piezas verificadas · en movimiento</p>
        <h1 id="portada" className="kp-reel-title">
          KINETIC <br />
          PROMPTS.
        </h1>
        <p className="kp-reel-lead">Webs que se mueven como cine. Elige las piezas, combínalas y hazla tuya.</p>
        <div className="kp-reel-actions">
          <Link href={builderHref} className="kp-reel-primary">
            Crear mi web <Icon icon={ArrowUpRight} className="size-5" />
          </Link>
          <Link href="/premium" className="kp-reel-secondary">
            Ver Premium
          </Link>
        </div>
      </div>

      <div className="kp-reel-now">
        <div className="kp-reel-now-text" aria-live="polite">
          <span className="kp-reel-counter">{counter}</span>
          <span className="kp-reel-piece">{clip.title}</span>
          <span className="kp-reel-category">{clip.categoryLabel}</span>
        </div>
        <div className="kp-reel-controls">
          <button type="button" className="kp-reel-button" onClick={() => go(index - 1)} aria-label="Pieza anterior">
            <Icon icon={ChevronLeft} className="size-5" />
          </button>
          {!reduced ? (
            <button
              type="button"
              className="kp-reel-button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Reanudar la bobina" : "Pausar la bobina"}
              aria-pressed={paused}
            >
              <Icon icon={paused ? Play : Pause} className="size-5" />
            </button>
          ) : null}
          <button type="button" className="kp-reel-button" onClick={() => go(index + 1)} aria-label="Pieza siguiente">
            <Icon icon={ChevronRight} className="size-5" />
          </button>
        </div>
        <div className="kp-reel-progress" aria-hidden="true">
          {!reduced ? <span key={index} onAnimationEnd={() => go(index + 1)} /> : null}
        </div>
      </div>
    </section>
  );
}
