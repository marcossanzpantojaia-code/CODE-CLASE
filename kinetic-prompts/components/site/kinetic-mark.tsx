/** Trazo propio: una K abierta, con el brazo inferior desplazado. */
export function KineticMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
      <path d="M9 7V33M30 7L16 20L30 33" stroke="currentColor" strokeWidth="5" />
      <path d="M31 19L37 25" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}
