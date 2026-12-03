---
id: CASE-006
titulo: Balance Studio (thebalancestudio.es) — escena 3D única de líneas sobre negro, cámara por fotogramas clave que gobierna los capítulos del DOM, geometría generada en código y «contenido primero»; lo que dicen sus artículos frente a lo medido, y qué se aprende sin copiarla
categoria: architecture
estado: INVESTIGADO
evidencia: DEMO_INSPECCIONADA (thebalancestudio.es el 2026-12-03 en Chromium sin cabeza con WebGL por software: DOM, CSS, red, contexto WebGL, programas, texturas subidas, LCP/CLS y capturas al bajar en escritorio y móvil, más variantes con movimiento reducido y sin WebGL) + CODIGO_INSPECCIONADO (nombres, cadenas y parámetros públicos del paquete desplegado; no se reproduce su código) + ARTICULO_AUTOR_ANALIZADO (cuatro artículos y dos casos del propio estudio) + DOCUMENTACION_OFICIAL_ANALIZADA (web.dev, LCP)
versiones: three.js r185 (window.__THREE__ = "185"); Lenis 1.3.25; @react-three/fiber (cadenas R3F y useFrame en el paquete); Next.js App Router compilado con Turbopack; WebGL2 con GLSL 300 es
perfil: cinematografico
ultima_revision: 2026-12-03
---

# CASE-006 · Balance Studio: escena 3D narrativa y «contenido primero»

Clase de referencia (CASE-004): **R1 · demo funcional verificada** (inspección propia) para lo medido y **R2** para lo que cuentan sus artículos. Encargo del dueño: `REF-BALANCE-001`, copiado tal cual en la carpeta de evidencias.

1. **Nombre y finalidad.**
   - Entender **cómo está hecha** la portada de Balance Studio (Madrid, estudio de diseño y desarrollo web). Es una sola escena 3D que se recorre con el scroll y que el estudio usa como demostración de que «el 3D no tiene por qué pesar».
   - Objetivo doble:
     - sacar técnicas de narrativa con cámara y de presupuesto de rendimiento para la portada de Kinetic Prompts;
     - **comprobar sus cifras publicadas**, en vez de creerlas.
   - No es una plantilla. No se replica su Tierra, su astronauta, sus textos ni su identidad.

2. **Fuentes y URL.**
   - Web inspeccionada: https://thebalancestudio.es/ (2026-12-03). Evidencia en `evidence/research/2026-12-03-balance/`:
     - `01-recorrido-escritorio.jpg` y `02-recorrido-movil.jpg`: hojas de capturas al bajar, a 1440×900 y 390×844;
     - `03-reducido-y-sin-webgl.jpg`: variantes con movimiento reducido y sin WebGL;
     - `recursos-cargados.tsv`: 21 recursos de la primera visita con bytes transferidos, codificados y descomprimidos;
     - `auditoria.json`: todas las cifras medidas;
     - `REF-BALANCE-001-documento-del-duenio.md`: el encargo, con sus patrones BAL-P01…P08.
   - Artículos y casos del estudio, leídos enteros:
     - [1] «Does 3D slow your website down?»: https://thebalancestudio.es/en/blog/does-3d-slow-your-website-down/
     - [2] Servicios: https://thebalancestudio.es/servicios/
     - [3] «Qué aporta el 3D a una web»: https://thebalancestudio.es/blog/que-aporta-el-3d-a-una-web/
     - [4] «Why your website is slow»: https://thebalancestudio.es/en/blog/why-your-website-is-slow/
     - [5] Caso Vértice: https://thebalancestudio.es/casos/vertice/
     - [6] Caso Democratik: https://thebalancestudio.es/casos/democratik/
   - Documentación oficial: [7] https://web.dev/articles/lcp. Los candidatos a LCP son imágenes, vídeo (póster o primer fotograma), fondos con `url()` y bloques de texto. Un `<canvas>` no está en la lista.

3. **Ubicación.** La página de inicio:
   - un único `<canvas>` dentro de `div.fr__canvas` (`position: fixed; z-index: 0`), detrás del DOM;
   - el texto de los capítulos en el DOM, encima;
   - una pantalla de carga (`div.loader__b`);
   - una rejilla de casos con 5 pósteres WebP.

4. **Resultado visual (lo que hace la página) [OBS].**
   - **Estética de plano técnico:** líneas blancas finas sobre negro, sin texturas de imagen.
   - **Recorrido:**
     - Al bajar, la cámara viaja por una sola escena: globo de líneas con costas, una órbita y una figura.
     - Rótulos enormes «BALANCE» y «STUDIO» hechos como **geometría 3D** (contorno de cada letra), ajustados al ancho del encuadre.
   - **Capítulos y fondo:**
     - Los capítulos del DOM (texto mono pequeño y titulares en Anton) aparecen y desaparecen según **dónde está la cámara**, no según el scroll en bruto.
     - El fondo se queda negro todo el recorrido. Las transiciones abren huecos, columnas y cortinas dentro de la propia escena.
   - **Móvil:** la misma escena, reencuadrada. Los rótulos 3D se ajustan al ancho del teléfono.
   - **Con movimiento reducido:** la escena 3D se crea y se mueve igual que sin él.
   - **Sin WebGL:** página vacía y errores de `THREE.WebGLRenderer`. El `<h1>` del DOM mide 1 px de ancho: solo existe para lectores de pantalla.

5. **Explicación técnica [COD salvo indicación].**
   - **Una sola escena persistente.**
     - El canvas sigue en `top: 0` después de bajar 3000 px y no se recrea [MED].
     - WebGL2 con `alpha`, `antialias` y `powerPreference: "high-performance"` [MED].
     - El contexto se crea **después** de que se pinte el contenido: a 3,0 s en escritorio y 2,7 s en móvil, con `load` a 2,2 s [MED]. Coincide con «deja que la página se pinte antes que la escena» [1].
   - **Todo es geometría generada [MED].**
     - Solo 7 programas y 14 shaders, todos GLSL 300 es.
     - Las únicas texturas subidas son 7 texturas de datos de 1×1. No hay cargadores GLTF, DRACO ni KTX2 en el paquete.
     - Coincide con «generar la geometría en lugar de descargarla» [3].
   - **Estilo de líneas.** Las mallas se dibujan como aristas (`EdgesGeometry` + `LineSegments`). Para el texto:
     - contornos de glifo propios;
     - `Shape` + `ExtrudeGeometry` sin bisel y con 4 segmentos por curva;
     - aristas con umbral de 24°.
     - No usan `FontLoader`. El rótulo se escala para llenar el ancho del frustum.
   - **Cámara narrativa.**
     - Una lista de fotogramas clave `{t, pos, mira, fov, encuadre}`. Para cada aspecto de pantalla se **agranda el FOV lo justo para que el encuadre quepa**: el mismo plano funciona en 16:9 y en vertical.
     - La pose se suaviza con un factor exponencial independiente de los fps (forma `1 − k^dt`) y suma un leve paralaje del puntero.
     - El **fotograma clave más cercano decide el capítulo del DOM**, de modo que texto y cámara no se desincronizan.
   - **Transiciones como uniforms.** Nombres públicos: `uComp`, `uCorr`, `uCorrW`, `uVoidR`, `uOpen`, `uCols` y `uSalida`. Composición, cortina y su ancho, radio de vacío, apertura, columnas y salida. Todo se hace en shader y no hay capas del DOM encima.
   - **Scroll.**
     - Lenis 1.3.25 con `lerp: 0.055`, `wheelMultiplier: 0.85` y `touchMultiplier: 1.1`.
     - Progreso global `p = scrollY / (scrollHeight − innerHeight)`.
     - No hay GSAP ni ScrollTrigger [COD: 0 apariciones].
   - **Lo que NO se encontró [COD]:** `castShadow` y `receiveShadow` en el código propio de la web (sí en el de three.js), ni ninguna rama de `prefers-reduced-motion` en el JS (solo 2 reglas CSS).

6. **Tecnologías.**
   - three.js r185, @react-three/fiber (sin drei), Lenis 1.3.25 y Next.js (App Router, Turbopack).
   - Letra: Anton y DM Mono, servidas desde su dominio.
   - El estudio declara Next.js, React, Three.js y Blender [2]. En la portada no se ha visto ningún recurso que venga de Blender.

7. **Procedimiento de implementación (patrones BAL-P01…P08 del encargo → nuestra portada).**

   | Patrón | En Balance (medido) | En Kinetic Prompts (implementado el 2026-12-03; sin probar con GPU real) |
   |---|---|---|
   | P01 Escena persistente | Un canvas fijo, un contexto | Ya lo teníamos (CASE-005): un canvas WebGL2 fijo y módulos anclados al DOM. El acto nuevo es un módulo más |
   | P02 Cámara narrativa | Fotogramas clave + FOV que encaja el encuadre + suavizado `1 − k^dt` + capítulo por fotograma más cercano | **Implementado desde cero.** `lib/escena/camara.ts`: tramos que frenan en cada fotograma, FOV que encaja el encuadre en la parte útil de la pantalla y capítulo por fotograma más cercano (5 pruebas unitarias). `lib/escena/equilibrio.ts`: suavizado exponencial, paralaje del puntero y proyección descentrada que deja sitio a la tarjeta de texto |
   | P03 Geometría generada | 0 modelos, 0 texturas | Escultura hecha en código: cajas biseladas, cilindros, una esfera y una lámina de vidrio. 0 modelos y 0 texturas; solo una imagen de respaldo de 13 KB para el modo quieto |
   | P04 Atmósfera continua | Fondo negro fijo | Mejorado: **barrido espacial de tono**. Un plano del mundo (el frente) se proyecta a la pantalla: a un lado papel, al otro noche, con una costura de latón. Piezas, suelo y fondo cambian en el mismo punto del espacio, y la tarjeta de texto cambia cuando el frente pasa por su centro. Colores de tokens |
   | P05 Reconfiguración | Cámara y transiciones en shader | Las piezas se separan, se alinean en rejilla, cambian de material y se vuelven a montar, con transformaciones interpoladas sin recrear nada |
   | P06 Tipografía volumétrica | Rótulos 3D; texto solo para lectores de pantalla | **No se copia:** el texto sigue siendo DOM real y legible. La escultura toma el papel de «firma» |
   | P07 Transición de capítulos | Uniforms de cortina y vacío | Capítulos del DOM con fundido y desplazamiento (solo transform y opacidad), sincronizados con la cámara |
   | P08 Presupuesto adaptativo | Sin rama de movimiento reducido; WebGL2 obligatorio | Movimiento reducido y sin WebGL → imagen fija + los cinco capítulos; DPR acotado; resolución dinámica; mapa de sombras de 2048 px (1024 en pantallas pequeñas); compilación paralela (`KHR_parallel_shader_compile`) en todos los módulos; marcas de rendimiento y `npm run medir:portada` |

   Además, del estilo de líneas: la escultura **nace como plano técnico** (aristas sobre papel) y **se convierte en materia** (travertino, vidrio esmerilado, latón y carbón con sombra real). Es la técnica de Balance, las aristas, puesta al servicio de nuestra historia: de la idea al objeto. Su estética no se copia.

8. **Parámetros configurables.**
   - Fotogramas clave de la cámara: t, posición, objetivo, FOV y encuadre mínimo.
   - Constante del suavizado exponencial y amplitud del paralaje.
   - Umbral de aristas, en grados.
   - Uniforms de transición.
   - Lerp y multiplicadores del scroll.
   - Momento en que se crea el contexto WebGL.

9. **Código.** No se reproduce. Los nombres y valores citados son **datos públicos del paquete desplegado**, leídos para entender la técnica. Nuestra implementación (punto 7) se escribe desde cero sobre nuestro motor WebGL2 propio. three.js, R3F y Lenis **no** están autorizados en el proyecto.

10. **Problemas habituales (vistos en la propia referencia).**
    - **Sin WebGL no hay web:** el texto grande es geometría y el `<h1>` es solo para lectores de pantalla.
    - **Sin movimiento reducido en el JS:** la escena se mueve igual.
    - **El scroll suavizado** (Lenis) cambia el tacto de la rueda. Con `lerp` 0,055 la página «llega tarde».
    - **Los artículos se desactualizan** frente al build real: hay que medir siempre en la fecha.
    - Con WebGL por software, 49 tareas largas en la carga: es un entorno pesimista, no representativo de una GPU real.

11. **Rendimiento y accesibilidad.**
    - **Lo que dicen frente a lo medido.**

      | Dato | Publicado por el estudio [1][4] | Medido el 2026-12-03 (primera visita, sin bajar) |
      |---|---|---|
      | JS | 630 KB en 6 archivos; 186 KB comprimidos | **12 archivos; 437 KB codificados; 1,64 MB descomprimidos** |
      | HTML | 33 KB; 6,9 KB comprimido | 42,6 KB; 8,4 KB transferidos |
      | Letra | 252 KB, de su dominio | 78 KB (Anton 57,6 + DM Mono 20,6), de su dominio |
      | Modelos y texturas | «todo va en los 186 KB» | 0 modelos y 0 texturas de imagen en la escena; aparte, 5 pósteres WebP del DOM (306 KB) |
      | three.js r185 | 87 KB comprimido | No se aisló: va repartido en los fragmentos |
      | Escena después del contenido | Sí [1] | **Sí:** contexto WebGL a 3,0 s; primer dibujo a 3,2 s |
      | Dejar de pintar si nadie mira [1] | Sí | No comprobable aquí: el canvas fijo siempre está a la vista; en reposo sigue a 30 fps (software) con ~25 llamadas de dibujo por fotograma |
      | Escena reducida o imagen fija en móvil medio [1] | Recomendado | No se vio: el móvil recibe la misma escena, con los mismos 7 programas |

      Lectura honesta:
      - la idea central, **geometría en código y escena después del contenido**, se cumple y se mide;
      - las **cifras de peso no coinciden** con su build actual: más del doble de JS y un tercio de la letra. Puede ser una versión posterior a la del artículo; no se puede saber desde fuera;
      - el LCP medido fue el texto de la pantalla de carga (1,2 s) y después un párrafo (3,0 s), no el canvas. Coincide con [7] y con su consejo de «pintar otra cosa primero».
    - **Lo bueno:**
      - contenido primero;
      - cero texturas y cero modelos;
      - 7 programas, pocas llamadas de dibujo;
      - CLS 0,0001;
      - letra servida desde su dominio;
      - extensión `KHR_parallel_shader_compile` disponible en el contexto.
    - **Lo mejorable**, que es donde podemos superarla:
      - alternativa quieta con texto real cuando no hay WebGL o con movimiento reducido;
      - scroll nativo;
      - pausar el dibujo cuando la escena está quieta;
      - escena reducida en móviles medios;
      - medir el **primer fotograma 3D útil** además del LCP [7].

12. **Compatibilidad.** WebGL2 obligatorio en la referencia. Probado solo en Chromium sin cabeza; Safari y Firefox no se probaron.

13. **Aplicaciones.** Portadas narrativas donde **la cámara cuenta la historia** y el texto acompaña: producto que se despieza, maqueta que se transforma, proceso explicado por capítulos. En Kinetic Prompts: el acto «Equilibrio» de la portada (`docs/PORTADA_ESTRELLA.md`).

14. **Pruebas necesarias.**
    - Fotogramas por segundo con GPU real en un portátil medio y un móvil medio.
    - Primer fotograma 3D útil frente a LCP.
    - Tareas largas en la carga, por el coste de compilar los shaders.
    - Scroll con teclado y lector de pantalla.
    - Movimiento reducido y sin WebGL.
    - Capturas a 375, 768, 1280 y 1440.

15. **Estado de evidencia.**
    - **Medido:** todo lo marcado [MED] y la tabla del punto 11, en Chromium sin cabeza con WebGL por software (SwiftShader).
    - **Leído en el código:** nombres, cadenas y parámetros públicos. No se ha copiado código.
    - **No verificado:**
      - comportamiento con GPU real;
      - si deja de pintar con la pestaña oculta;
      - de dónde salen el astronauta y las «sombras reales» que cita el artículo [1]: no se encontró `castShadow` ni `receiveShadow` en el código propio;
      - el peso de three.js por separado.
