# Halo de luz

> Una luz suave quieta en una zona de la pantalla, sobre un fondo oscuro, sin animación.

## 1. Objetivo visual

Un fondo {{base}} con una luz suave de color {{color}}, quieta, en la zona «{{position}}», de un tamaño del {{size}} % de la pantalla. Es un fondo **quieto**: no tiene animación ni transiciones.

## 2. Stack

Solo CSS. Sin JavaScript, sin imágenes y sin dependencias.

## 3. Estructura

Mira primero el proyecto: dónde se define el fondo de la página o de la sección y cómo se organizan los estilos. Crea una capa decorativa de fondo (`position: fixed; inset: 0`, por debajo del contenido, `pointer-events: none`, `aria-hidden="true"`) o pon el halo en el fondo de la sección.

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

Pinta `background-color: {{base}}` y encima `radial-gradient(ellipse {{size}}% {{size}}% at <posición>, {{color}}, transparent 70%)`. La posición «{{position}}» es: arriba a la derecha 80 % 10 %, arriba 50 % 0 %, centro 50 % 50 %, abajo a la izquierda 15 % 90 %. Mezcla en oklab con @supports, como en un degradado. No lo animes.

## 5. Parámetros configurables

- Color del fondo: {{base}}.
- Color de la luz: {{color}}.
- Posición de la luz: {{position}}.
- Tamaño de la luz: {{size}} % de la pantalla.

## 6. Responsive

El fondo cubre toda la ventana de 390 a 1440 px y más, sin costuras ni huecos al hacer scroll. No uses `background-attachment: fixed` (en móvil provoca repintados); si el fondo debe quedarse quieto al hacer scroll, usa una capa `position: fixed`.

## 7. Accesibilidad

El fondo es decorativo (`aria-hidden="true"`, sin contenido). El texto que va encima llega a 4,5:1 en el peor punto del fondo: elige tinta clara u oscura según el contraste. Como no se mueve, ya respeta `prefers-reduced-motion`.

## 8. Rendimiento

Se pinta una sola vez: no hay coste por fotograma. Sin imágenes que descargar ni filtros sobre toda la pantalla.

## 9. Criterios de validación

- No hay ninguna animación en el fondo.
- No se ve el borde del halo.
- El texto llega a 4,5:1 sobre {{base}} y sobre el centro de la luz.
