---
id: CASE-005
titulo: Lusion v3 (lusion.co), web de estudio 3D, Site of the Year 2023 en Awwwards — anatomía completa (escena WebGL única sincronizada con el DOM, física propia, pintura de cursor, túnel final, sonido y precarga) y qué se puede aprender sin copiarla
categoria: architecture
estado: INVESTIGADO
evidencia: DEMO_INSPECCIONADA (lusion.co el 2026-12-02 en Chromium sin cabeza con WebGL por software: DOM, CSS, red y capturas al hacer scroll) + CODIGO_INSPECCIONADO (nombres de módulos y parámetros públicos del paquete desplegado; no se reproduce su código) + ARTICULO_AUTOR_ANALIZADO (caso de estudio de su primera web en Awwwards, 2019) + METADATOS_VERIFICADOS (ficha de Awwwards de Lusion v3)
versiones: three.js r158 (REVISION="158" en el paquete desplegado); Astro (rutas /_astro/); SplitType
perfil: cinematografico
ultima_revision: 2026-12-02
---

# CASE-005 · Lusion v3: anatomía de una web de estudio 3D

Clase de referencia (CASE-004): **R1 · demo funcional verificada** (inspección propia) + **R2** para lo que cuenta su autor.

1. **Nombre y finalidad.** Entender **cómo está hecha** la web del estudio Lusion (Bristol), premiada como Site of the Year y Developer Site of the Year 2023 en Awwwards, para alcanzar ese nivel con una identidad propia. No es una plantilla: es una lista de técnicas, cifras y decisiones.

2. **Fuentes y URL.**
   - Web inspeccionada: https://lusion.co/ (2026-12-02). Evidencia en `evidence/research/2026-12-02-lusion/`: 9 hojas de capturas y `recursos-cargados.tsv` (100 recursos con tamaño y tipo).
   - Ficha de Awwwards: https://www.awwwards.com/sites/lusion-v3 — SOTD 2-10-2023, nota 8,25; premio de desarrollo 8,41 con **Animaciones/Transiciones 10,00**, WPO 9,00, Responsive 8,40, **Accesibilidad 7,40** y Semántica/SEO 7,60.
   - Caso de estudio de su primera web (Awwwards, 17-06-2019): https://www.awwwards.com/case-study-for-lusion-by-lusion-winner-of-site-of-the-month-may.html
   - Hilo del foro de three.js: https://discourse.threejs.org/t/mouse-effet-at-the-top-of-three-js-like-on-https-lusion-co/57385 — la distorsión del cursor es un pase de posprocesado que solo afecta al canvas WebGL.
   - Communication Arts no se pudo leer (503) y el artículo de Codrops de 2026 tampoco (403): no se citan.

3. **Ubicación.** Página de inicio. Secciones del DOM:
   1. `#home-hero`
   2. `#home-reel`
   3. `#home-featured`
   4. `#home-goal`
   5. `#end-section`
   6. `#footer-section`

   Además: `#header`, `#header-menu`, `#preloader`, `#transition-overlay` y `#scroll-indicator`.

4. **Resultado visual (lo que hace la página) [OBS].**
   - **Precarga.**
     - Pantalla negra con un contador de tres cifras (000→100) abajo a la izquierda, con cifras que **ruedan** en vertical.
     - En el centro, una barra de carga que se rompe en dos piezas. Las piezas **giran hasta formar la «L» del logotipo**.
   - **Cabecera.**
     - Logotipo a la izquierda. La frase de presentación va en la propia fila de la cabecera (Aeonik, 2,5vw) y se va al bajar.
     - A la derecha:
       - botón de sonido (círculo con onda dibujada en canvas);
       - «LET'S TALK» (píldora oscura con un punto);
       - «MENU ••» (píldora clara).
     - El menú **no es a pantalla completa**: despliega **tarjetas apiladas** bajo el botón:
       - enlaces, con un punto en la página actual;
       - suscripción al boletín;
       - una tarjeta oscura «Labs».
     - Hover del enlace: fondo en píldora, texto que rueda (texto + clon) y flecha que entra.
     - En móvil: capa del color de acento a pantalla completa con las mismas tarjetas.
   - **Héroe.**
     - Panel redondeado (≈20 px) a casi todo el ancho, con fondo oscuro degradado.
     - Dentro, ~30 objetos 3D brillantes (cruces de tubo en negro, blanco y azul) que **se atraen al centro, chocan entre sí y se apartan del cursor**.
     - Debajo, «SCROLL TO EXPLORE» entre cruces «+» alineadas a la rejilla.
   - **Bobina.**
     - Una **cinta 3D** (tubo azul) cruza el titular gigante «Bold Ideas, Brought to Life». Debajo va un párrafo y una píldora «Our Approach».
     - Una miniatura de vídeo a la izquierda **crece hasta un plano a todo el ancho que se curva** mientras viaja.
     - Encima, «PLAY ▶ REEL» enorme, partido por el botón de reproducir.
   - **Trabajos.**
     - Título «Featured Work» y rejilla de 2 columnas de tarjetas (radio 15 px, proporción 65 %).
     - Las tarjetas entran con una leve **rotación en perspectiva** y su imagen tiene **parallax de profundidad** con el ratón.
     - Pie con etiquetas en versalitas («web • design • 3d») y nombre. Al pasar el ratón, la flecha entra.
   - **Objetivo y túnel.**
     - Otra cinta (cian) cruza «Where Creative Ideas Become Immersive Experiences».
     - Una tableta con un astronauta **crece hasta llenar la pantalla**. Pasamos dentro: fondo negro con un **halo anular con aberración cromática**.
     - El texto «STEP INTO A NEW WORLD…» se separa en palabras que **vuelan hacia la cámara**.
     - Caída por un **túnel de rejilla** con luces que cambia de color por tramos (gris → verde → rojo/rosa) y termina en una **explosión de cristal** hacia un blanco lavanda.
   - **Cierre.** «Let's work together!» con cruces decorativas, «CONTINUE TO SCROLL» y pie con dirección y redes.
   - **Siempre activo:**
     - estela irisada del cursor que deforma lo que hay debajo;
     - indicador de scroll fino a la derecha que solo aparece al moverse.

5. **Explicación técnica [COD salvo indicación].**
   - **Una sola escena WebGL** en `<canvas id="canvas">` fijo a pantalla completa, detrás de un DOM transparente.
     - Cada sección del DOM tiene su **gemelo GL**: `ScrollDomRange` y `Ufx`/`UfxMesh`/`UfxTextMesh` son elementos del DOM dibujados como mallas (tarjetas, vídeo, textos de «PLAY REEL»).
     - Hay módulos `Stage3D` por sección.
   - **Arquitectura por clases.**
     - Núcleo: `App`, `PageManager`/`RouteManager`, `ScrollManager` (extiende `ScrollPane`), `Input`, `TaskManager`, `Preloader` y `TransitionOverlay`.
     - Audio: `GlobalAudios` y `HomePageAudios`.
     - Posprocesado: `Postprocessing` (`Bloom`, `Blur`, `BlueNoise`, `Smaa`, `Fsr`, `Final`), `ScreenPaint` + `ScreenPaintDistortion`.
     - Secciones: `HomeBalloons` (+`Physics`, `Body`, `Background`), `HomeReelSection`, `HomeFeaturedSection`/`ProjectItem`, `GoalSection`, `GoalTunnels`, `GoalBlackTunnel`, `GoalWhiteTunnel`, `GoalTunnelAstronauts`, `GoalTunnelGlass`, `GoalTunnelEfx` y `HomeGoalSectionTunnelTitle`.
     - Utilidades: `SecondOrderDynamics`, `BrownianMotion`, `Simple1DNoise` y `DeviceOrientationControls`.
   - **Física propia, sin librería.**
     - `HomeBalloonsBody` guarda posición, velocidad, cuaternión, velocidad angular y par.
     - La fuerza de «gravedad» apunta al centro (`-posición × 10`) más un impulso aleatorio. El choque usa **nubes de esferas** precalculadas por objeto (`SPHERES_DATA`).
     - Se dibujan con instancias y **matcap en EXR** (`home/matcap.exr`, 600 KB).
     - El fondo desenfocado sale de copias en caché con cuatro niveles de desenfoque (profundidad de campo barata).
     - Cámara con FOV 25 (teleobjetivo: poca deformación, aspecto de producto).
   - **Movimiento con personalidad.**
     - `SecondOrderDynamics` es el sistema de segundo orden con parámetros f, ζ y r del vídeo de t3ssel8r «Giving Personality to Procedural Animations using Math».
     - Mueve, por ejemplo, el foco de profundidad de las tarjetas (`new SecondOrderDynamics(v, 1, .6, 2)`): sigue al ratón con inercia y un leve rebote.
   - **Tarjetas con profundidad.**
     - Cada proyecto carga `home.webp` y `home_depth.webp`, un mapa de profundidad de 5 a 55 KB [MED].
     - El shader desplaza la imagen según la profundidad y el foco: falso 3D, ver GL-003.
   - **Pintura del cursor (`ScreenPaint`).**
     - Render targets de baja resolución con ping-pong (anterior/actual) y una versión desenfocada.
     - Parámetros públicos: `maxRadius=100`, `radiusDistanceRange=100`, `pushStrength=25`, `velocityDissipation=.985`, `weight1Dissipation=.985`, `weight2Dissipation=.5`, `accelerationDissipation=.8` y ruido *curl* opcional.
     - Un pase final usa ese campo para **desplazar las UV** y teñir de iridiscencia.
   - **Scroll propio.** `normalizeWheel` (de Facebook) y un scroll virtual: el documento mide 900 px y el contenido se mueve por transform. `easedScrollStrength` alimenta efectos por velocidad. El indicador tiene `MIN_BAR_SCALE_Y=.2`.
   - **Precarga.** `MIN_PRELOAD_DURATION=1`, `DELAY=1.5` y cifras con valor suavizado por dígito.
   - **Transición entre páginas.** Canvas 2D aparte (`#transition-overlay`) con bloques de píxel (`pixelWidth=min(42, ancho/30)`) y una línea de carga que se transforma.
   - **Activos [MED].**
     - Modelos en formato binario propio `.buf`: cruces 283 KB, astronauta ~830 KB en piezas, cristal roto 136 KB + 313 KB de animación, bloques de túnel 364 KB.
     - Cintas precalculadas: `line_reel.buf` y `line_goal.buf` (12,8 KB cada una).
     - Texturas WebP (base/normal/ARM), ruido azul `LDR_RGB1_0.png`, tablas de SMAA.
     - Vídeo de la bobina: `desktop.mp4` 4,98 MB y `mobile.mp4` 2,27 MB. La bobina completa está en Vimeo.
     - **19 sonidos OGG**: ambientes cinematográficos de 100–476 KB y clics, *focus*, *hover* y paso de página de 6–21 KB, más «glass_broken».
     - JS: un solo paquete de 305 KB comprimido (1,25 MB sin comprimir). Letra: Aeonik 400/500/cursiva, IBM Plex Mono y una mono propia de 1,6 KB.
   - **Móvil.** `DeviceOrientationControls`: la inclinación del teléfono sustituye al ratón (pide permiso en iOS). Hay versiones de recursos «ld» y «hd» y texturas `tablet.png`/`desktop.png` por dispositivo.
   - **Diseño [MED en CSS].**
     - Rejilla de 12 columnas con hueco de 2vw y margen lateral `max(5vw, 40px)`.
     - Radio global de 20 px y paleta mínima: `#f0f1fa` papel, `#1a2ffb` acento y negro.
     - Escala tipográfica en vw: titulares 8vw y `clamp(7em, 8vw, 20em)`.
     - Dos curvas de easing dominan: `cubic-bezier(.4,0,.1,1)` y `cubic-bezier(.35,0,0,1)`, 32 usos cada una, en 0,3–0,5 s.

6. **Tecnologías.**
   - three.js r158, Astro, SplitType, normalizeWheel y un generador estático.
   - Su web de 2019, según el caso de estudio: generador propio en Node.js, web estática, Houdini FX, Redshift3D, three.js, TweenLite, budo, webpack y less.

7. **Procedimiento (cómo se reproduce el nivel, no la web).**
   1. Escena WebGL única, fija, detrás del DOM, con módulos por sección que leen el rectángulo de su marcador del DOM en cada fotograma.
   2. Recursos **propios y precalculados**: física, curvas, animaciones horneadas y mapas de profundidad, comprimidos al máximo.
   3. Un protagonista por sección y una transición de lujo entre secciones: miniatura → plano curvo; tableta → túnel; túnel → blanco.
   4. Posprocesado barato y global (estela del cursor, viñeta, ruido azul contra bandas) que unifica todo.
   5. Microinteracciones con sonido y easing coherente.

8. **Parámetros configurables.**
   - Número de cuerpos y fuerza al centro; empuje y radio del cursor.
   - Disipación de la estela; f, ζ y r del seguimiento.
   - Curvatura del plano en tránsito; tramos de color del túnel.
   - Duración mínima de la precarga.

9. **Código.** No se reproduce. Los nombres y valores citados son **datos públicos del paquete desplegado**, leídos para entender la técnica. Cualquier implementación nuestra se escribe desde cero.

10. **Problemas habituales.**
    - El **scroll virtual** rompe la búsqueda en página, el scroll de accesibilidad y el teclado (la accesibilidad de Awwwards es 7,40).
    - El texto dentro de WebGL no se indexa (el autor lo reconoce en el foro).
    - Pesa mucho: 5 MB de vídeo, ~3 MB de texturas del astronauta y 19 sonidos.
    - En WebGL por software (capturas sin GPU) va a pocos fotogramas por segundo.

11. **Rendimiento y accesibilidad.**
    - **Lo bueno:** WPO 9,00, carga asíncrona por tramos, versiones por dispositivo y FSR para pintar a menor resolución y reescalar.
    - **Lo mejorable**, que es donde podemos superarla:
      - scroll nativo en vez de virtual;
      - texto real en el DOM;
      - movimiento reducido con alternativa quieta;
      - sonido apagado por defecto;
      - menú con foco atrapado y Esc.

12. **Compatibilidad.** WebGL 1/2 con three.js; `deviceorientation` con permiso en iOS 13+. No se probó en Safari ni Firefox.

13. **Aplicaciones.** Portadas de estudio o producto «de premio», escaparates de catálogo y webs premium. En Kinetic Prompts, la portada de la app (`docs/PORTADA_ESTRELLA.md`).

14. **Pruebas necesarias.**
    - Fotogramas por segundo con GPU real en un portátil medio y un móvil medio.
    - Coste de memoria GPU (TJ-001).
    - Scroll con teclado y lector de pantalla.
    - Movimiento reducido.
    - Capturas a 375, 768, 1280 y 1440.

15. **Estado de evidencia.**
    - **Visto en capturas:** todo el punto 4, en Chromium sin cabeza con WebGL por software.
    - **No visto:** el comportamiento con GPU real, el sonido (no se escuchó) y las páginas About y Projects.
    - **Leído en el código:** solo nombres de clases y parámetros públicos, sin copiar implementación.
    - **Sin leer:** Communication Arts y Codrops.
