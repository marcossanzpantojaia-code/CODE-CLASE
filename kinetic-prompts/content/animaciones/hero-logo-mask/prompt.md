# {{title}}

Portada (hero) de nivel intermedio. Pégalo en tu IA (Claude Code, Cursor…) dentro de tu proyecto.

## 1. Objetivo visual

La portada de la web empieza con una foto a pantalla completa. En realidad se ve a través del logotipo de la marca, tan ampliado ({{startScale}} veces su tamaño) que la pantalla entera cae dentro de su forma. Al bajar, el logotipo se encoge hasta su tamaño, centrado, y alrededor aparece un color liso {{background}}: la foto queda dentro del logotipo, como un sello. Mientras tanto, la foto se aleja un poco y, al final, entra el titular con una palabra en {{accent}}. Tiene que sentirse como el arranque de una campaña de lanzamiento: un solo gesto, limpio y sin tirones.

## 2. Stack

- SVG y JavaScript sin dependencias: un escenario `position: sticky` y una función que pinta cada estado según el progreso del scroll, en `requestAnimationFrame`.
- Si el proyecto ya usa GSAP, una timeline con ScrollTrigger (`pin: true`, `scrub`) hace lo mismo; no lo instales solo para esto.
- El logotipo, como un SVG de trazados macizos (no como texto suelto), para saber dónde está su interior.

## 3. Estructura

Antes de escribir código, mira el proyecto y pide (o busca) el logotipo en SVG y una foto que represente la marca. Después:

1. Una sección de {{distance}} % de la altura de la pantalla más una pantalla. Dentro, un escenario `sticky` de 100 vh con `overflow: hidden` e `isolation: isolate`.
2. Capas del escenario, de atrás adelante:
   1. La foto, a pantalla completa (`background-size: cover` o `<img>` con `object-fit: cover`).
   2. Un `<svg>` a pantalla completa con una máscara: un rectángulo blanco del tamaño de la pantalla y, encima, el logotipo en negro. El negro es el agujero: un rectángulo de color {{background}} con esa máscara tapa todo menos el logotipo.
   3. La marca arriba a la izquierda, en {{accent}}; un aviso de «baja» al principio, y el titular al final, con cada línea dentro de una máscara (`overflow: hidden`).
3. Coloca el logotipo centrado (algo por encima del centro) a un tamaño de alrededor del 40 % del alto de la pantalla. Elige un punto de dentro de su forma maciza, lejos de huecos y bordes: alrededor de ese punto se escala.
4. Recalcula el `viewBox`, la posición del logotipo y ese punto al cambiar el tamaño de la pantalla, no en cada fotograma.
<!-- solo: nextjs -->
5. **Next.js:** un componente de cliente (`"use client"`) con la escena y la lógica en un `useEffect` que se limpia al desmontar. La foto con `next/image` y `priority`: es lo primero que se ve.
<!-- fin -->
<!-- solo: astro -->
5. **Astro:** un componente `.astro` con el marcado y un `<script>` que arranca la escena; la foto con `<Image />` de `astro:assets` y `loading="eager"`.
<!-- fin -->
<!-- solo: html -->
5. **HTML:** la sección con su marcado y un `<script type="module">` al final del `<body>`. Precarga la foto (`<link rel="preload" as="image">`).
<!-- fin -->

## 4. Comportamiento paso a paso

El progreso p va de 0 a 1 con el scroll de la sección. Usa tramos suavizados (`smoothstep`).

1. Entre 0,1 y 0,7, la capa de color pasa de `scale({{startScale}})` a `scale(1)` con `transform-origin` en el punto de dentro del logotipo. Interpola la escala de forma exponencial, `{{startScale}} ^ (1 − t)`, para que el zoom se sienta uniforme.
2. A la vez, la foto pasa de `scale(1.25)` a `scale(1)`.
3. El aviso «baja» se apaga entre 0,04 y 0,16.
4. Entre 0,66 y 0,9, las líneas del titular suben desde su máscara, con 0,05 de retraso entre ellas.
5. Es reversible: al subir, todo vuelve por el mismo camino.

## 5. Parámetros configurables

- Color alrededor del logotipo: {{background}}.
- Color de acento, para la marca y la palabra destacada del titular: {{accent}}.
- Tamaño inicial del logotipo: {{startScale}} veces su tamaño.
- Recorrido de scroll: {{distance}} % de la altura de la pantalla.

## 6. Responsive

- En móvil, el logotipo ocupa hasta la mitad del ancho y el titular baja de tamaño (de 26 a 72 px con `clamp()`).
- Comprueba a 375 px que, al principio, la foto llena toda la pantalla: si asoma el color, sube la escala inicial.

## 7. Accesibilidad

- Con `prefers-reduced-motion: reduce`, sin zoom ni recorrido: se ve el estado final (logotipo con la foto y titular). Un botón «Reproducir» puede alternar con la foto entera mediante un fundido.
- El titular es el `h1` de la página. La foto lleva un texto alternativo (o `role="img"` y `aria-label` si va de fondo), y el SVG de la máscara, `aria-hidden="true"`.
- Contraste del titular de al menos 4,5:1 sobre {{background}}.

## 8. Rendimiento

- Escala la capa de color con `transform`; no animes `mask-size` ni `mask-position`, que repintan la máscara en cada fotograma.
- Sin `will-change` en esa capa: con él, el navegador la rasteriza una vez a la escala máxima y al encogerla pierde nitidez o deja restos.
- La foto, en WebP o AVIF y a un tamaño razonable (unos 1600 px de ancho).

## 9. Criterios de validación

- Al principio la foto llena la pantalla (no asoma el color); al final, el color rodea el logotipo y la foto se ve dentro.
- Durante el recorrido solo cambia la escala de la capa: el dibujo de la máscara no se toca.
- Es reversible; con movimiento reducido se ve el estado final quieto; a 375 y a 1440 px no hay desbordes y la consola no muestra errores.
