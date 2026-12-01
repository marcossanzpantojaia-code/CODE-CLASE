# Haces de luz

> Haces de luz diagonales con bordes suaves y grano sobre un fondo oscuro, quietos.

## 1. Objetivo visual

Sobre un fondo {{base}}, {{count}} haces de luz diagonales, inclinados {{angle}}°, del color {{color}} en el centro y {{secondary}} en los bordes y en los haces de fuera, con los extremos difuminados y un grano del {{grain}} % por encima. Todo quieto. Es un fondo **quieto**: no tiene animación ni transiciones.

## 2. Stack

Solo CSS y un SVG en línea (data: URI). Sin JavaScript, sin imágenes y sin dependencias.

## 3. Estructura

Mira primero el proyecto: dónde se define el fondo de la página o de la sección y cómo se organizan los estilos. Crea una capa decorativa de fondo (`position: fixed; inset: 0; overflow: hidden`, por debajo del contenido, `pointer-events: none`, `aria-hidden="true"`). Dentro, un contenedor cuadrado de 170vmax centrado y girado que alinea los haces en fila; encima, un pseudoelemento con el grano.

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

Gira el contenedor `rotate(-{{angle}}deg)`. Coloca {{count}} haces agrupados en el centro, de distinto ancho (5–12vmax), alto (40–92vmax), desplazamiento a lo largo de su eje y separación (algunos se solapan un poco), fijos (sin azar): así las esquinas quedan negras. Los haces de dentro llevan `linear-gradient(90deg, transparent, {{color}} 16%, {{color}} 64%, transparent)`; los de fuera, el borde {{secondary}} (en el 16 %) y un tono mezclado con él. No aclares el centro de la luz: el titular blanco tiene que seguir llegando a 4,5:1. Difumina los extremos de cada haz con `mask-image: linear-gradient(to bottom, transparent, #000 34%, #000 66%, transparent)`. Encima, un grano de ruido SVG (feTurbulence fractalNoise, numOctaves 3, stitchTiles stitch) en una tesela de 200 px, blanco, con `mix-blend-mode: overlay` y opacidad {{grain}} %. No lo animes.

## 5. Parámetros configurables

- Color del fondo: {{base}}.
- Color de la luz: {{color}}.
- Color de los bordes: {{secondary}}.
- Número de haces: {{count}}.
- Inclinación: {{angle}}°.
- Intensidad del grano: {{grain}} %.

## 6. Responsive

El fondo cubre toda la ventana de 390 a 1440 px y más, sin costuras ni huecos al hacer scroll. No uses `background-attachment: fixed` (en móvil provoca repintados); si el fondo debe quedarse quieto al hacer scroll, usa una capa `position: fixed`.

## 7. Accesibilidad

El fondo es decorativo (`aria-hidden="true"`, sin contenido). El texto que va encima llega a 4,5:1 en el peor punto del fondo: elige tinta clara u oscura según el contraste. Como no se mueve, ya respeta `prefers-reduced-motion`.

## 8. Rendimiento

Se pinta una sola vez: no hay coste por fotograma. Sin imágenes que descargar ni filtros sobre toda la pantalla.

## 9. Criterios de validación

- No hay ninguna animación en el fondo.
- Se ven {{count}} haces inclinados {{angle}}° con bordes y extremos suaves, sin cortes duros.
- El titular llega a 4,5:1 sobre {{base}}, {{color}} y {{secondary}}.
