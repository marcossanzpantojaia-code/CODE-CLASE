# Portada estrella: nivel Lusion con identidad propia

**Pedido del dueño (2026-12-02):** «quiero una web así [lusion.co]… analízala, extrae cómo se creó y prepárate para recrear una parecida… esfuerzo máximo, que sea brillante».

**Análisis completo:** `knowledge/architecture/CASE-005-lusion-v3-web-de-estudio-3d.md`, con capturas y lista de recursos en `knowledge/evidence/research/2026-12-02-lusion/`.

## Qué copiamos y qué no

| Se reproduce (oficio)                                                        | No se copia (es de Lusion)                                       |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Una escena WebGL única detrás del DOM, sincronizada con cada sección         | Su nombre, logotipo, textos y frases                             |
| Física propia de objetos que se atraen al centro, chocan y huyen del cursor  | Las cruces de tubo, el astronauta, la tableta y el cristal roto  |
| Estela del cursor que deforma e irisa                                        | Sus colores (`#f0f1fa` / `#1a2ffb`) y su letra (Aeonik, de pago) |
| Miniatura que crece hasta un plano curvo; tarjetas con mapa de profundidad   | Sus proyectos, imágenes, vídeos y sonidos                        |
| Precarga con cifras que ruedan y una barra que forma el logotipo             | Su código (no se reproduce ni una línea)                         |
| Túnel final con palabras que vuelan hacia la cámara y tramos de color        |                                                                  |
| Menú de tarjetas apiladas, píldoras, texto que rueda, rejilla con cruces «+» |                                                                  |

«Exactamente igual» sería una copia de la identidad de otro estudio. Lo que hacemos es su **nivel** y su **estructura**, con lo que es nuestro:

- **un busto con una máscara de latón**, de diseño propio, como protagonista del héroe (la K sigue en la precarga y en la cabecera);
- **nuestras 57 piezas** como material del túnel y de la bobina;
- **nuestras transiciones** del catálogo dentro de los shaders.

## Mejoras sobre la referencia

Su punto flojo en Awwwards es la accesibilidad (7,40). Por eso:

- **Scroll nativo** (no virtual): buscar en la página, el teclado y el lector de pantalla siguen funcionando.
- **Todo el texto es DOM real** (SEO), revelado con `transform` y `opacity`.
- **Movimiento reducido:** no se crea el canvas; quedan pósters quietos y la misma información.
- **Sin WebGL2:** la misma página con imágenes.
- **Sonido apagado por defecto** y sintetizado con WebAudio, sin archivos: 0 KB frente a sus 19 OGG.
- **Menú** con foco atrapado, Esc y foco de vuelta al botón.
- **Sin dependencias nuevas:** WebGL2 propio, sin three.js (no autorizado) y sin GSAP. El objetivo es que la escena pese menos de 60 KB comprimida, frente a sus 305 KB.

## Segunda referencia: Balance Studio (2026-12-03)

**Pedido del dueño:** «haz lo mismo con esta web [thebalancestudio.es], nútrete de sus conocimientos y aplícalos para mejorar nuestra web… todavía podemos mejorar mucho más».

**Análisis completo:** `knowledge/architecture/CASE-006-balance-studio-escena-3d-y-narrativa.md`, con capturas, lista de recursos y auditoría en `knowledge/evidence/research/2026-12-03-balance/`.

| Se toma (técnica)                                                                           | No se toma (es de Balance)                                    |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Cámara narrativa por fotogramas clave, con FOV que encaja el encuadre en cualquier pantalla | La Tierra, el astronauta y sus textos                         |
| Geometría hecha en código: cero modelos y cero texturas descargadas                         | Su estética de líneas blancas sobre negro                     |
| Aristas dibujadas desde la propia geometría (el «plano» que se vuelve materia)              | Los rótulos 3D en lugar de texto (el nuestro sigue en el DOM) |
| Capítulos del DOM sincronizados con el fotograma más cercano                                | Su scroll suavizado (Lenis): el nuestro sigue siendo nativo   |
| Transiciones hechas con uniforms, sin recrear nada                                          | Su código (no se reproduce ni una línea)                      |

**Donde la superamos** (medido en la propia referencia, ver CASE-006 §11):

- **Contenido primero de verdad:** en Balance, el LCP fue el texto de su precarga (1,2 s) y después un párrafo (3,0 s). En la nuestra es la imagen del héroe, que se pinta antes de que arranque la escena. Las cifras no se comparan entre sí: la suya se midió por internet y la nuestra en local.
- **Sin WebGL o con movimiento reducido** su página queda vacía o se mueve igual. La nuestra enseña la imagen fija y los cinco capítulos.
- **Sombras reales** (mapa de sombras con filtrado PCF) y sombras de contacto, que Balance no tiene.

## Los actos (nuestra versión)

0. **Precarga.**
   - Negro, cifras 000→100 que ruedan abajo a la izquierda.
   - La barra de carga se parte en los tres trazos de nuestra K, que giran hasta formar la marca.
1. **Cabecera.**
   - Marca K + «KINETIC PROMPTS» y, en la misma fila, la frase de presentación.
   - Sonido (onda en canvas), «Crear mi web •» y «Menú ••».
   - El menú despliega tres tarjetas:
     - destinos;
     - Premium por suscripción;
     - una tarjeta oscura con la Pizarra y el Arquitecto final.
   - En móvil, capa del color de escena a pantalla completa.
2. **Héroe «Máscara».** Diseño propio: no reproduce ningún personaje ni a ninguna persona real.
   - Panel de escena redondeado con un busto anónimo de **cerámica marfil**, con los ojos cerrados, y una máscara ovalada de siete láminas de **latón**, con **laca** por dentro (los materiales de las imágenes APP-1/2/3).
   - El busto se esculpe en código: una superficie radial (cráneo y cara unidos con suavidad y una veintena de relieves) que la GPU calcula una sola vez con _transform feedback_.
   - Tras la precarga, las láminas llegan girando alrededor de la cabeza y encajan de la barbilla a la frente, cada una con una costura de luz.
   - Al bajar la página se abren de la frente a la barbilla. Al pulsar el panel, o con Intro y Espacio cuando tiene el foco, se abren o se cierran.
   - La cabeza mira hacia el cursor (o según la inclinación del teléfono) y respira un poco.
   - Sombras reales (mapa de profundidad, 8 muestras) y un contraluz cálido contra la noche del panel.
   - «DESLIZA PARA EXPLORAR» entre cruces «+».
3. **Bobina.**
   - Una cinta de latón cruza el titular gigante.
   - Una miniatura crece hasta un plano a todo el ancho que **se curva en el viaje**.
   - Dentro pasan nuestras piezas en vídeo, cambiando con **persianas y costura de luz** hechas en el shader.
   - «VER ▶ BOBINA» abre la bobina grande.
4. **Destacados.**
   - Las webs premium (Corvo, Basalto) y piezas elegidas.
   - Tarjetas que entran con giro en perspectiva y tienen **profundidad con el ratón** (mapa de profundidad propio, GL-003), con seguimiento de segundo orden (f, ζ, r).
5. **Objetivo.** Segunda cinta sobre «Donde una idea se convierte en una web que se mueve».
6. **Equilibrio** (de CASE-006). Una escultura en equilibrio, hecha en código, cuenta cómo trabaja la app en cinco capítulos fijados en pantalla:
   - **La idea:** la escultura aparece como plano técnico, solo aristas sobre papel, y un barrido de latón la convierte en materia: travertino, vidrio, latón, laca y cerámica.
   - **Piezas con fuentes:** se despieza; cada pieza flota en su sitio con su sombra.
   - **Verificación:** vista cenital, las piezas se alinean en una rejilla y una línea de escaneo las recorre.
   - **Tu tono:** un frente cruza el espacio y lo que queda detrás pasa de papel a noche, con una costura de latón.
   - **Tu web:** la escultura se vuelve a montar, ya en noche, y la balanza oscila con un muelle de segundo orden.
   - La cámara recorre cinco fotogramas clave. El texto va en una tarjeta del DOM a la izquierda (abajo en pantallas verticales) y la proyección se descentra para que la escultura no quede debajo.
7. **Túnel.**
   - Un póster crece hasta llenar la pantalla y entramos en el **túnel de la biblioteca**: paredes con nuestras 57 piezas.
   - Las palabras «ENTRA · EN · LA · BIBLIOTECA…» vuelan hacia la cámara.
   - Tramos de color: noche → bronce → marfil. El final es un fundido a papel.
8. **Cierre.** «¿Tienes una idea? Creemos tu web.» con cruces, «SIGUE BAJANDO» y pie con destinos y apartados.

**Siempre activo:**

- estela del cursor que deforma la escena GL e irisa;
- viñeta y ruido contra bandas;
- en móvil, la inclinación del teléfono hace de ratón, con permiso en iOS.

## Arquitectura

- **`lib/escena/`:** motor WebGL2 propio, que solo funciona en el cliente.
  - `gl`: contexto, programas (compilados en paralelo con `KHR_parallel_shader_compile` cuando existe), render targets, mapas de sombra, texturas y vídeo.
  - `mates`: matrices, cuaterniones (con slerp) y segundo orden.
  - `geometria`: cajas biseladas, esferas y cilindros generados en código.
  - `camara`: cámara narrativa por fotogramas clave (CASE-006), con pruebas unitarias.
  - `motor`: bucle único, scroll suavizado, rectángulos del DOM y pausa fuera de pantalla.
  - Un módulo por acto: `mascara` (héroe), `cinta`, `bobina`, `tarjetas`, `equilibrio`, `tunel` y `pintura` (estela y pase final).
  - `mascara-plan`: el orden en que se abren y se cierran las láminas, sin WebGL y con pruebas unitarias.
  - `sonido`.
- **`components/portada/`:** el DOM de la portada (la información completa) y el montaje del motor.
  - Cada efecto se ancla a un marcador `data-escena="…"` del DOM, como el `ScrollDomRange` de Lusion.
- **Colores:** siempre de `styles/tokens.css`, leídos con `getComputedStyle` y pasados como _uniforms_. Ningún color suelto en la interfaz.
- **Rendimiento:**
  - DPR ≤ 2 con tope de píxeles;
  - escala dinámica de resolución si bajan los fotogramas (la idea de su FSR);
  - nada se dibuja fuera de pantalla;
  - el motor arranca en cuanto tiene los shaders: imágenes, atlas y vídeo se piden al acercarse a cada acto;
  - los shaders se compilan en paralelo y sin bloquear el hilo principal mientras se espera;
  - el motor deja dos marcas de rendimiento: `kp-escena-arranque` y `kp-escena-primer-fotograma`;
  - `npm run medir:portada [url]` mide LCP, CLS, tareas largas, primer fotograma 3D, bytes por tipo y fotogramas en reposo, en escritorio y en móvil.

## Fases

1. Motor, precarga, cabecera con menú, héroe con física, estela del cursor y fondo.
2. Bobina: cinta, plano curvo y transiciones entre piezas.
3. Destacados con profundidad.
4. Objetivo, túnel y cierre.
5. Sonido, inclinación en móvil y pulido.
6. **Verificación:**
   - capturas a 375, 768, 1280 y 1440;
   - movimiento reducido y sin WebGL;
   - fotogramas por segundo;
   - lint, tipos, pruebas, e2e y build en verde.

## Estado (2026-12-04)

**Hecho y probado** (lint, tipos, 375 pruebas unitarias, e2e y build en verde; capturas revisadas a 320, 375, 768, 1024, 1280 y 1440; el acto «Equilibrio», a 390, 768, 1280 y 1440):

- **Precarga** con cifras que ruedan y la barra que se dobla en la K.
  - Es decorativa: no se queda con los clics.
- **Cabecera** de píldoras legibles sobre cualquier fondo, con texto que rueda.
  - Menú de tres tarjetas con foco atrapado, Esc y foco de vuelta al botón.
  - En el móvil quedan marca, «Crear mi web» y menú; el sonido solo aparece a partir de 768 px.
- **Héroe «Máscara»** (2026-12-04; sustituye a las 17 K de latón, laca y marfil).
  - Las láminas encajan tras la precarga, se abren al bajar y se abren o se cierran al pulsar el panel o con Intro y Espacio (`aria-pressed` dice si está cerrada).
  - El orden de las láminas tiene 5 pruebas unitarias (`lib/escena/mascara-plan.test.ts`).
  - Revisado en la portada real a 375, 768, 1280 y 1440, con clic, teclado y scroll, sin avisos en la consola.
  - Con movimiento reducido o sin WebGL se ve el póster nuevo (16 KB): el primer fotograma de la escena.
- **Bobina.**
  - La miniatura vuela, se curva y aterriza en la pantalla.
  - Ya fija, se abre a todo el viewport y vuelve a su sitio.
  - Las piezas en vídeo cambian con una transición líquida hecha en el shader (`lamina.ts`).
  - «VER ▶ BOBINA» solo aparece al final del vuelo, con la imagen velada debajo.
- **Cintas de latón** (cara de latón, revés de marfil) detrás de los titulares.
- **Destacados** con entrada en perspectiva por muelle de segundo orden, y profundidad con el ratón gracias a mapas de profundidad propios por saliencia.
- **Equilibrio** (sustituye al marco con la imagen APP-2):
  - 11 piezas hechas en código, con mapa de sombras real (PCF de 8 muestras), sombras de contacto y luz de contorno;
  - el plano técnico se dibuja con las aristas de la propia geometría y un barrido lo convierte en materia;
  - despiece, rejilla con escaneo, barrido espacial de tono con costura de latón y montaje final en noche;
  - cámara narrativa con cinco fotogramas clave y una tarjeta de capítulos del DOM que la sigue (y cambia de tono cuando el frente pasa por su centro);
  - modo quieto: una imagen de 13 KB renderizada con nuestra propia escena y los cinco capítulos en lista.
- **Túnel** con las 57 piezas.
  - Las tres frases vuelan hacia la cámara sobre un fondo oscuro, y la luz del final solo se enciende cuando han pasado.
  - Después se funde en papel y el cierre sube encima de ese final, sin dejar una pantalla vacía.
- **Movimiento reducido o sin WebGL2:** la misma página, quieta y con imágenes.
- **Peso de la escena:** todos los módulos, el acto «Equilibrio» incluido, van en un archivo de 78,1 KB que ocupa 27,7 KB con gzip. Sin dependencias nuevas.

**Medición** (`npm run medir:portada` contra `npm run build` + `next start`, en local, dos pasadas por versión; Chromium sin GPU, con WebGL por software). «Antes» es el commit del acto «Equilibrio»; «ahora», con las imágenes y el vídeo pedidos al acercarse:

| Medida                               | Escritorio 1440 × 900: antes → ahora | Móvil 390 × 844 (DPR 2): antes → ahora |
| ------------------------------------ | ------------------------------------ | -------------------------------------- |
| Total de la primera visita           | 1,57 MB → **504 KB**                 | 1,57 MB → **626 KB**                   |
| Primer fotograma 3D                  | 539–556 ms → **391 ms**              | 459–482 ms → **291–336 ms**            |
| Bloqueo hasta el primer fotograma 3D | 422–434 ms → **169–180 ms**          | 81–89 ms → 64–95 ms                    |
| LCP (imagen del héroe, del DOM)      | 88–120 ms → 104–112 ms               | 76–96 ms → 92–104 ms                   |
| CLS                                  | 0 → 0                                | 0 → 0                                  |
| Arranque de la escena                | 177–198 ms → 169–176 ms              | 179–184 ms → 173–189 ms                |
| JavaScript transferido               | 263 KB en 15 archivos (sin cambios)  | 263 KB en 15 archivos (sin cambios)    |
| Fotogramas por segundo en reposo     | 9 → 11                               | 10 → 11                                |

- **Qué cambió:** el motor ya no espera a ninguna descarga para pintar el primer fotograma. Solo espera a los shaders. El primer vídeo de la bobina (542 KB), las imágenes de destacados con sus mapas de profundidad y el atlas del túnel se piden al acercarse:
  - el vídeo, cuando la miniatura está a un cuarto de pantalla;
  - las tarjetas, a dos pantallas y media;
  - el túnel, a tres.

  Hasta entonces se ven las imágenes del DOM. Si una imagen llega con la tarjeta ya en pantalla (al saltar a mitad de página), la tarjeta aparece en su sitio sin repetir la entrada.

- **Lo que queda en la primera visita:**
  - JavaScript, 263 KB (la escena entera son 27,7 KB con gzip);
  - letras, 87 KB;
  - el póster del héroe;
  - los dos pósters de la bobina, que están a menos de una pantalla.

  En el móvil, el navegador adelanta además dos imágenes de destacados con `loading="lazy"`.

- Los fotogramas por segundo y las tareas largas salen de un contenedor sin GPU: con WebGL por software cada fotograma tarda unos 100 ms. Sirven para comparar versiones, no como cifra real. En un equipo con GPU no se ha medido todavía.
- Las cifras de Balance (CASE-006 §11) se midieron por internet y estas en local: los tiempos no se comparan entre sí. Los pesos sí. Balance transfiere 437 KB de JavaScript en la primera visita, y nosotros 263 KB.

**Distinto de lo planeado:**

- Entre piezas de la bobina hay una transición líquida, no persianas ni costura de luz.
- El túnel va de gris a color y termina en papel; no tiene tramos noche → bronce → marfil.
- En lugar del póster que crece antes del túnel está el acto «Equilibrio».

**Pendiente:**

- En el móvil, que la inclinación del teléfono haga de ratón (con permiso en iOS).
- Medir los fotogramas por segundo y las sombras en un equipo con GPU y en un móvil real.
