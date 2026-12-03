"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Popover } from "radix-ui";
import { type CSSProperties, useEffect, useRef, useState } from "react";

import { Icon } from "@/components/ui/icon";
import { KineticMark } from "@/components/site/kinetic-mark";

export type Seccion = "inicio" | "biblioteca" | "crear" | "premium";

const DESTINOS: { id: Seccion; label: string; href: string }[] = [
  { id: "inicio", label: "Inicio", href: "/" },
  { id: "biblioteca", label: "Biblioteca", href: "/animaciones" },
  { id: "crear", label: "Crear web", href: "/crear" },
  { id: "premium", label: "Premium", href: "/premium" },
];

/** Texto que rueda al pasar el ratón: el original sube y entra su copia desde abajo. */
function Rueda({ children }: { children: string }) {
  return (
    <span className="kp-c-rueda">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

/**
 * Cabecera de estudio (CASE-005 §4, con nuestra identidad): marca a la izquierda y, a la derecha, sonido,
 * «Crear mi web» y «Menú». El menú no tapa la página: despliega tres tarjetas apiladas bajo el botón
 * (destinos, Premium y el asistente). En móvil ocupa la pantalla sobre el color de escena.
 * Accesible: Popover modal de Radix (foco atrapado, Esc cierra y el foco vuelve al botón).
 */
export function Cabecera({
  actual,
  builderHref = "/crear",
  sonido,
  onSonido,
}: {
  actual?: Seccion;
  builderHref?: string;
  sonido?: boolean;
  onSonido?: () => void;
}) {
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (abierto) root.dataset.menuAbierto = "1";
    else delete root.dataset.menuAbierto;
    return () => {
      delete root.dataset.menuAbierto;
    };
  }, [abierto]);

  return (
    <header className="kp-c">
      <Link href="/" aria-label="Kinetic Prompts · Inicio" className="kp-c-marca">
        <KineticMark className="kp-c-k" />
        <span className="kp-c-nombre">Kinetic Prompts</span>
      </Link>
      <div className="kp-c-acciones">
        {onSonido ? <BotonSonido activo={!!sonido} onClick={onSonido} /> : null}
        <Link href={builderHref} className="kp-c-crear">
          <Rueda>Crear mi web</Rueda>
          <span className="kp-c-punto" aria-hidden="true" />
        </Link>
        <Popover.Root open={abierto} onOpenChange={setAbierto} modal>
          <Popover.Trigger className="kp-c-menu" data-abierto={abierto || undefined}>
            <span className="kp-c-menu-texto">
              <span>Menú</span>
              <span aria-hidden="true">Cerrar</span>
            </span>
            <span className="kp-c-puntos" aria-hidden="true">
              <span />
              <span />
            </span>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              className="kp-m"
              align="end"
              sideOffset={8}
              collisionPadding={16}
              aria-label="Menú"
            >
              <nav aria-label="Principal" className="kp-m-tarjeta kp-m-destinos">
                <ul>
                  {DESTINOS.map((d, i) => (
                    <li key={d.id} style={{ "--i": i } as CSSProperties}>
                      <Link
                        href={d.id === "crear" ? builderHref : d.href}
                        aria-current={actual === d.id ? "page" : undefined}
                        onClick={() => setAbierto(false)}
                      >
                        <Rueda>{d.label}</Rueda>
                        {actual === d.id ? <span className="kp-m-actual" aria-hidden="true" /> : null}
                        <Icon icon={ArrowRight} className="kp-m-flecha" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="kp-m-tarjeta kp-m-premium" style={{ "--i": 4 } as CSSProperties}>
                <p className="kp-m-titulo">
                  Todas las webs premium,
                  <br />
                  una suscripción.
                </p>
                <p className="kp-m-texto">
                  Elige letra, colores y transiciones. Sin prompts y sin tocar código.
                </p>
                <Link href="/premium" className="kp-m-ir" onClick={() => setAbierto(false)}>
                  Ver Premium <Icon icon={ArrowRight} className="size-4" />
                </Link>
              </div>
              <Link
                href={`${builderHref}#asistente`}
                className="kp-m-tarjeta kp-m-oscura"
                style={{ "--i": 5 } as CSSProperties}
                onClick={() => setAbierto(false)}
              >
                <KineticMark className="kp-m-k" />
                <span className="kp-m-oscura-texto">
                  <Rueda>Arquitecto final</Rueda>
                </span>
                <Icon icon={ArrowUpRight} className="size-4" />
              </Link>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      </div>
    </header>
  );
}

/** Botón de sonido con una onda dibujada en canvas: plana si está apagado, viva si suena. */
function BotonSonido({ activo, onClick }: { activo: boolean; onClick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fuerza = useRef(activo ? 1 : 0);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let t = 0;
    const dibujar = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      fuerza.current += ((activo ? 1 : 0) - fuerza.current) * 0.12;
      t += reducido ? 0 : 0.06;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = getComputedStyle(canvas).color;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let x = 0; x <= w; x += 1) {
        const u = x / w;
        const env = Math.sin(Math.PI * u);
        const y = h / 2 + Math.sin(u * 14 - t * 3) * env * (h * 0.32) * fuerza.current;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      if (!reducido && (activo || fuerza.current > 0.01)) raf = requestAnimationFrame(dibujar);
    };
    dibujar();
    return () => cancelAnimationFrame(raf);
  }, [activo]);

  return (
    <button type="button" className="kp-c-sonido" aria-pressed={activo} aria-label="Sonido" onClick={onClick}>
      <canvas ref={ref} aria-hidden="true" />
    </button>
  );
}
