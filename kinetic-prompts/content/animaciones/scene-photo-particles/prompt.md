# {{title}}

## 1. Objetivo visual

Una foto del negocio, nítida en reposo, se deshace en miles de partículas de su propio color: una banda la recorre ({{direction}}), el viento se lleva lo que toca y, tras una breve suspensión en el aire, cada partícula vuelve a su sitio y la foto reaparece intacta. Lo claro vuela primero y más cerca de la cámara; lo oscuro pesa y cae un poco. Durante el vuelo la foto se sigue reconociendo como un fantasma de sí misma. El titular es HTML real y nunca queda tapado. Usa la foto y el texto reales del negocio; la foto de ejemplo ({{photo}}) y el titular «{{name}}» solo ilustran.

## 2. Stack

Revisa y reutiliza el proyecto. La técnica necesita WebGL 1 y JavaScript propio, sin librerías nuevas ni modelos 3D.
<!-- solo: nextjs -->
En Next.js App Router, pon el lienzo y su motor en un componente cliente (`"use client"`), con la foto servida desde `public/` o con `next/image` como respaldo estático. Libera la GPU al desmontar.
<!-- fin -->
<!-- solo: astro -->
En Astro, deja el titular y el respaldo en HTML y monta el motor en un `<script>` del componente, con limpieza en `astro:before-swap` si hay transiciones de vista.
<!-- fin -->
<!-- solo: html -->
En HTML, carga el motor con un `<script>` local al final del `<body>` y libera la GPU en `pagehide`.
<!-- fin -->

## 3. Estructura

Mira primero cómo está organizado el proyecto e intégralo en la sección que corresponda, sin romper lo que ya existe. Un contenedor con el texto (etiqueta, titular, descripción y botones Reproducir y Pausar) y, al lado, un bloque decorativo (`aria-hidden="true"`) con un `<canvas>` y una `<img>` de respaldo con la misma foto. En escritorio, texto a la izquierda y foto a la derecha; el viento sopla siempre hacia el lado contrario al texto. La foto se carga con `crossOrigin = "anonymous"` (si viene de otro dominio, ese dominio debe enviar `Access-Control-Allow-Origin`).

## 4. Comportamiento paso a paso

1. Reloj: una sola fase `u` de 0 a 1 en {{duration}} s, en bucle, que alimenta todo (sin simulación acumulada: el mismo `u` da siempre el mismo fotograma).
2. Partículas: reduce la foto a una rejilla de unas {{count}} celdas con la proporción de la foto (60 % en pantallas de hasta 600 px) dibujándola en un canvas 2D pequeño con `imageSmoothingQuality = "high"`; cada celda es una partícula con su color medio. Sube al búfer el índice de celda (2 floats) y el color (4 bytes normalizados) una sola vez; no los recalcules por fotograma.
3. Dos llamadas por fotograma: la foto como un rectángulo con textura y encima las partículas con `POINTS`. Las dos pasan por la misma cámara y la misma función de banda, así que la foto se borra exactamente donde despegan las partículas y reaparece donde aterrizan. Una partícula quieta no se dibuja (la foto real queda nítida en reposo).
4. Banda: `d` es la posición de cada celda en el barrido (de izquierda a derecha, o la distancia al punto de interés de la foto), con un borde ondulado. Progreso local `clamp((P − 0,62·d) / 0,38)`. Salida en `u` 0,10–0,46; vuelta en 0,56–0,92, en el mismo orden (lo primero en irse es lo primero en volver).
5. Curvas propias, con velocidad cero en los extremos: la salida es `x³·(4 − 3x)` (despega despacio y acelera, pico al 2/3); la vuelta es `1 − (1 − x)³·(1 + 3x)` (arranca rápido y aterriza con peso, pico al 1/3). Vuelo = salida · (1 − vuelta).
6. Desplazamiento en vuelo, multiplicado por {{strength}}: viento hacia fuera del texto, más fuerte en las partículas claras; un remolino que es el rotacional de un potencial de senos (no amontona ni vacía); las claras suben y se acercan a la cámara (mayores y más suaves), las oscuras caen un poco. Solo las luces se tiñen del color de la luz {{color}}.
7. Cámara con tres pistas desfasadas que no arrancan ni paran a la vez: un contragiro de 1,5° antes del despegue (anticipación), un giro de 7,5° que sigue al viento con pico en `u` = 0,50, un acercamiento con pico en 0,40 y un cabeceo de 1,5° con otra fase. Todo vuelve a cero al cerrar el ciclo.
8. Fondo de la escena {{base}}. Acepta los cambios de parámetros en vivo; al cambiar de foto, la anterior sigue en pantalla hasta que la nueva ha cargado.

## 5. Parámetros configurables

- Fondo de la escena: {{base}}.
- Color de la luz (tiñe las partículas claras en vuelo): {{color}}.
- Duración del ciclo: {{duration}} s.
- Foto de ejemplo: {{photo}} (sustitúyela por la del negocio).
- Cómo se deshace: {{direction}}.
- Fuerza del viento: {{strength}} ×.
- Densidad de partículas: {{count}} puntos.
- Titular de ejemplo: {{name}}.

Valida cada valor (colores hexadecimales, números finitos dentro del rango, opciones cerradas, texto con `textContent` y como mucho 64 caracteres).

## 6. Responsive

A 390 px, texto arriba y foto debajo, a todo el ancho; densidad al 60 %. El lienzo sigue el tamaño CSS de su bloque por `devicePixelRatio` (hasta 2) con un tope de 1 600 000 píxeles, de modo que la foto se ve nítida. Comprueba titulares largos, giro del móvil y alturas bajas (texto reducido a la izquierda y foto a la derecha).

## 7. Accesibilidad

Con `prefers-reduced-motion: reduce` la foto queda quieta y nítida; un clic real en Reproducir solo hace un fundido corto. Botones de 44 px como mínimo con foco visible. El lienzo es decorativo; el contenido y los controles son HTML. Sin WebGL, o si se pierde el contexto, se muestra la foto fija con un aviso y se recupera sola al restaurarse.

## 8. Rendimiento

Dos llamadas de dibujo por fotograma, una textura y unos 240 KB de búferes con 20 000 partículas; nada se reasigna por fotograma. Pausa el dibujo fuera de pantalla y con la pestaña oculta. Atiende `webglcontextlost` y `webglcontextrestored`. Al salir (`pagehide` o desmontaje) borra textura, búferes, shaders y programas, desconecta los observadores y cancela el `requestAnimationFrame`. Carga solo la foto elegida.

## 9. Criterios de validación

El primer y el último fotograma del ciclo son iguales (foto nítida); la luminancia media nunca cae por debajo del 70 % de la de reposo durante el relevo; la velocidad de la imagen no cambia de golpe (ningún paso más de 2,5 veces la mediana); dos llamadas por fotograma y una sola textura; al cambiar de foto no queda un hueco; la pérdida de contexto muestra la foto fija; al salir no queda nada en la GPU ni dibujándose. Revisa a 390 y 1 440 px y con movimiento reducido.
