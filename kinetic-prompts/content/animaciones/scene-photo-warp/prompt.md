# {{title}}

## 1. Objetivo visual

Tres fotos del negocio dentro de un marco fijo del color {{color}}, sobre el fondo {{base}}: el marco es la cámara y no se mueve. Cada foto descansa unos segundos con un acercamiento lentísimo; después la cámara amaga un 2,4 % hacia atrás, se lanza acelerando hacia el punto de interés de la foto y, en el instante de máxima velocidad, sale de la foto siguiente desde su propio punto de interés y frena con calma. El corte queda tapado por un desenfoque radial y una separación de color que solo existen mientras dura el salto, y por un giro de cámara de 2,5° que llega algo después. El titular «{{name}}» es HTML real; las fotos de ejemplo ({{series}}) se sustituyen por las del negocio, cada una con su punto de interés.

## 2. Stack

Revisa y reutiliza el proyecto. La técnica necesita WebGL 1 y JavaScript propio, sin librerías nuevas.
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

Mira primero cómo está organizado el proyecto e intégralo en la sección que corresponda, sin romper lo que ya existe. Un contenedor con el texto (etiqueta, titular, descripción y botones Reproducir y Pausar) y, al lado, un bloque decorativo (`aria-hidden="true"`) con un `<canvas>` y una `<img>` de respaldo con la primera foto. Cada foto declara su punto de interés (x e y de 0 a 1). Las fotos se cargan con `crossOrigin = "anonymous"`.

## 4. Comportamiento paso a paso

1. Reloj: una sola fase `u` de 0 a 1 en {{duration}} s, en bucle, que alimenta todo (sin estado acumulado). Cada tercio de ciclo es una foto; el ciclo cierra en la primera foto en reposo.
2. Un cuadro que cubre el lienzo y un solo shader: la foto 3:2 cubre el marco con un 8 % de margen (así el giro y el amago nunca enseñan su borde). La cámara es la escala alrededor del punto de interés; trabaja con el logaritmo de la escala (como ExpoScaleEase), de modo que el zoom se percibe a velocidad constante y no se frena al acercarse.
3. Dentro de cada tercio (`s` de 0 a 1), en logaritmo de la escala: reposo hasta 0,42, de 1 a 1,035 con `smoothstep` (nunca está quieta); amago hasta 0,55, a 0,976 (anticipación); zambullida hasta 0,78, hasta {{depth}} × con una curva cúbica que acelera hasta el corte. La foto siguiente sale de {{depth}} × hacia 1 con una potencia calculada para que su velocidad en el corte sea igual a la de la zambullida, y frena largo hasta el siguiente reposo.
4. El corte cae en el instante de máxima velocidad (s = 0,78), con dos o tres fotogramas de mezcla a cada lado. Antes del corte se muestrea la foto que se va; después, la que llega, cada una alrededor de su punto de interés.
5. Desenfoque radial (cinco muestras hacia el punto de interés) y separación de color (rojo hacia dentro, azul hacia fuera), los dos proporcionales al cuadrado de la velocidad y multiplicados por {{blur}}. En reposo valen 0 y el shader toma una sola muestra.
6. Giro de cámara de 2,5° alrededor del centro, con el pico en s = 0,84 (después del corte, desfasado del desenfoque) y sentido alterno en cada salto.
7. Paspartú del color {{color}} dibujado dentro del borde del lienzo, quieto durante todo el salto.
8. Acepta los cambios de parámetros en vivo; al cambiar de serie, la anterior sigue en pantalla hasta que han cargado las tres fotos nuevas.

## 5. Parámetros configurables

- Fondo de la escena: {{base}}.
- Color del marco: {{color}}.
- Duración del ciclo (tres fotos): {{duration}} s.
- Fotos de ejemplo: {{series}} (sustitúyelas por tres del negocio, cada una con su punto de interés).
- Profundidad del salto: {{depth}} ×.
- Desenfoque de movimiento: {{blur}} ×.
- Titular de ejemplo: {{name}}.

Valida cada valor (colores hexadecimales, números finitos dentro del rango, opciones cerradas, texto con `textContent` y como mucho 64 caracteres).

## 6. Responsive

A 390 px, texto arriba y foto debajo, a todo el ancho. El lienzo sigue el tamaño CSS de su bloque por `devicePixelRatio` (hasta 2) con un tope de 1 600 000 píxeles. La foto siempre cubre el marco: en lienzos más anchos o más altos que 3:2 se recorta, nunca se deforma. Comprueba titulares largos, giro del móvil y alturas bajas.

## 7. Accesibilidad

Con `prefers-reduced-motion: reduce` la foto queda quieta y nítida; un clic real en Reproducir solo hace un fundido corto, sin saltos. Botones de 44 px como mínimo con foco visible. El lienzo es decorativo; el contenido y los controles son HTML. Sin WebGL, o si se pierde el contexto, se muestra la primera foto fija con un aviso y se recupera sola al restaurarse.

## 8. Rendimiento

Una llamada por fotograma, tres texturas y un búfer de 32 bytes; nada se reasigna por fotograma. En reposo el shader toma una muestra por píxel; durante el salto, quince (cinco por canal), y treinta solo en los dos o tres fotogramas de la mezcla. Pausa el dibujo fuera de pantalla y con la pestaña oculta. Atiende `webglcontextlost` y `webglcontextrestored`. Al salir (`pagehide` o desmontaje) borra las texturas, el búfer, los shaders y el programa, desconecta los observadores y cancela el `requestAnimationFrame`. Carga solo la serie elegida.

## 9. Criterios de validación

El ciclo cierra en la primera foto en reposo; el corte cae a ±2 pasos (de 240 por tercio) del pico de velocidad, con la misma rapidez antes y después (±0,1); el amago baja el zoom de 1 y el reposo no pasa del 3,5 %; en el corte el zoom llega a la profundidad elegida (error del logaritmo < 2 %) para 3, 6 y 10 ×; desenfoque 0 en reposo; una llamada por fotograma y tres texturas; al cambiar de serie no queda un hueco; la pérdida de contexto muestra la foto fija; al salir no queda nada en la GPU. Revisa a 390 y 1 440 px y con movimiento reducido.
