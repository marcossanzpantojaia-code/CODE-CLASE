# Color liso

> Un fondo de un solo color, quieto, que deja todo el protagonismo al contenido.

## 1. Objetivo visual

Un fondo de un solo color, {{base}}, quieto, que cubre toda la ventana por detrás del contenido. Es un fondo **quieto**: no tiene animación ni transiciones.

## 2. Stack

Solo CSS. Sin JavaScript, sin imágenes y sin dependencias.

## 3. Estructura

Mira primero el proyecto: dónde se define el fondo de la página o de la sección y cómo se organizan los estilos. Pon el color en `background-color` del elemento raíz de la web o de la sección (no hace falta una capa aparte).

<!-- solo: nextjs -->
En Next.js (App Router), ponlo en los estilos globales o en el layout de la sección; no hace falta un componente de cliente.
<!-- fin -->
<!-- solo: astro -->
En Astro, ponlo en los estilos del layout o de la sección; no hace falta ningún script.
<!-- fin -->
<!-- solo: html -->
En HTML de varias páginas, ponlo en la hoja de estilos común para que todas las páginas lo compartan.
<!-- fin -->

## 4. Comportamiento paso a paso

Pinta el fondo con {{base}} y no lo animes: no hay transiciones ni cambios con el scroll. Si el diseño alterna secciones, cada una puede llevar su propio color liso.

## 5. Parámetros configurables

- Color del fondo: {{base}}.

## 6. Responsive

El fondo cubre toda la ventana de 390 a 1440 px y más, sin costuras ni huecos al hacer scroll. No uses `background-attachment: fixed` (en móvil provoca repintados); si el fondo debe quedarse quieto al hacer scroll, usa una capa `position: fixed`.

## 7. Accesibilidad

El fondo es decorativo (`aria-hidden="true"`, sin contenido). El texto que va encima llega a 4,5:1 en el peor punto del fondo: elige tinta clara u oscura según el contraste. Como no se mueve, ya respeta `prefers-reduced-motion`.

## 8. Rendimiento

Se pinta una sola vez: no hay coste por fotograma. Sin imágenes que descargar ni filtros sobre toda la pantalla.

## 9. Criterios de validación

- No hay ninguna animación en el fondo.
- El texto llega a 4,5:1 sobre {{base}}.
