# {{title}}

## 1. Objetivo visual

Tres fotos del negocio presentadas como una serie sobre un anillo en 3D (un prisma de seis caras con las tres fotos repetidas), con un paspartú fino del color {{color}} y las caras lejanas fundidas en la niebla {{base}}. Cada foto descansa unos segundos mientras la cámara se acerca muy despacio; después el anillo amaga 2° hacia atrás, gira a la siguiente mientras la cámara se aleja para enseñar el espacio y frena despacio, con la cámara acercándose de nuevo. El color se separa un instante solo cuando gira rápido. El titular «{{name}}» es HTML real; las fotos de ejemplo ({{series}}) se sustituyen por las del negocio.

## 2. Stack

Revisa y reutiliza el proyecto. La técnica necesita WebGL 1 y JavaScript propio, sin librerías nuevas ni modelos 3D.
<!-- solo: nextjs -->
En Next.js App Router, pon el lienzo y su motor en un componente cliente (`"use client"`), con las fotos en `public/` y la primera como respaldo estático. Libera la GPU al desmontar.
<!-- fin -->
<!-- solo: astro -->
En Astro, deja el titular y el respaldo en HTML y monta el motor en un `<script>` del componente, con limpieza en `astro:before-swap` si hay transiciones de vista.
<!-- fin -->
<!-- solo: html -->
En HTML, carga el motor con un `<script>` local al final del `<body>` y libera la GPU en `pagehide`.
<!-- fin -->

## 3. Estructura

Mira primero cómo está organizado el proyecto e intégralo en la sección que corresponda, sin romper lo que ya existe. Un contenedor con el texto (etiqueta, titular, descripción y botones Reproducir y Pausar) y, al lado, un bloque decorativo (`aria-hidden="true"`) con un `<canvas>` y una `<img>` de respaldo con la primera foto. En escritorio, texto a la izquierda y anillo a la derecha, con las caras vecinas enteras a la vista; en vertical, la foto activa ocupa casi todo el ancho y las vecinas salen por los bordes. Las fotos se cargan con `crossOrigin = "anonymous"`.

## 4. Comportamiento paso a paso

1. Reloj: una sola fase `u` de 0 a 1 en {{duration}} s, en bucle, que alimenta todo (sin estado acumulado). Cada tercio de ciclo es una foto; el ciclo completo da media vuelta al anillo y cierra en el mismo encuadre.
2. Geometría: seis caras de proporción 3:2 alrededor de un eje vertical, a 60° una de otra, reducidas por la separación {{gap}} para que se vea un hueco entre fotos. Un búfer de 36 vértices (esquina u, v y número de cara) ordenado por foto: una llamada de 12 vértices por textura, tres por fotograma, con prueba de profundidad.
3. Dentro de cada tercio (`s` de 0 a 1): reposo hasta 0,47; amago de −2° entre 0,47 y 0,60 (anticipación con `smoothstep`); giro de 62° entre 0,60 y 1 cuya velocidad es `60·x²·(1 − x)³` (integrada: `20x³ − 45x⁴ + 36x⁵ − 10x⁶`): arranca sin tirón tras el amago, tiene su pico de velocidad al 40 % y llega con velocidad y aceleración cero, sin frenazo.
4. Cámara, con pistas que no arrancan ni paran a la vez: en el reposo se acerca un 2–3 % muy despacio y cae rápido (nunca está quieta); desde el amago se aleja, llega a su punto más lejano antes del pico de velocidad del giro y vuelve mientras el anillo aún frena, así que la llegada a la foto nueva es un acercamiento. Un cabeceo de 1,2° con otra fase completa el movimiento.
5. Separación de color proporcional al cuadrado de la velocidad del giro, multiplicada por {{chroma}}: el rojo y el azul se muestrean desplazados en horizontal en el propio shader de la foto (sin pasada de posprocesado). En reposo vale exactamente 0.
6. Las caras se funden en la niebla {{base}} según lo que se alejan del frente (perspectiva atmosférica); el paspartú del color {{color}} se dibuja dentro del borde de cada foto.
7. Acepta los cambios de parámetros en vivo; al cambiar de serie, la anterior sigue en el anillo hasta que han cargado las tres fotos nuevas.

## 5. Parámetros configurables

- Fondo y niebla: {{base}}.
- Color del marco: {{color}}.
- Duración del ciclo (tres fotos): {{duration}} s.
- Fotos de ejemplo: {{series}} (sustitúyelas por tres del negocio con la misma luz).
- Separación entre fotos: {{gap}} ×.
- Separación de color al girar: {{chroma}} ×.
- Titular de ejemplo: {{name}}.

Valida cada valor (colores hexadecimales, números finitos dentro del rango, opciones cerradas, texto con `textContent` y como mucho 64 caracteres).

## 6. Responsive

A 390 px, texto arriba y anillo debajo, con la foto activa al 86 % del ancho. El lienzo sigue el tamaño CSS de su bloque por `devicePixelRatio` (hasta 2) con un tope de 1 600 000 píxeles. Comprueba titulares largos, giro del móvil y alturas bajas.

## 7. Accesibilidad

Con `prefers-reduced-motion: reduce` el anillo queda quieto en la primera foto; un clic real en Reproducir solo hace un fundido corto. Botones de 44 px como mínimo con foco visible. El lienzo es decorativo; el contenido y los controles son HTML. Sin WebGL, o si se pierde el contexto, se muestra la primera foto fija con un aviso y se recupera sola al restaurarse.

## 8. Rendimiento

Tres llamadas por fotograma, tres texturas y un búfer de 432 bytes; nada se reasigna por fotograma. Pausa el dibujo fuera de pantalla y con la pestaña oculta. Atiende `webglcontextlost` y `webglcontextrestored`. Al salir (`pagehide` o desmontaje) borra las texturas, el búfer, los shaders y el programa, desconecta los observadores y cancela el `requestAnimationFrame`. Carga solo la serie elegida.

## 9. Criterios de validación

El ciclo cierra en el mismo encuadre; el amago llega a −2°; el pico de velocidad del giro cae entre el 33 y el 47 % del tramo, la llegada tiene velocidad casi cero y en las uniones (amago, arranque y llegada) la velocidad no cambia más de 2 veces la mediana entre pasos (criterio de MOT-002); la cámara llega a su punto más lejano antes que el giro y vuelve mientras el anillo aún frena; la separación de color es 0 en reposo; tres llamadas por fotograma y tres texturas; al cambiar de serie no queda un hueco; la pérdida de contexto muestra la foto fija; al salir no queda nada en la GPU. Revisa a 390 y 1 440 px y con movimiento reducido.
