# {{title}}

Transición de objetos de nivel avanzado. Pégalo en tu IA (Claude Code, Cursor…) dentro de tu proyecto.

## 1. Objetivo visual

Al bajar por la página, el producto (en el ejemplo, una taza de café fotografiada) se queda quieto en el centro-derecha de la pantalla, con un acercamiento lento de un {{dolly}} %. Todo lo demás cambia a su alrededor, en tres actos:

1. Fondo {{background}}, una etiqueta de color {{panelColor}} y un titular enorme cuya segunda línea pasa por dentro del producto: la parte baja de las letras queda detrás del borde delantero y, sobre el producto, las letras se vuelven claras.
2. Sube una foto de ambiente (granos de café) con un velo {{veilColor}}. Entra otro titular, aparece un contraluz suave detrás del producto y tres granos desenfocados entran en arco por delante, más deprisa que el resto.
3. Desde el centro del producto crece un círculo de {{panelColor}} hasta cubrir la pantalla, y entra el último titular.

Detrás de todo, una palabra fantasma gigante con contorno cruza despacio. El resultado tiene que sentirse como un anuncio de producto: profundidad por capas sin 3D y el producto siempre como protagonista.

## 2. Stack

- JavaScript sin dependencias: un escenario `position: sticky` y una función que pinta cada estado según el progreso del scroll, en `requestAnimationFrame`. Todo se mueve con `transform` y `opacity`.
- Si el proyecto ya usa GSAP, una timeline con ScrollTrigger (`pin`, `scrub`) hace lo mismo; no lo instales solo para esto.
- Imágenes con fondo transparente (WebP o PNG con alfa): el producto, recortado y sin halo, y los objetos del primer plano, ya desenfocados en la propia imagen. Si vienen de una IA sobre un fondo liso, recórtalas y quita el color del fondo que queda en el borde.

## 3. Estructura

Antes de escribir código, mira el proyecto, elige dónde va la escena y pide (o busca) la foto del producto con alfa. Después:

1. Una sección de {{distance}} % de la altura de la pantalla más una pantalla. Dentro, un escenario `sticky` de 100 vh con `overflow: hidden` e `isolation: isolate`, de fondo {{background}}.
2. Capas del escenario, de atrás adelante:
   1. Panel del acto 2: la foto de ambiente a pantalla completa con un velo {{veilColor}} al 62 %, fuera por abajo (`translateY(100%)`).
   2. Círculo del acto 3: un `div` redondo de {{panelColor}}, con el diámetro de la diagonal más larga desde el centro del producto, centrado en él y con `scale(0)`.
   3. La palabra fantasma (`aria-hidden="true"`), del 34 % del ancho, sin relleno y con contorno de 2 px: una copia oscura al 12 % y otra clara al 16 % para los actos oscuros.
   4. Un contraluz: un círculo con un degradado radial cálido y transparente detrás del producto.
   5. **Producto trasero:** la imagen entera.
   6. Titulares, cada línea dentro de una máscara (`overflow: hidden`). El del acto 1 es el `h1`.
   7. **Copia clara del titular del acto 1** (`aria-hidden="true"`), dentro de una capa del tamaño del producto enmascarada con su silueta (`mask-image` con el alfa del producto).
   8. **Producto delantero:** la misma imagen con un `clip-path` que deja solo la parte delantera (ver el paso 4).
   9. Primer plano: tres objetos pequeños desenfocados (granos).
   10. La marca y la navegación, siempre por encima.
3. La etiqueta del acto 1 es de {{panelColor}} con el texto en blanco o en negro, el de más contraste.
4. **Parte delantera del producto.** Mide en la foto la elipse de la boca (centro, radio horizontal y radio vertical). El `clip-path` de la capa delantera es todo lo que queda por debajo del centro de la boca menos la mitad inferior de la elipse: `path("M0 ey L(ex−rx) ey A rx ry 0 0 0 (ex+rx) ey L ancho ey L ancho alto L0 alto Z")`, en píxeles del tamaño con el que se muestra. Recalcúlalo al cambiar el tamaño.
5. Coloca la segunda línea del titular del acto 1 de modo que su parte baja (alrededor de un 22 % de la altura de las letras) quede por debajo del borde delantero de la boca. Así las letras parecen meterse en el producto.
6. La máscara de la copia clara va en una `data:` URI o en el mismo origen. Las máscaras CSS se piden con CORS: un archivo de otro dominio no cargaría.
<!-- solo: nextjs -->
7. **Next.js:** un componente de cliente (`"use client"`) con la escena y la lógica en un `useEffect` que se limpia al desmontar (cancela el `requestAnimationFrame` y los listeners). Las imágenes con `next/image` y `priority` en el producto, o `<img>` con `decoding="async"` y `img.decode()` antes de arrancar.
<!-- fin -->
<!-- solo: astro -->
7. **Astro:** un componente `.astro` con el marcado y un `<script>` que arranca la escena. Las imágenes con `<Image />` de `astro:assets` sin perder el alfa (formato WebP o PNG).
<!-- fin -->
<!-- solo: html -->
7. **HTML:** la sección con su marcado y un `<script type="module">` al final del `<body>`.
<!-- fin -->

## 4. Comportamiento paso a paso

El progreso p va de 0 a 1 con el scroll de la sección. Usa tramos suavizados (`smoothstep`) entre los valores indicados.

1. **Producto:** siempre en el mismo sitio. Escala de `1` a `1 + {{dolly}} / 100` a lo largo de todo el recorrido, desde su centro. Las dos capas del producto y la capa de la copia clara llevan el mismo `transform`.
2. **Copia clara:** dentro de su capa enmascarada, contraescálala (`scale(1 / s)`) y colócala para que coincida al píxel con el titular, que no escala.
3. **Acto 2 (0,18–0,36):** sube el panel. Dentro, la foto va al 60 % de su velocidad y después sigue subiendo un 8 % más hasta 0,7: es el plano lejano.
4. **Acto 3 (0,62–0,82):** el círculo pasa de `scale(0)` a `scale(1)` desde el centro del producto.
5. **Palabra fantasma:** cruza de +4 a −4 vw en todo el recorrido. Su copia clara aparece mientras dura el acto oscuro, y la oscura se apaga a la vez.
6. **Contraluz:** con la misma opacidad que el acto oscuro.
7. **Titulares:** cada línea sale por arriba de su máscara (`translateY(-135%)`) antes de que entre la siguiente desde abajo (`135%`), con 0,03 de retraso entre líneas. Acto 1 sale entre 0,16 y 0,29; acto 2 entra entre 0,3 y 0,43 y sale entre 0,58 y 0,69; acto 3 entra entre 0,74 y 0,87. La copia clara sigue a su titular.
8. **Primer plano:** cada grano entra entre 0,3 y 0,54, con 0,04 de retraso entre uno y otro. Llega en arco desde fuera, por su lado y desde abajo, girando de 28° a 6°. Después flota un poco y sale hacia arriba, más deprisa que el resto (×1,6), entre 0,56 y 0,72, antes de que el círculo llegue a su sitio.
9. **Marca:** en tinta o en crema según lo que tenga debajo en cada momento (el fondo, el panel o el círculo).
10. Si el usuario no hace scroll, que la escena se quede en el acto 1. Es reversible: al subir, todo vuelve por el mismo camino.

## 5. Parámetros configurables

- Color de la primera sección: {{background}}. El texto, en tinta o en crema según el contraste.
- Velo sobre la foto del acto 2: {{veilColor}}.
- Color de marca, para la etiqueta y la última sección: {{panelColor}}.
- Acercamiento del producto: {{dolly}} %.
- Recorrido de scroll: {{distance}} % de la altura de la pantalla.

## 6. Responsive

- Por debajo de 700 px, el producto ocupa el 80 % del ancho (como mucho, la mitad de la altura) y va centrado en la mitad inferior. El titular, arriba y sin pasar por el producto: en móvil no hay espacio para enhebrarlo sin taparlo.
- Los objetos del primer plano, más grandes en proporción y en los bordes. Nunca más de tres.
- Recalcula el tamaño del producto, el `clip-path` y el sitio del titular al cambiar el tamaño de la pantalla, no en cada fotograma.

## 7. Accesibilidad

- Con `prefers-reduced-motion: reduce`, sin recorrido: se ve el acto 1 quieto. Un botón «Reproducir» pasa de un acto a otro con un fundido de opacidad corto.
- Solo el titular del acto 1 es un encabezado real (`h1`). Los otros dos son `aria-hidden="true"`, salvo que tengan contenido propio, en cuyo caso van como texto normal en el orden de lectura.
- Las capas decorativas (copia clara, palabra fantasma, producto duplicado, granos y contraluz) llevan `aria-hidden="true"`.
- La parte delantera del producto no tapa más del 15 % de la tinta de ninguna línea, ni una palabra entera. Mídelo.
- Contraste: 3:1 como mínimo en los titulares grandes y 4,5:1 en la etiqueta y en la marca.

## 8. Rendimiento

- Anima solo `transform` y `opacity`. Nada de `filter: blur()` en vivo: los granos ya van desenfocados en la imagen.
- Nada de `mix-blend-mode` en capas que se mueven: obliga a repintar en cada fotograma.
- `will-change: transform` solo en las capas que se mueven. El círculo del acto 3 va sin él, para que se vuelva a rasterizar nítido al crecer.
- Decodifica las imágenes (`img.decode()`) antes de arrancar la escena. Calcula los tamaños al cambiar la pantalla, no en cada fotograma.

## 9. Criterios de validación

- El centro del producto no se mueve más de 1 px en todo el recorrido.
- La parte delantera tapa como mucho el 15 % de la tinta de cada línea del titular enhebrado, y la copia clara coincide al píxel con él.
- Los objetos del primer plano no tapan más del 10 % del producto.
- Es reversible: un mismo punto del recorrido se ve igual al bajar y al subir.
- Con movimiento reducido no hay recorrido; a 375 y a 1440 px no hay desbordes y la consola no muestra errores.
