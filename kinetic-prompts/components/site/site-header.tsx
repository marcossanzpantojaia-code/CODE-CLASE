"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { KineticMark } from "./kinetic-mark";

const navLink =
  "px-2 py-2 text-14 font-medium underline-offset-4 transition-colors duration-(--dur-hover) ease-kp outline-none kp-focus:outline-2 kp-focus:outline-solid kp-focus:outline-offset-2 kp-focus:outline-accent kp-hover:text-accent kp-hover:underline kp-active:text-accent-press";

export function SiteHeader({ count }: { count: number }) {
  const pathname = usePathname();
  // Dentro de la vista de revisión (solo en desarrollo) se sigue en ella; en el resto, al constructor publicado.
  const builder = pathname.startsWith("/revision") ? "/revision" : "/crear";
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-bg">
      <div className="mx-auto flex h-full max-w-page items-center justify-between gap-4 px-4 md:px-6">
        <Link
          href="/"
          aria-label="Kinetic Prompts"
          className="flex items-center gap-3 rounded-control outline-none kp-focus:outline-2 kp-focus:outline-offset-2 kp-focus:outline-accent kp-focus:outline-solid"
        >
          <span aria-hidden="true" className="grid size-8 place-items-center text-accent">
            <KineticMark className="size-6" />
          </span>
          <span className="font-display text-20 tracking-display text-text max-sm:sr-only">
            Kinetic <span className="font-normal">Prompts</span>
          </span>
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            className={cn(navLink, pathname === "/" ? "text-accent" : "text-text-muted")}
          >
            Inicio
          </Link>
          <Link
            href="/animaciones"
            aria-current={pathname === "/animaciones" ? "page" : undefined}
            className={cn(navLink, pathname === "/animaciones" ? "text-accent" : "text-text-muted")}
          >
            Biblioteca <span className="sr-only">de {count} efectos</span>
          </Link>
          <Link
            href={builder}
            aria-current={pathname === builder ? "page" : undefined}
            className={cn(navLink, pathname === builder ? "text-accent" : "text-text")}
          >
            Crear web
          </Link>
        </nav>
      </div>
    </header>
  );
}
