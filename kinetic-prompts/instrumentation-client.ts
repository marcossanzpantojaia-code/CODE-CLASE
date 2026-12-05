/**
 * Se ejecuta en el navegador antes de que React hidrate la página (convención `instrumentation-client` de Next).
 *
 * Paso entre apartados: si la pantalla cambia de tamaño justo durante la transición (al girar el móvil, por
 * ejemplo), Chrome la cancela y la página cambia igual, solo que sin animación. React no lo trata como un error y lo
 * calla, pero compara el texto exacto, y Chrome ahora añade el motivo al final («… Viewport size changed»): el React
 * que trae nuestra versión de Next no lo reconoce y Next lo lanza como «Uncaught InvalidStateError» en la consola y
 * en el aviso de errores de desarrollo. Aquí se callan los mismos textos que el React de Next 16.5 ya da por buenos,
 * y solo esos: «… Snapshot capture failed» o «… Animation start failed» siguen saliendo, porque esos sí son errores
 * (dos elementos con el mismo view-transition-name, por ejemplo). Escucha en la fase de captura para ir antes que
 * el aviso de errores de Next. Sobra al actualizar a Next 16.5 o posterior. Lo prueba tests/e2e/crear.spec.ts.
 */
const TRANSICION_CANCELADA_SIN_ERROR = new Set([
  "Transition was aborted because of invalid state.",
  "Transition was aborted because of invalid state. Document hidden",
  "Transition was aborted because of invalid state. Viewport size changed",
  "Skipped ViewTransition due to document being hidden",
  "Skipped view transition due to viewport resize",
]);

window.addEventListener(
  "error",
  (event) => {
    const error: unknown = event.error;
    const mensaje = error && typeof error === "object" && "message" in error ? String(error.message) : "";
    if (!TRANSICION_CANCELADA_SIN_ERROR.has(mensaje)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  },
  { capture: true },
);
