# {{title}}

## 1. Objetivo visual

Un globo terráqueo de puntos con las costas reales sobre el fondo {{base}}. Un avión despega de Madrid y recorre la ruta «{{route}}» por arcos de círculo máximo dibujados en el color {{color}}, con su sombra sobre la Tierra, que se separa de él al ganar altura. La cámara lo sigue con un ligero retraso desde {{tilt}}° por encima de su latitud y se aleja a mitad de cada vuelo para enseñar la curvatura. El lado de noche se oscurece, las ciudades de la ruta brillan, la de llegada se enciende al aterrizar y su nombre aparece en HTML mientras el avión está en tierra. Los puntos de tierra van en el color {{land}}. El titular «{{name}}» es HTML real.

## 2. Stack

Revisa y reutiliza el proyecto. La técnica necesita WebGL 1 y JavaScript propio, sin librerías nuevas. Las costas salen de Natural Earth (`ne_50m_land`, dominio público), preprocesadas una sola vez a una rejilla de puntos.
<!-- solo: nextjs -->
En Next.js App Router, pon el lienzo y su motor en un componente cliente (`"use client"`) y el rótulo de la ciudad y el titular en HTML. Importa la rejilla de puntos como un módulo estático. Libera la GPU al desmontar.
<!-- fin -->
<!-- solo: astro -->
En Astro, deja el titular, la lista de escalas y el rótulo en HTML y monta el motor en un `<script>` del componente, con limpieza en `astro:before-swap` si hay transiciones de vista.
<!-- fin -->
<!-- solo: html -->
En HTML, carga la rejilla de puntos y el motor con `<script>` locales al final del `<body>` y libera la GPU en `pagehide`.
<!-- fin -->

## 3. Estructura

Mira primero cómo está organizado el proyecto e intégralo en la sección que corresponda, sin romper lo que ya existe.
- **Contenedor:** el texto (etiqueta, titular, lista de escalas, Reproducir y Pausar) y, al lado, un bloque decorativo (`aria-hidden="true"`) con el `<canvas>` y un respaldo SVG.
- **Rótulo de la ciudad:** un `<p>` fuera del bloque decorativo. Se coloca con `transform` sobre el punto proyectado de la ciudad.
- **Halo de atmósfera:** un degradado radial en CSS detrás del lienzo, sin otra pasada de WebGL.

Preparación de los datos (una vez, fuera del navegador):
1. Recorre filas de latitud cada 0,9° y pon en cada fila un número de puntos proporcional a cos(lat).
2. Quédate con los que caen en tierra según `ne_50m_land`. Quita la Antártida (lat < −62°).
3. Guarda lon y lat en centésimas de grado como int16. Son unos 13 400 puntos y 54 KB, que van tal cual a la GPU como atributo `SHORT`.

## 4. Comportamiento paso a paso

1. **Reloj:** una sola fase `u` de 0 a 1 en {{duration}} s, en bucle, que alimenta todo (sin estado acumulado). La ruta se reparte en tramos iguales y cada tramo vuelve a empezar donde acabó el anterior; el último aterriza en Madrid.
2. **Cada tramo:**
   - un 22 % en tierra: el avión gira despacio del rumbo de llegada al de salida;
   - después el vuelo: acelera en el 18 % inicial, crucero a velocidad constante y frena en el 18 % final, con velocidad continua.
   - La posición es la interpolación esférica entre las dos ciudades. La altura es `h·sin(πt)^0,8`, con `h` mayor cuanto más largo el vuelo.
3. **Seis llamadas por fotograma:**
   1. Océano: esfera de 48 × 96 con día y noche según un sol fijo y un borde de Fresnel teñido del color {{color}}.
   2. Puntos de tierra con `POINTS`, más tenues de noche y que se desvanecen en el limbo.
   3. Rutas: cintas de ancho constante en píxeles, calculadas en el vertex shader. Se ven completos los tramos volados y el actual hasta el avión, con una estela más brillante en el último 35 %. Se apagan las partes que quedan detrás del globo.
   4. Luces de ciudad, con un brillo suave para las de la ruta. La de salida se apaga al despegar y la de llegada se enciende al aterrizar.
   5. Sombra del avión sobre la superficie, desplazada en contra del sol según la altura y más difusa cuanto más alto.
   6. Avión: silueta vectorial propia hecha con funciones de distancia (fuselaje, alas en flecha, cola, motores y la línea de la deriva en {{color}}), sobre un cuadro orientado al rumbo.
4. **Cámara:**
   - mira al centro desde la posición del avión de hace un 2,5 % del tramo (retraso);
   - va {{tilt}}° por encima de su latitud;
   - se aleja hasta un 32 % con el pico a mitad del tramo, antes de la mitad del vuelo: las pistas no arrancan ni paran a la vez.
5. **Cierre del ciclo:** el viaje anterior se desvanece durante el primer reposo, en Madrid. Así la fase 0 y la 1 enseñan lo mismo.
6. **Cambios en vivo:** acepta los parámetros sin recargar. Al cambiar de ruta solo se reconstruye el búfer de las rutas.

## 5. Parámetros configurables

- Fondo (océano y cielo): {{base}}.
- Color de las rutas: {{color}}.
- Color de la tierra: {{land}}.
- Duración del viaje: {{duration}} s.
- Ruta: {{route}} (sustitúyela por las ciudades reales del negocio).
- Altura de la cámara: {{tilt}}°.
- Titular de ejemplo: {{name}}.

Valida cada valor (colores hexadecimales, números finitos dentro del rango, opciones cerradas, texto con `textContent` y como mucho 64 caracteres).

## 6. Responsive

- **A 390 px:** texto arriba y globo debajo, un poco más grande que el bloque.
- **Encuadre:** el globo ocupa el 86 % de la dimensión menor del lienzo y la cámara se aleja a partir de ahí.
- **Lienzo:** sigue el tamaño CSS por `devicePixelRatio` (hasta 2), con un tope de 1 600 000 píxeles. Los tamaños de puntos, cintas y avión van en proporción a la altura del lienzo.

## 7. Accesibilidad

- **Movimiento reducido:** con `prefers-reduced-motion: reduce` el globo queda quieto en Madrid. Un clic real en Reproducir solo hace un fundido corto.
- **Texto real:** las escalas están en el texto, y el rótulo de cada ciudad es HTML.
- **Controles:** botones de 44 px como mínimo, con foco visible.
- **Sin WebGL**, o si se pierde el contexto: respaldo estático con aviso, y se recupera solo al restaurarse.

## 8. Rendimiento

- **Coste por fotograma:** seis llamadas, ninguna textura y cinco búferes estáticos; nada se reasigna por fotograma.
- **Pausa:** el dibujo se detiene fuera de pantalla y con la pestaña oculta.
- **Contexto:** atiende `webglcontextlost` y `webglcontextrestored`.
- **Al salir** (`pagehide` o desmontaje): borra búferes, shaders y programas, desconecta los observadores y cancela el `requestAnimationFrame`.

## 9. Criterios de validación

- El ciclo cierra en Madrid.
- En cada tramo, la altura es 0 en tierra, el pico cae entre el 40 y el 60 % del vuelo y el avión llega a su ciudad (avance > 0,995).
- La cámara llega a su punto más lejano antes de la mitad del vuelo (al menos un 25 % más lejos) y vuelve antes de aterrizar.
- El nombre de la ciudad solo se ve con el avión en tierra.
- Seis llamadas por fotograma y ninguna textura.
- Al cambiar de ruta solo se reconstruye ese búfer.
- La pérdida de contexto muestra el respaldo.
- Al salir no queda nada en la GPU.
- Revisa a 390 y 1 440 px y con movimiento reducido.
