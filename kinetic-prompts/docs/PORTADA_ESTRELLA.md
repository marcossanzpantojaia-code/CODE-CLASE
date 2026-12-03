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

- **la marca K en 3D** como protagonista;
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
2. **Héroe.**
   - Panel de escena redondeado con unas 26 K en 3D de **laca negra, cerámica marfil y latón** (los materiales de las imágenes APP-1/2/3).
   - Se atraen al centro, chocan (nubes de esferas) y el cursor las aparta.
   - «DESLIZA PARA EXPLORAR» entre cruces «+».
3. **Bobina.**
   - Una cinta de latón cruza el titular gigante.
   - Una miniatura crece hasta un plano a todo el ancho que **se curva en el viaje**.
   - Dentro pasan nuestras piezas en vídeo, cambiando con **persianas y costura de luz** hechas en el shader.
   - «VER ▶ BOBINA» abre la bobina grande.
4. **Destacados.**
   - Las webs premium (Corvo, Basalto) y piezas elegidas.
   - Tarjetas que entran con giro en perspectiva y tienen **profundidad con el ratón** (mapa de profundidad propio, GL-003), con seguimiento de segundo orden (f, ζ, r).
5. **Objetivo y túnel.**
   - Segunda cinta sobre «Donde una idea se convierte en una web que se mueve».
   - Un póster crece hasta llenar la pantalla y entramos en el **túnel de la biblioteca**: paredes con nuestras 57 piezas.
   - Las palabras «ENTRA · EN · LA · BIBLIOTECA…» vuelan hacia la cámara.
   - Tramos de color: noche → bronce → marfil. El final es un fundido a papel.
6. **Cierre.** «¿Tienes una idea? Creemos tu web.» con cruces, «SIGUE BAJANDO» y pie con destinos y apartados.

**Siempre activo:**

- estela del cursor que deforma la escena GL e irisa;
- viñeta y ruido contra bandas;
- en móvil, la inclinación del teléfono hace de ratón, con permiso en iOS.

## Arquitectura

- **`lib/escena/`:** motor WebGL2 propio, que solo funciona en el cliente.
  - `gl`: contexto, programas, render targets, texturas y vídeo.
  - `mates`: matrices, cuaterniones y segundo orden.
  - `motor`: bucle único, scroll suavizado, rectángulos del DOM y pausa fuera de pantalla.
  - Un módulo por acto: `heroe`, `cinta`, `bobina`, `tarjetas`, `tunel` y `pintura` (estela y pase final).
  - `sonido`.
- **`components/portada/`:** el DOM de la portada (la información completa) y el montaje del motor.
  - Cada efecto se ancla a un marcador `data-escena="…"` del DOM, como el `ScrollDomRange` de Lusion.
- **Colores:** siempre de `styles/tokens.css`, leídos con `getComputedStyle` y pasados como _uniforms_. Ningún color suelto en la interfaz.
- **Rendimiento:**
  - DPR ≤ 2 con tope de píxeles;
  - escala dinámica de resolución si bajan los fotogramas (la idea de su FSR);
  - nada se dibuja fuera de pantalla;
  - vídeos cargados solo al acercarse.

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

## Estado (2026-12-03)

**Hecho y probado** (lint, tipos, 365 pruebas unitarias, e2e y build en verde; capturas revisadas a 320, 375, 768, 1024, 1280 y 1440):

- **Precarga** con cifras que ruedan y la barra que se dobla en la K.
  - Es decorativa: no se queda con los clics.
- **Cabecera** de píldoras legibles sobre cualquier fondo, con texto que rueda.
  - Menú de tres tarjetas con foco atrapado, Esc y foco de vuelta al botón.
  - En el móvil quedan marca, «Crear mi web» y menú; el sonido solo aparece a partir de 768 px.
- **Héroe** con 17 K (10 en el móvil) de latón, laca y marfil.
  - Física de nubes de esferas: atracción al centro, choques y el cursor que las aparta.
- **Bobina.**
  - La miniatura vuela, se curva y aterriza en la pantalla.
  - Ya fija, se abre a todo el viewport y vuelve a su sitio.
  - Las piezas en vídeo cambian con una transición líquida hecha en el shader (`lamina.ts`).
  - «VER ▶ BOBINA» solo aparece al final del vuelo, con la imagen velada debajo.
- **Cintas de latón** (cara de latón, revés de marfil) detrás de los titulares.
- **Destacados** con entrada en perspectiva por muelle de segundo orden, y profundidad con el ratón gracias a mapas de profundidad propios por saliencia.
- **Marco** con la imagen de travertino, cristal y latón (APP-2) y su propio mapa de profundidad.
- **Túnel** con las 57 piezas.
  - Las tres frases vuelan hacia la cámara sobre un fondo oscuro, y la luz del final solo se enciende cuando han pasado.
  - Después se funde en papel y el cierre sube encima de ese final, sin dejar una pantalla vacía.
- **Movimiento reducido o sin WebGL2:** la misma página, quieta y con imágenes.
- **Peso de la escena:** unos 27 KB comprimidos con gzip, sin dependencias nuevas.

**Distinto de lo planeado:**

- Entre piezas de la bobina hay una transición líquida, no persianas ni costura de luz.
- El túnel va de gris a color y termina en papel; no tiene tramos noche → bronce → marfil.
- En lugar del póster que crece antes del túnel está el marco con profundidad.

**Pendiente:**

- En el móvil, que la inclinación del teléfono haga de ratón (con permiso en iOS).
- Medir los fotogramas por segundo en un móvil real.
