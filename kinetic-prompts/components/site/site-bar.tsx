"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { type CSSProperties, useEffect, useRef, useState } from "react";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

import { KineticMark } from "./kinetic-mark";

export type BarSection = "inicio" | "biblioteca" | "crear" | "premium";
export type MenuApartado = { id: string; label: string; count: number };

type Destino = { id: string; label: string; href: string; imagen: string; nota: string };

/**
 * Barra de la app y menú a pantalla completa (docs/REDISENO_APP.md).
 * La barra es fina y gana la translucidez permitida al bajar. El menú entra como una cortina con el borde
 * curvo (la pieza MENU-001 del catálogo, hecha solo con transform) y enseña la imagen del destino activo.
 */
export function SiteBar({
  current,
  builderHref = "/crear",
  apartados,
  pieces,
}: {
  current?: BarSection;
  builderHref?: string;
  apartados: MenuApartado[];
  pieces: number;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const destinos: Destino[] = [
    { id: "biblioteca", label: "Biblioteca", href: "/animaciones", imagen: "/app/caminos/biblioteca-900.webp", nota: `${pieces} efectos` },
    { id: "crear", label: "Crear web", href: builderHref, imagen: "/app/caminos/crear-900.webp", nota: "Con tu texto" },
    { id: "premium", label: "Premium", href: "/premium", imagen: "/app/caminos/premium-900.webp", nota: "Webs completas" },
    { id: "pizarra", label: "Pizarra", href: `${builderHref}#pizarra`, imagen: "/app/caminos/crear-900.webp", nota: "Ordena tus ideas" },
    { id: "arquitecto", label: "Arquitecto final", href: `${builderHref}#asistente`, imagen: "/app/caminos/biblioteca-900.webp", nota: "Te guía paso a paso" },
  ];

  const links: { id: BarSection; label: string; href: string }[] = [
    { id: "biblioteca", label: "Biblioteca", href: "/animaciones" },
    { id: "crear", label: "Crear web", href: builderHref },
    { id: "premium", label: "Premium", href: "/premium" },
  ];

  return (
    <header className="kp-bar" data-scrolled={scrolled || undefined}>
      <div className="kp-bar-inner">
        <Link href="/" aria-label="Kinetic Prompts · Inicio" className="kp-bar-brand">
          <span className="kp-bar-mark" aria-hidden="true">
            <KineticMark className="size-6" />
          </span>
          <span className="max-sm:sr-only">Kinetic Prompts</span>
        </Link>
        <nav aria-label="Principal" className="kp-bar-nav">
          {links.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              aria-current={current === link.id ? "page" : undefined}
              className={cn("kp-bar-link", link.id === "premium" && "is-premium")}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className="kp-bar-menu-button">
            <Icon icon={Menu} className="size-5" />
            <span>Menú</span>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Content className="kp-menu" aria-describedby={undefined}>
              <MenuPanel destinos={destinos} apartados={apartados} pieces={pieces} onNavigate={() => setOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}

function MenuPanel({
  destinos,
  apartados,
  pieces,
  onNavigate,
}: {
  destinos: Destino[];
  apartados: MenuApartado[];
  pieces: number;
  onNavigate: () => void;
}) {
  const [active, setActive] = useState(destinos[0]!.id);
  const panel = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  // El marco de la imagen sigue al puntero con inercia (transición CSS sobre transform).
  const follow = (event: React.PointerEvent) => {
    const el = panel.current;
    if (!el || event.pointerType !== "mouse" || frame.current) return;
    const { clientX, clientY } = event;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--px", ((clientX - r.left) / r.width - 0.5).toFixed(3));
      el.style.setProperty("--py", ((clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  };

  return (
    <div ref={panel} className="kp-menu-panel" onPointerMove={follow}>
      <div className="kp-menu-curve" aria-hidden="true" />
      <div className="kp-menu-top">
        <Dialog.Title className="kp-menu-label">Menú</Dialog.Title>
        <Dialog.Close className="kp-menu-close">
          <span>Cerrar</span>
          <Icon icon={X} className="size-5" />
        </Dialog.Close>
      </div>
      <div className="kp-menu-body">
        <nav aria-label="Destinos" className="kp-menu-destinos">
          <ol>
            {destinos.map((destino, i) => (
              <li key={destino.id} className="kp-menu-line" style={{ "--i": i } as CSSProperties}>
                <Link
                  href={destino.href}
                  className="kp-menu-destino"
                  data-active={active === destino.id || undefined}
                  onPointerEnter={() => setActive(destino.id)}
                  onFocus={() => setActive(destino.id)}
                  onClick={onNavigate}
                >
                  <span className="kp-menu-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="kp-menu-name">{destino.label}</span>
                  <span className="kp-menu-note">{destino.nota}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <div className="kp-menu-side">
          <div className="kp-menu-preview" aria-hidden="true">
            {destinos.map((destino) => (
              // Imagen decorativa del destino activo (las demás quedan transparentes).
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={destino.id}
                src={destino.imagen}
                alt=""
                loading="lazy"
                decoding="async"
                data-active={active === destino.id || undefined}
              />
            ))}
          </div>
          <nav aria-label="Apartados de la biblioteca" className="kp-menu-apartados">
            <p className="kp-menu-label">Apartados</p>
            <ul>
              {apartados.map((apartado, i) => (
                <li key={apartado.id} className="kp-menu-line" style={{ "--i": i + destinos.length } as CSSProperties}>
                  <Link href={`/animaciones#${apartado.id}`} onClick={onNavigate}>
                    <span>{apartado.label}</span>
                    <span className="kp-menu-count">{apartado.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="kp-menu-foot">
        <span>{pieces} piezas verificadas, todas con su prompt.</span>
        <Link href="/premium" onClick={onNavigate} className="kp-menu-foot-link">
          Descubrir Premium <Icon icon={ArrowUpRight} className="size-4" />
        </Link>
      </div>
    </div>
  );
}
