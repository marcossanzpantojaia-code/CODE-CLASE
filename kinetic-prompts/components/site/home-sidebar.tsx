import { BookOpen, Home, LayoutDashboard, PenLine, Sparkles } from "lucide-react";
import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { APARTADOS } from "@/lib/apartados";

import { ApartadoIcon } from "./apartado-icon";
import { KineticMark } from "./kinetic-mark";

/** `available`: apartados con piezas publicadas. Los demás llevan a su tarjeta de la biblioteca. */
function HomeNavigation({ builderHref, available }: { builderHref: string; available: string[] }) {
  return (
    <nav aria-label="Herramientas de Kinetic" className="kp-home-navigation">
      <Link href="/" aria-current="page" className="kp-home-nav-link is-current">
        <Icon icon={Home} />
        <span>Inicio</span>
      </Link>
      <Link href={builderHref} className="kp-home-nav-link">
        <Icon icon={Sparkles} />
        <span>Crear web</span>
      </Link>
      <p className="kp-home-nav-label">TUS APARTADOS</p>
      <Link href={`${builderHref}#asistente`} className="kp-home-nav-link">
        <Icon icon={Sparkles} />
        <span>Arquitecto final</span>
      </Link>
      <Link href={`${builderHref}#pizarra`} className="kp-home-nav-link">
        <Icon icon={LayoutDashboard} />
        <span>Pizarra</span>
      </Link>
      {APARTADOS.map((apartado) => (
        <Link
          key={apartado.id}
          href={
            available.includes(apartado.id)
              ? `${builderHref}#paso-${apartado.id}`
              : `/animaciones#${apartado.id}`
          }
          className="kp-home-nav-link"
        >
          <span className="kp-home-nav-icon">
            <ApartadoIcon id={apartado.id} />
          </span>
          <span>{apartado.label}</span>
        </Link>
      ))}
      <div className="kp-home-nav-divider" />
      <Link href="/animaciones" className="kp-home-nav-link">
        <Icon icon={BookOpen} />
        <span>Biblioteca de efectos</span>
      </Link>
      <Link href={`${builderHref}#tu-texto`} className="kp-home-nav-link">
        <Icon icon={PenLine} />
        <span>Tu texto y estética</span>
      </Link>
    </nav>
  );
}

function HomeBrand() {
  return (
    <Link href="/" aria-label="Kinetic Prompts · Inicio" className="kp-home-brand">
      <span className="kp-home-brand-mark">
        <KineticMark className="size-8" />
      </span>
      <span>Kinetic Prompts</span>
    </Link>
  );
}

export function HomeSidebar({
  builderHref,
  knowledge,
  available,
}: {
  builderHref: string;
  knowledge: number;
  available: string[];
}) {
  return (
    <>
      <aside className="kp-home-sidebar" aria-label="Navegación del estudio">
        <HomeBrand />
        <div className="kp-home-sidebar-scroll">
          <HomeNavigation builderHref={builderHref} available={available} />
        </div>
        <p className="kp-home-sidebar-note">
          {knowledge} fichas de conocimiento.
          <br />
          Un estudio para crear a tu manera.
        </p>
      </aside>
      <header className="kp-home-mobile-header">
        <HomeBrand />
        <details className="kp-home-mobile-menu">
          <summary>Menú</summary>
          <HomeNavigation builderHref={builderHref} available={available} />
        </details>
      </header>
    </>
  );
}
