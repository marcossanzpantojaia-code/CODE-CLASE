import { type ReactNode, ViewTransition } from "react";

/**
 * Paso entre apartados con las View Transitions de React (styles/movimiento.css): la página que se va sube un
 * poco y se funde, la nueva sube y aparece, y una línea del color de acento barre la pantalla de abajo arriba.
 *
 * Va en cada página, alrededor de su `<main>` (en el layout no serviría: los layouts no se montan de nuevo al
 * navegar). Las dos páginas comparten nombre y forman pareja (`share`): con Cache Components, Next guarda la
 * página anterior oculta en un `<Activity>` y React no anima la entrada de la nueva por separado, pero sí la
 * pareja. Si la otra ruta no tiene Paso, la que se va se funde igual (`exit`). Con `default="none"`, los
 * demás cambios de la página (filtros, pasos, Suspense) no la animan.
 */
export function Paso({ children }: { children: ReactNode }) {
  return (
    <>
      <ViewTransition name="kp-filo" share="kp-filo" default="none">
        <span className="kp-paso-filo" aria-hidden="true" />
      </ViewTransition>
      <ViewTransition name="kp-pagina" share="kp-paso" exit="kp-sale" default="none">
        {children}
      </ViewTransition>
    </>
  );
}

/** Cabecera anclada: durante el paso, la nueva sustituye a la anterior sin moverse y queda por encima. */
export function Ancla({ children }: { children: ReactNode }) {
  return (
    <ViewTransition name="kp-cabecera" share="kp-ancla" default="none">
      {children}
    </ViewTransition>
  );
}
