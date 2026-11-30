import type { SVGProps } from "react";

/** Marca propia: escuadra, compás y plano que convergen en una A. */
export function ArchitectMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="none" role="img" aria-label="Arquitecto final · Kinetic" {...props}>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="var(--stage)" />
      <path
        d="M13 48h38M17 15v35M12 22h39M25 12v40M39 12v40M49 15v35"
        stroke="var(--stage-muted)"
        strokeOpacity=".2"
      />
      <path
        d="m17 47 15-31 15 31M24 34h16"
        stroke="var(--on-stage)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="16" r="3" fill="var(--accent)" />
      <path
        d="m40 47 4 4 8-9"
        stroke="var(--accent)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
