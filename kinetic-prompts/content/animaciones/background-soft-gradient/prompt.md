# Degradado suave

> Un degradado lineal quieto entre dos colores, mezclados en oklab para que el centro no se ensucie.

## 1. Objetivo visual

Un degradado lineal quieto de {{base}} a {{color}}, en dirección {{angle}}°, que cubre toda la ventana por detrás del contenido. Es un fondo **quieto**: no tiene animación ni transiciones.

## 2. Stack

Solo CSS. Sin JavaScript, sin imágenes y sin dependencias.

## 3. Estructura

Mira primero el proyecto: dónde se define el fondo de la página o de la sección y cómo se organizan los estilos. Crea una capa decorativa de fondo (`position: fixed; inset: 0`, por debajo del contenido, `pointer-events: none`, `aria-hidden="true"`) o pon el degradado en el fondo de la sección.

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

Pinta `background-color: {{base}}` (respaldo) y encima `linear-gradient({{angle}}deg in oklab, {{base}}, {{color}})`. Para navegadores sin interpolación en oklab, deja el degradado sin `in oklab` por defecto y pon la versión en oklab dentro de `@supports (background: linear-gradient(in oklab, red, blue))`. No lo animes.

## 5. Parámetros configurables

- Color de inicio: {{base}}.
- Color final: {{color}}.
- Dirección: {{angle}}° (0° va hacia arriba y gira en el sentido de las agujas del reloj).

## 6. Responsive

El fondo cubre toda la ventana de 390 a 1440 px y más, sin costuras ni huecos al hacer scroll. No uses `background-attachment: fixed` (en móvil provoca repintados); si el fondo debe quedarse quieto al hacer scroll, usa una capa `position: fixed`.

## 7. Accesibilidad

El fondo es decorativo (`aria-hidden="true"`, sin contenido). El texto que va encima llega a 4,5:1 en el peor punto del fondo: elige tinta clara u oscura según el contraste. Como no se mueve, ya respeta `prefers-reduced-motion`.

## 8. Rendimiento

Se pinta una sola vez: no hay coste por fotograma. Sin imágenes que descargar ni filtros sobre toda la pantalla.

## 9. Criterios de validación

- No hay ninguna animación en el fondo.
- El texto llega a 4,5:1 sobre {{base}} y sobre {{color}}.
- El centro del degradado no se ve gris.
