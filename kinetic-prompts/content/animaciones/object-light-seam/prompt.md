# {{title}}

## 1. Objetivo visual

Dos estados del mismo encuadre (pareja de ejemplo: {{pair}}). A la derecha de una costura queda el primero, por ejemplo el plano; a la izquierda, el segundo, por ejemplo la obra terminada. La costura es una línea de luz del color {{color}}, inclinada {{tilt}}°, con un tirador redondo en el centro. Recorre la imagen y se detiene a la mitad, donde los dos estados se comparan con calma; después termina el recorrido y vuelve. Cuanto más rápido se mueve, más ancho e intenso es su halo, y un destello la recorre de arriba abajo; quieta, es solo una línea fina. Cada lado lleva su rótulo en HTML, que sigue a la costura. La sección va sobre el fondo {{base}} y el titular «{{name}}» es HTML real.

## 2. Stack

Revisa y reutiliza el proyecto. La técnica necesita un `<canvas>` 2D y JavaScript propio, sin librerías ni WebGL.
<!-- solo: nextjs -->
En Next.js App Router, pon el lienzo y su motor en un componente cliente (`"use client"`), las dos imágenes en `public/` y los rótulos y el titular en HTML. Cancela el bucle al desmontar.
<!-- fin -->
<!-- solo: astro -->
En Astro, deja el titular y los rótulos en HTML y monta el motor en un `<script>` del componente, con limpieza en `astro:before-swap` si hay transiciones de vista.
<!-- fin -->
<!-- solo: html -->
En HTML, carga el motor con un `<script>` local al final del `<body>` y cancela el bucle en `pagehide`.
<!-- fin -->

## 3. Estructura

Mira primero cómo está organizado el proyecto e intégralo en la sección que corresponda, sin romper lo que ya existe.
- **Contenedor:** el texto (etiqueta, titular, descripción y botones Reproducir y Pausar) y, a la derecha, un panel con esquinas redondeadas que contiene el `<canvas>` decorativo (`aria-hidden="true"`), una `<img>` de respaldo con el segundo estado y los dos rótulos.
- **Las dos imágenes** deben tener exactamente el mismo encuadre y tamaño. Por ejemplo:
  - el dibujo y la foto;
  - la maqueta y el edificio;
  - dos colores del mismo producto.

## 4. Comportamiento paso a paso

1. **Reloj:** una sola fase `u` de 0 a 1 en {{duration}} s, en bucle, sin estado acumulado.
2. **Posición de la costura,** por tramos con `smoothstep` (velocidad cero en cada parada):

   | `u` | Costura |
   |---|---|
   | 0–0,1 | fuera por la izquierda (todo el primer estado) |
   | 0,1–0,3 | hasta la mitad |
   | 0,3–0,45 | **quieta a la mitad** (comparación) |
   | 0,45–0,6 | hasta fuera por la derecha (todo el segundo estado) |
   | 0,6–0,72 | quieta |
   | 0,72–0,82 | vuelta a la mitad |
   | 0,82–0,88 | quieta |
   | 0,88–1 | fuera por la izquierda |

3. **Dibujo por fotograma:**
   - el primer estado cubre el lienzo;
   - el segundo se recorta al polígono que queda a la izquierda de la línea inclinada;
   - encima, el halo: una banda perpendicular con degradado, de ancho 18 + 46·v px y opacidad 0,2 + 0,28·v, donde v es la velocidad normalizada (1 en el punto más rápido de un tramo);
   - después, la línea, el tirador con dos flechas y, si se mueve, un destello radial que la recorre.
4. **Rótulos:** cada uno a 14 px de la costura, en su lado. Se desvanecen si no caben. Sus anchos se miden al cambiar el texto o el tamaño, nunca en cada fotograma.
5. **Cambios en vivo:** acepta los parámetros sin recargar. Al cambiar de pareja, la anterior sigue hasta que han cargado las dos imágenes nuevas.

## 5. Parámetros configurables

- Fondo de la sección: {{base}}.
- Color de la luz: {{color}}.
- Duración del ciclo: {{duration}} s.
- Pareja de ejemplo: {{pair}} (sustitúyela por las dos imágenes del negocio, con el mismo encuadre).
- Inclinación de la costura: {{tilt}}°.
- Titular de ejemplo: {{name}}.

Valida cada valor (colores hexadecimales, números finitos dentro del rango, opciones cerradas, texto con `textContent` y como mucho 64 caracteres).

## 6. Responsive

- **A 390 px:** texto arriba y panel debajo, a todo el ancho.
- **Lienzo:** sigue el tamaño CSS por `devicePixelRatio` (hasta 2), con un tope de 2 500 000 píxeles.
- **Imágenes:** cubren el panel recortándose desde el centro, nunca deformadas.
- **Tamaños de línea, halo y tirador:** proporcionales a la altura del lienzo.

## 7. Accesibilidad

- **Movimiento reducido:** con `prefers-reduced-motion: reduce` queda el primer estado, quieto. Un clic real en Reproducir solo hace un fundido corto.
- **Rótulos y titular:** son texto HTML.
- **Botones:** de 44 px como mínimo, con foco visible.
- **Si se usa como comparador interactivo,** el tirador debe ser un control deslizante accesible (`input type="range"`) con su etiqueta.

## 8. Rendimiento

- **Coste por fotograma:** dos imágenes, un recorte y unos degradados en canvas 2D. Sin filtros ni `mix-blend-mode`.
- **Diseño de la página:** no se lee en cada fotograma.
- **Pausa:** el dibujo se detiene fuera de pantalla y con la pestaña oculta.
- **Al salir** (`pagehide` o desmontaje): desconecta el observador y cancela el `requestAnimationFrame`.
- **Carga:** solo se descarga la pareja elegida.

## 9. Criterios de validación

- El ciclo cierra en el primer estado.
- Entre u = 0,30 y 0,45 la costura está a la mitad, quieta y sin brillo.
- La velocidad normalizada es mayor de 0,9 a mitad de un tramo y menor de 0,02 en las mesetas.
- Cada rótulo queda a su lado de la costura.
- Al cambiar de pareja no queda un hueco.
- Al salir se detiene el dibujo.
- Revisa a 390 y 1 440 px y con movimiento reducido.
