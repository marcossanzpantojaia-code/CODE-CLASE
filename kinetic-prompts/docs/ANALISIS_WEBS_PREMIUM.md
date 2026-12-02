# Análisis de webs premium: qué transiciones usan y cómo las hacemos nuestras

Pedido del dueño (2026-12-02): «analiza las webs más premium y dime el tipo de transiciones que usan y qué imágenes darte; replícalas dándole un toque nuestro».

## 1. Método

- **Inspección propia (R1 según CASE-004):** cada web se abrió en Chromium a 1440 × 900 y se recorrió en 11 pasos de scroll, con `scripts/inspeccionar-referencia.mjs`.
- **Qué registra:**
  - lienzos y contextos (2D, WebGL);
  - vídeos;
  - secuencias de fotogramas (peticiones `…_0123.webp`);
  - modelos 3D;
  - librerías (GSAP, Lenis, three.js, Barba…);
  - CSS ligado al scroll (`animation-timeline`) y View Transitions;
  - elementos fijos.
- **Pruebas:** datos y hojas de capturas en `docs/premium-referencias/`.
- **Qué no se ha hecho:** no se ha copiado código ni recursos de ninguna web. Se transfieren **técnicas y principios**.
- **Sin acceso:** Porsche y Zaha Hadid bloquean los navegadores automáticos (403); Qatar Airways falló por HTTP/2, y Lusion no terminó de cargar (WebGL muy pesado).

## 2. Lo medido

| Web              | Sector       | Técnica principal medida                                                                                                                      | Peso del recorrido |
| ---------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------- | -----------------: |
| Polestar 4       | coche        | **425 fotogramas** de secuencia dibujados en 6 lienzos 2D, 7 vídeos, CSS `animation-timeline` y View Transitions en el CSS                    |             113 MB |
| Lucid Air        | coche        | **Sin librerías**: CSS ligado al scroll y View Transitions; dibujos técnicos de línea; mapa de autonomía con ruta                             |             4,7 MB |
| Rimac Nevera     | coche        | **Vídeo a sangre en pantalla dividida** (dos versiones del coche), Barba (transiciones de página), 2 contextos WebGL, 12 `mix-blend-mode`     |             207 MB |
| Rivian R1S       | coche        | Vídeo de héroe en bucle, Next.js                                                                                                              |             8,5 MB |
| Apple Vision Pro | producto     | **26 vídeos** que avanzan con el scroll, CSS `animation-timeline`, 1 contexto WebGL                                                           |             206 MB |
| Joby Aviation    | aviación     | **Ventanilla que se abre** al cielo, **77 fotogramas** del aparato, marcos redondeados que crecen y bloques de color en onda; Lenis y Next.js |              33 MB |
| Boom Supersonic  | aviación     | **Capítulos de vídeo a sangre** con el texto fijo encima; tipografía como titular de cine                                                     |             9,7 MB |
| BIG              | arquitectura | **Archivo editorial**: una columna de proyectos, carga con imagen difuminada, Lenis; página de 120 000 px                                     |              28 MB |
| Igloo Inc.       | Awwwards     | **3D real**: three.js, WebGL 2 y modelos comprimidos con Draco (`.drc`); una sola pantalla                                                    |              14 MB |

## 3. Los 11 tipos de transición y nuestra versión

| #   | Tipo                                            | Dónde                                                            | Qué consigue                                              | Nuestra versión (el toque propio)                                                                                                                                                                     | Web             | Recursos                  |
| --- | ----------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ------------------------- |
| 1   | **Secuencia de fotogramas ligada al scroll**    | Polestar (425), Joby (77), Apple (vídeo)                         | El producto gira o la cámara lo recorre al ritmo del dedo | **Giro de estudio con la luz que acompaña**: la barra de luz cruza la carrocería sincronizada con el giro, con mesetas para leer las cifras. Sin vídeo, el _barrido de luz_ sobre C1                  | Corvo           | V1 (vídeo, opcional) o C1 |
| 2   | **Capítulos de vídeo a sangre** con texto fijo  | Rimac, Boom, Rivian, Apple                                       | Ritmo de anuncio: un plano por idea                       | **Capítulos con relevo a máxima velocidad** (EDIT-001): el corte cae en el pico del movimiento, con estela de velocidad sobre la foto                                                                 | Corvo, Altura   | C6, A2                    |
| 3   | **Máscara que se abre desde un marco**          | Joby (ventanilla → cielo), Apple                                 | Del detalle al mundo en un solo gesto                     | **Ventanilla que se abre**: la persiana sube primero (anticipación), la cámara atraviesa la ventanilla con zoom exponencial y el exterior frena con contrazoom (paralaje)                             | Altura          | A8 + A2                   |
| 4   | **Pantalla dividida con dos versiones**         | Rimac (Nevera / Nevera R)                                        | Comparar sin cambiar de página                            | **Costura de luz**: una línea de luz separa dos estados (dos pinturas, o maqueta y edificio), con un brillo que la delata al moverse                                                                  | Corvo, Basalto  | C1 + C3, E2 + E1          |
| 5   | **Dibujo técnico**                              | Lucid (siluetas de línea)                                        | Ingeniería y precisión                                    | **Del plano a la carrocería**: el contorno real del coche, sacado del recorte de C5, se dibuja como un trazo y la foto se llena desde la línea. Es el mismo lenguaje de plano que Basalto             | Corvo           | C5                        |
| 6   | **Mapa con ruta dibujada**                      | Lucid (autonomía en San Francisco)                               | Una cifra convertida en un viaje                          | **Globo con ruta** (ya hecho, `scene-flight-globe`). Para Corvo, la autonomía como ruta Madrid → Lisboa sobre el mismo globo de puntos, más cerca                                                     | Altura, Corvo   | ninguno                   |
| 7   | **Configurador con muestras de color**          | Polestar, Lucid                                                  | Que el cliente se apropie del producto                    | **Frente de pintura**: el color nuevo recorre la carrocería con un borde brillante, entre el mismo coche recoloreado                                                                                  | Corvo           | C1–C4                     |
| 8   | **Scroll y transiciones nativas del navegador** | Lucid, Polestar y Apple (`animation-timeline`, View Transitions) | Fluidez con poco peso y sin librerías                     | **Base técnica de las tres webs**: View Transitions entre páginas con elementos compartidos (de la tarjeta del proyecto a su página) y CSS ligado al scroll en los textos. JavaScript solo para WebGL | las tres        | ninguno                   |
| 9   | **3D en tiempo real con modelos**               | Igloo (three.js + Draco)                                         | Un mundo explorable                                       | **3D procedural propio**: la ciudad que se levanta y el globo (ya hechos). three.js y los modelos siguen sin autorizar                                                                                | Basalto, Altura | ninguno                   |
| 10  | **Archivo editorial con carga difuminada**      | BIG                                                              | Una obra extensa, con calma                               | **Índice de proyectos** con imagen difuminada mientras carga y, al pasar el ratón, la planta del proyecto sobre su foto                                                                               | Basalto         | E1, E3–E5                 |
| 11  | **Bloques de color en onda** al final           | Joby                                                             | Cierre con identidad, no un pie gris                      | **Horizonte**: una onda azul noche y oro que sube como un despegue y deja la línea del horizonte de pie de página                                                                                     | Altura          | ninguno                   |

**Lo que comparten las mejores** (dirección de arte, ART-001):

- un protagonista por pantalla;
- tipografía de titular de cine;
- mesetas largas para leer;
- estudio blanco o negro para el producto;
- vídeo o fotograma fotorrealista, nunca ilustración genérica;
- interfaz mínima, con dos botones fijos (Polestar, Lucid).

**Lo que no hacen y nosotros sí:** reducción de movimiento, respaldo sin WebGL y contraste medido (CASE-002 ya lo observó).

## 4. Imágenes

Las 20 imágenes de `docs/ENCARGO_IMAGENES_PREMIUM.md` siguen siendo la base. Este análisis añade:

- **A8 · `ventanilla.png`** (imprescindible para el tipo 3): la vista desde dentro por una ventanilla de avión.
- **V1 y V2** (opcionales): vídeos cortos generados a partir de C1 y A2 con una herramienta de imagen a vídeo (Sora en ChatGPT, si tu plan lo incluye). Son lo que hace Polestar con 425 fotogramas. Con ellos se monta el tipo 1 de verdad; sin ellos, su versión con el barrido de luz.

## 5. Orden de construcción

1. **Sin imágenes, ya:**
   - **Ventanilla que se abre** (tipo 3), probada con las fotos libres que ya tenemos;
   - **Costura de luz** (tipo 4), probada también con esas fotos.
2. **Con C1–C7:** del plano a la carrocería (5), frente de pintura (7), capítulos (2) y barrido de luz (1).
3. **Con A1–A8:** la web Altura (3, 6, 11).
4. **Con E1–E6:** la web Basalto (4, 9, 10).
