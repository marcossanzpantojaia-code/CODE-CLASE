# {{title}}

## 1. Objetivo visual

Empieza como un plano de situación visto desde arriba, dibujado sobre papel {{base}}:
- las manzanas, con sus calles trazadas en {{ink}};
- las parcelas, como rectángulos blancos con aristas;
- el solar del proyecto, en el centro y marcado con un discontinuo del color {{color}}.

El plano se convierte en maqueta de dos formas a la vez:
- **los edificios se levantan** con una ola que nace del solar: el proyecto sube primero y la ciudad responde;
- **la cámara**, como una grúa, baja de la vista en planta a una vista aérea a tres cuartos.

La maqueta es blanca, con aristas dibujadas, líneas de forjado en las fachadas y sombras proyectadas. Al final la ciudad se retira desde la periferia, el proyecto es lo último en bajar y la cámara vuelve a la planta. El titular «{{name}}» es HTML real.

## 2. Stack

Revisa y reutiliza el proyecto. La técnica necesita WebGL 1 (con búfer de plantilla) y JavaScript propio, sin librerías nuevas ni modelos.
<!-- solo: nextjs -->
En Next.js App Router, pon el lienzo y su motor en un componente cliente (`"use client"`) y el titular en HTML. Libera la GPU al desmontar.
<!-- fin -->
<!-- solo: astro -->
En Astro, deja el titular en HTML y monta el motor en un `<script>` del componente, con limpieza en `astro:before-swap` si hay transiciones de vista.
<!-- fin -->
<!-- solo: html -->
En HTML, carga el motor con un `<script>` local al final del `<body>` y libera la GPU en `pagehide`.
<!-- fin -->

## 3. Estructura

Mira primero cómo está organizado el proyecto e intégralo en la sección que corresponda, sin romper lo que ya existe. Un contenedor con el texto (etiqueta, titular, descripción y botones Reproducir y Pausar) y, al lado, un bloque decorativo (`aria-hidden="true"`) con el `<canvas>` y un respaldo SVG de la planta. El lienzo es transparente sobre el papel de la página.

## 4. Comportamiento paso a paso

1. **Reloj:** una sola fase `u` de 0 a 1 en {{duration}} s, en bucle, que alimenta todo (sin estado acumulado).
2. **Ciudad procedural con semilla fija** (siempre la misma):
   - una retícula de {{blocks}} × {{blocks}} manzanas, siempre en número impar para que el solar quede en el centro, con calles del 20 %;
   - cada manzana se divide en 1, 2 o 4 parcelas;
   - las alturas mezclan bloques bajos, medios y torres esbeltas, más altas hacia el centro, todas multiplicadas por {{height}};
   - el retardo de cada edificio es su distancia al solar (0–1) con algo de azar.
3. **Subida global `S`:**

   | `u` | Estado |
   |---|---|
   | 0–0,12 | planta |
   | 0,12–0,46 | sube, con `smoothstep` |
   | 0,46–0,74 | maqueta completa |
   | 0,74–0,95 | baja |

   Cada edificio sube con `smoothstep((S − 0,55·retardo) / 0,45)`, así que la ola sale del solar y vuelve a él.
4. **Cámara**, con pistas desfasadas: de 88° a 36° de elevación, empezando en u = 0,17 (después de la ola) y volviendo a la planta antes de que la ciudad termine de retirarse. Además gira hasta 34° en acimut, se acerca un 10 % en la meseta y apunta un poco por encima del suelo cuando está inclinada.
5. **Tres llamadas por fotograma:**
   1. el suelo de papel, con los bordillos y la marca discontinua del solar, desvanecido hacia los bordes;
   2. las sombras de cada edificio, con la base, el techo proyectado según el sol y las caras barridas. Usan el búfer de plantilla (`EQUAL 0`, `INCR`) para que cada píxel se oscurezca una sola vez aunque se crucen;
   3. los edificios.
6. **Edificios:** cinco caras por edificio en un solo búfer, con la altura calculada en el vertex shader.
   - **Luz:** cenital para los techos, difusa según el sol en las fachadas, y oclusión suave junto al suelo.
   - **Aristas:** dibujadas a partir de la uv de cada cara, en coordenadas reales.
   - **Detalle:** líneas de forjado cada 0,075 en las fachadas de los edificios altos.
   - **Proyecto:** en {{color}}.
   - **Niebla:** atmosférica hacia el papel en los edificios lejanos.
7. **Cambios en vivo:** acepta los parámetros sin recargar. Al cambiar el tamaño o la altura de la ciudad se reconstruyen sus tres búferes una vez.

## 5. Parámetros configurables

- Papel (fondo y suelo): {{base}}.
- Color del proyecto: {{color}}.
- Color del trazo: {{ink}}.
- Duración del ciclo: {{duration}} s.
- Tamaño de la ciudad: {{blocks}} manzanas por lado.
- Altura de la ciudad: {{height}} ×.
- Titular de ejemplo: {{name}}.

Valida cada valor: colores hexadecimales, números finitos dentro del rango, un número impar de manzanas y el texto con `textContent` y como mucho 64 caracteres.

## 6. Responsive

- **A 390 px:** texto arriba y ciudad debajo, a todo el ancho.
- **Encuadre:** la planta se ajusta a la dimensión menor del lienzo con margen.
- **Lienzo:** sigue el tamaño CSS por `devicePixelRatio` (hasta 2), con un tope de 1 600 000 píxeles.

## 7. Accesibilidad

- **Movimiento reducido:** con `prefers-reduced-motion: reduce` queda la planta quieta. Un clic real en Reproducir solo hace un fundido corto.
- **Controles:** botones de 44 px como mínimo, con foco visible.
- **Lienzo:** es decorativo; el texto es HTML.
- **Sin WebGL**, o si se pierde el contexto: respaldo SVG de la planta con un aviso, y se recupera solo al restaurarse.

## 8. Rendimiento

- **Coste:** tres llamadas por fotograma, ninguna textura y tres búferes estáticos (unos 120 edificios en la ciudad de 7 × 7). Nada se reasigna por fotograma.
- **Pausa:** el dibujo se detiene fuera de pantalla y con la pestaña oculta.
- **Contexto:** atiende `webglcontextlost` y `webglcontextrestored`.
- **Al salir** (`pagehide` o desmontaje): borra búferes, shaders y programas, desconecta los observadores y cancela el `requestAnimationFrame`.

## 9. Criterios de validación

- El ciclo cierra en la planta.
- El proyecto llega a media altura antes que la periferia y, al retirarse, la periferia baja antes que el proyecto.
- La planta y la maqueta son el mismo modelo (altura 0 al principio y al final, altura completa en la meseta).
- La cámara empieza a inclinarse después de que suban los edificios y vuelve a la planta antes de que la ciudad termine de retirarse.
- Tres llamadas por fotograma y ninguna textura.
- Al cambiar el tamaño se reconstruyen tres búferes.
- La pérdida de contexto muestra el respaldo.
- Al salir no queda nada en la GPU.
- Revisa a 390 y 1 440 px y con movimiento reducido.
