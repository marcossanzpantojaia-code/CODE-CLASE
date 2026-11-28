# {{title}}

Microinteracción de nivel básico. Pégalo en tu IA (Claude Code, Cursor…) dentro de tu proyecto.

## 1. Objetivo visual

El botón principal de la web (por ejemplo «Hablemos» o «Pedir presupuesto»), redondo y de color {{buttonColor}} sobre {{background}}, se deja atraer por el ratón cuando este se acerca: se desplaza hacia el cursor un {{strength}} de la distancia, y su texto un poco más, por dentro. Al pasar por encima, un círculo de {{accent}} sube desde abajo y lo rellena, y el texto pasa a claro. Al salir, el botón vuelve a su sitio con un rebote corto y el relleno se va hacia arriba. Tiene que sentirse vivo y preciso, nunca como una gelatina.

## 2. Stack

- JavaScript sin dependencias y CSS: el imán en `pointermove` con un `requestAnimationFrame`, y el relleno con `transform`.
- Si el proyecto ya usa GSAP: `gsap.quickTo(el, "x", { duration: 0.4, ease: "power2.out" })` creado una vez y llamado en cada movimiento, y al salir `gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" })`. Con un `gsap.to` por cada movimiento hace falta `overwrite: "auto"`. No lo instales solo para esto.

## 3. Estructura

Antes de escribir código, mira el proyecto y elige el botón o los botones principales (uno o dos por página, no todos). Después:

1. Una zona cuadrada de {{zone}} px centrada en el botón (`display: grid; place-items: center`). El imán escucha el ratón en la zona, así empieza antes de tocar el botón.
2. Dentro, un `<button>` o un `<a href>` de verdad, redondo (`border-radius: 50%`), con `overflow: hidden`, `isolation: isolate` y un estilo de foco propio (`:focus-visible` con contorno de 3 px en {{accent}}).
3. Dentro del botón, el relleno (un círculo de {{accent}} detrás del texto, `z-index: -1`, en reposo con `transform: translateY(100%) scale(0.6)`) y el texto en dos capas superpuestas, oscura y clara, para cambiar de color con `opacity`.
<!-- solo: nextjs -->
4. **Next.js:** un componente de cliente (`"use client"`) que envuelve el botón; los listeners en un `useEffect` que los retira al desmontar.
<!-- fin -->
<!-- solo: astro -->
4. **Astro:** un componente `.astro` con el marcado y un `<script>` que busca los botones con un atributo (por ejemplo `data-magnetico`).
<!-- fin -->
<!-- solo: html -->
4. **HTML:** el marcado del botón con `data-magnetico` y un `<script type="module">` al final del `<body>` que los activa todos.
<!-- fin -->

## 4. Comportamiento paso a paso

1. Activa el imán solo si `matchMedia("(hover: hover) and (pointer: fine)")` y no hay movimiento reducido.
2. En `pointermove` dentro de la zona: el objetivo es la distancia del cursor al centro de la zona por {{strength}}. En cada fotograma, el botón se acerca al objetivo con un suavizado exponencial de unos 0,1 s (equivale a un `power2.out` de 0,4 s).
3. El texto se mueve dentro del botón un 60 % de lo que se mueve el botón (0,24 de la distancia si la fuerza es 0,4): ese paralaje da profundidad.
4. En `pointerleave` de la zona: vuelve a 0 con un rebote elástico. Sobrepasa alrededor de un 20 % hacia el otro lado a las ~0,09 s y queda quieto en ~0,5 s.
5. Al entrar en el botón, el relleno sube en 0,45 s (`translateY(100%) scale(0.6)` → `translateY(0) scale(1)`) y el texto claro aparece; al salir, espera 0,3 s y el relleno sigue hacia arriba (`translateY(-100%)`) mientras vuelve el texto oscuro.
6. Retira los listeners y cancela el `requestAnimationFrame` al desmontar.

## 5. Parámetros configurables

- Color de fondo: {{background}}.
- Color del botón: {{buttonColor}}. El texto en reposo, en tinta o en crema según el contraste.
- Color del relleno: {{accent}}, con el texto en claro encima.
- Fuerza del imán: {{strength}} de la distancia (entre 0,2 y 0,6).
- Zona de atracción: {{zone}} px.

## 6. Responsive

- En pantallas táctiles no hay imán ni relleno al pasar: el botón funciona como un botón normal.
- El botón mide entre 128 y 168 px de diámetro; en pantallas estrechas, que la zona no se salga del ancho.

## 7. Accesibilidad

- Con `prefers-reduced-motion: reduce`, sin imán ni rebote: el relleno solo aparece con un fundido al pasar por encima.
- El efecto no existe con el teclado y no hace falta: el foco tiene su propio contorno visible.
- Contraste del texto de al menos 4,5:1 sobre {{buttonColor}}, y de 3:1 como mínimo sobre {{accent}} (texto grande y en negrita).

## 8. Rendimiento

- Solo `transform` y `opacity`. Un solo `requestAnimationFrame` para todos los botones; no crees animaciones nuevas en cada `pointermove`.
- Mide la zona con `getBoundingClientRect()` en cada movimiento (cambia con el scroll), pero no fuerces otros cálculos de layout.

## 9. Criterios de validación

- Con el ratón a (+55, +54) px del centro, el botón se mueve unos (22, 22) px con la fuerza 0,4 y su texto unos 13 px más por dentro.
- Al salir, el botón cruza un poco al otro lado y se queda en 0. Fuera de la zona no se mueve.
- En móvil no hay imán y con el teclado el foco se ve; con movimiento reducido, solo fundidos.
- La consola no muestra errores.
