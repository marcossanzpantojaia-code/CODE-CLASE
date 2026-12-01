# Papel con grano

> Un fondo de papel quieto con un grano fino, hecho con ruido SVG en una tesela pequeña.

## 1. Objetivo visual

Un fondo de papel {{base}}, quieto, con un grano {{texture}} de intensidad {{grain}} % repartido por igual, sin costuras. Es un fondo **quieto**: no tiene animación ni transiciones.

## 2. Stack

Solo CSS y un SVG en línea (data: URI). Sin JavaScript, sin imágenes y sin dependencias.

## 3. Estructura

Mira primero el proyecto: dónde se define el fondo de la página o de la sección y cómo se organizan los estilos. Crea una capa decorativa de fondo (`position: fixed; inset: 0`, por debajo del contenido, `pointer-events: none`, `aria-hidden="true"`) con el color del papel y un pseudoelemento encima para el grano.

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

Pinta `background-color: {{base}}`. Para el grano, crea un SVG de 200 × 200 px con `feTurbulence type="fractalNoise"`, `numOctaves="3"`, `stitchTiles="stitch"` y `baseFrequency` de 1,1 (fino), 0,8 (medio) o 0,55 (grueso) según «{{texture}}». Después, un `feColorMatrix` que deje el ruido en el canal alfa, con tinta negra sobre papel claro y blanca sobre fondo oscuro. Úsalo como `background-image` en mosaico (data: URI) con opacidad {{grain}} %. No lo animes.

## 5. Parámetros configurables

- Color del papel: {{base}}.
- Intensidad del grano: {{grain}} % (opacidad de la capa de grano).
- Tamaño del grano: {{texture}}.

## 6. Responsive

El fondo cubre toda la ventana de 390 a 1440 px y más, sin costuras ni huecos al hacer scroll. No uses `background-attachment: fixed` (en móvil provoca repintados); si el fondo debe quedarse quieto al hacer scroll, usa una capa `position: fixed`.

## 7. Accesibilidad

El fondo es decorativo (`aria-hidden="true"`, sin contenido). El texto que va encima llega a 4,5:1 en el peor punto del fondo: elige tinta clara u oscura según el contraste. Como no se mueve, ya respeta `prefers-reduced-motion`.

## 8. Rendimiento

Se pinta una sola vez: no hay coste por fotograma. Sin imágenes que descargar ni filtros sobre toda la pantalla.

## 9. Criterios de validación

- No hay ninguna animación en el fondo.
- La tesela no deja costuras a 390 y 1440 px.
- El texto llega a 4,5:1 sobre {{base}} con el grano puesto.
