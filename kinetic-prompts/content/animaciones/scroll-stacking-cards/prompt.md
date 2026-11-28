# {{title}}

Efecto de scroll de nivel básico. Pégalo en tu IA (Claude Code, Cursor…) dentro de tu proyecto.

## 1. Objetivo visual

Una sección con varias tarjetas (servicios, productos, casos o planes), una por pantalla. Al bajar, cada tarjeta se queda pegada arriba y la siguiente sube y se coloca encima con un desfase de {{offset}} px. Las de detrás encogen un {{shrink}} % por cada tarjeta que les queda delante y asoman por arriba, formando una pila. La foto de cada tarjeta entra un poco ampliada y se ajusta a su tamaño. Las tarjetas son de {{cardColor}} sobre un fondo {{background}}, cada una un poco más oscura que la anterior, con los números y los precios en {{accent}}.

## 2. Stack

- CSS para el fijado (`position: sticky`) y un poco de JavaScript sin dependencias para la escala, en `requestAnimationFrame` con el progreso del scroll.
- Si el proyecto ya usa GSAP, una timeline con ScrollTrigger (`scrub: true`) sobre la lista hace lo mismo; no lo instales solo para esto. Donde el navegador lo admita, también sirven las animaciones ligadas al scroll de CSS (`animation-timeline: view()`) como mejora.

## 3. Estructura

Antes de escribir código, mira el proyecto y elige qué contenido va en las tarjetas (de 3 a 8). Después:

1. Una sección con un contenedor por tarjeta. Cada contenedor mide una pantalla de alto (`height: 100vh`) y lleva `position: sticky; top: 0` y el contenido centrado.
2. Dentro, la tarjeta: `position: relative; top: calc(var(--i) * {{offset}}px)`, con `--i` el número de la tarjeta empezando en 0, esquinas redondeadas, `overflow: hidden` y `transform-origin: top center`.
3. En cada tarjeta, dos columnas: el texto (número, título, una frase y el precio o el dato clave) y la foto. En móvil, la foto arriba y el texto debajo.
4. Ningún contenedor por encima de la sección puede tener `overflow: hidden`: anula el sticky.
<!-- solo: nextjs -->
5. **Next.js:** un componente de servidor con el marcado y un componente de cliente pequeño (`"use client"`) que calcula las escalas en un `useEffect` y lo limpia al desmontar.
<!-- fin -->
<!-- solo: astro -->
5. **Astro:** un componente `.astro` con el marcado y un `<script>` que calcula las escalas.
<!-- fin -->
<!-- solo: html -->
5. **HTML:** el marcado en su sección y un `<script type="module">` al final del `<body>`.
<!-- fin -->

## 4. Comportamiento paso a paso

1. Calcula un solo progreso p de 0 a 1 para toda la pila: lo que se ha bajado dentro de la sección dividido entre su recorrido (N − 1 pantallas, con N el número de tarjetas).
2. La tarjeta i empieza a encogerse cuando p pasa de i/(N − 1) y llega a la escala `1 − (N − i) · {{shrink}} / 100` al final. La última tarjeta no encoge.
3. La foto de cada tarjeta pasa de `scale(1.35)` a `scale(1)` mientras su tarjeta entra en pantalla.
4. Todo con `transform` en el mismo `requestAnimationFrame`; recalcula en cada scroll, nunca con `setTimeout`.

## 5. Parámetros configurables

- Color de la página: {{background}}.
- Color de las tarjetas: {{cardColor}} (cada una un 7 % más oscura que la anterior). El texto, en tinta o en crema según el contraste.
- Color de acento, para números y precios: {{accent}}.
- Reducción por tarjeta: {{shrink}} %.
- Desfase entre tarjetas: {{offset}} px.

## 6. Responsive

- En móvil, la tarjeta ocupa el 88 % del ancho y hasta el 70 % del alto, con la foto arriba.
- El desfase se mantiene en píxeles; con más de 5 tarjetas, bájalo para que la pila no se coma la pantalla.

## 7. Accesibilidad

- Con `prefers-reduced-motion: reduce`, sin escalas ni zoom de las fotos: las tarjetas siguen pegándose con el sticky, como una lista normal.
- El orden del HTML es el de lectura. Cada tarjeta es un `article` con su título.
- Contraste del texto de al menos 4,5:1 sobre cada tarjeta, también en la más oscura.

## 8. Rendimiento

- Solo `transform`. `will-change: transform` solo en las tarjetas y en sus fotos.
- Las fotos en WebP o AVIF, con `width` y `height` para que no haya saltos al cargar.
- Nada de `filter` ni de sombras grandes animadas.

## 9. Criterios de validación

- Al final del recorrido, las escalas son `1 − (N − i) · {{shrink}} / 100`, la última tarjeta está a tamaño completo y el desfase entre tarjetas es de {{offset}} px.
- El fijado es sticky de CSS (las tarjetas no se mueven con JavaScript) y es reversible: al subir, todo vuelve por el mismo camino.
- Con movimiento reducido no hay escalas; a 375 y a 1440 px no hay desbordes y la consola no muestra errores.
