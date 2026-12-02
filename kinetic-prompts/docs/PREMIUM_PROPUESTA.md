# Apartado Premium · propuesta para aprobar

Pedido del dueño (2026-12-02): «sigue añadiendo transiciones 3D originales, en un apartado que sea premium y sea una web acabada; pídeme las imágenes hechas con IA que necesites; haz de un coche, también de un avión recorriendo el mundo, de edificios y transiciones; el nivel tiene que ser ultraprofesional».

Según `kp-crear-web`, primero se propone y se espera la aprobación. Las imágenes se piden en `docs/ENCARGO_IMAGENES_PREMIUM.md`.

## 1. El apartado en la app

- **Premium** (`/premium`) es un apartado nuevo de la navegación. Cada elemento es **una web completa y acabada**: varias páginas, navegable y con su propia identidad.
- **Galería:** una tarjeta por web, con póster y vídeo del recorrido.
- **Ficha de cada web:**
  - la web navegable dentro de un marco de navegador, con selector Escritorio / Tablet / Móvil y la lista de páginas;
  - el **prompt maestro** y un **prompt por sección**, cada uno con su botón Copiar;
  - las transiciones 3D que usa, enlazadas a su ficha en Animaciones.
- **Transiciones 3D:** cada una se publica también como pieza suelta en el catálogo (3D / WebGL), con su prompt y su validación. Así sirven para cualquier web.
- **Técnica:** WebGL 1 propio, sin librerías nuevas. three.js sigue sin autorizar.

## 2. Las tres webs

Las tres son de nivel **cinematográfico premium**: historia en 3 actos con un protagonista, una transición 3D original por acto, y la parte comercial completa después de la historia (ART-001). Los nombres son ficticios.

### 2.1 Corvo · gran turismo eléctrico (coche)

- **Concepto:** lanzamiento del Corvo Strada, un gran turismo eléctrico. «El silencio también corre».
- **Paleta:**
  - negro carbón `#0B0C0E` (fondo);
  - blanco cálido `#F2EFEA` (texto);
  - ámbar `#E09A4F` (acento: la luz de los faros).
- **Tipografía (OFL):** Unbounded 300 para los titulares (ancha y técnica, ligera para no gritar) y Manrope para el texto.
- **Páginas:**
  - `index` (historia y producto);
  - `configura` (pintura y llantas);
  - `reserva` (prueba de conducción).
- **Guion:**

| Acto | Verbo              | Imagen                         | Transición 3D original                                                                                                                                                                                                                                                                            |
| ---- | ------------------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **Revelar**        | C1 (3/4 delantero sobre croma) | **Barrido de luz**. El coche está a oscuras en el estudio. Una barra de luz lo recorre de cola a morro, y el brillo crece donde la propia foto ya tiene reflejos, como un foco de estudio sobre la pintura. Antes, un contraluz tenue (anticipación). Se mueve con el scroll, con meseta al final |
| 2    | **Cortar el aire** | C5 (perfil sobre croma)        | **Túnel de viento**. Miles de líneas de flujo rodean la silueta real del coche, calculada a partir de su recorte: se separan en el morro, se pegan al techo y se desprenden en la cola. La velocidad del viento sigue al scroll y las cifras aerodinámicas aparecen en HTML                       |
| 3    | **Recorrer**       | C6 (en carretera)              | **Barrido de velocidad**. Estela direccional proporcional a la velocidad del scroll, giro de cámara de 1–2° desfasado y un acercamiento que respira y cae (Marriott)                                                                                                                              |

- **Después de la historia:**
  - **configurador:** al cambiar de color, un frente de pintura curvo con borde brillante recorre el coche, entre C1 y C2–C4 (el mismo coche recoloreado);
  - **interior** (C7);
  - **cifras:** autonomía, 0–100 y carga, en texto real;
  - **reserva y pie.**
- **Catálogo reutilizado:** `text-line-reveal`, `micro-magnetic-button` y `page-transition-diagonal`.

### 2.2 Altura · línea aérea de largo radio (avión recorriendo el mundo)

- **Concepto:** línea aérea con base en Madrid. «El mundo, a una noche de distancia».
- **Paleta:**
  - azul noche `#0E1B2C` (fondo);
  - marfil `#F5F1E8` (texto);
  - oro pálido `#C8A96A` (acento: las rutas).
- **Tipografía (OFL):** Fraunces para los titulares (serif editorial, de viaje clásico) y DM Sans para el texto.
- **Páginas:**
  - `index`;
  - `destinos`;
  - `reserva` (buscador de vuelos de demostración, sin pagos).
- **Guion:**

| Acto | Verbo        | Imagen                         | Transición 3D original                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---- | ------------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **Despegar** | A2 (avión sobre nubes)         | El titular emerge sobre la foto, con el avión cruzando por detrás del texto (capas)                                                                                                                                                                                                                                                                                                                                                               |
| 2    | **Cruzar**   | A1 (avión cenital sobre croma) | **Globo con ruta**. Un globo de puntos con las costas reales (Natural Earth, dominio público) y la ruta Madrid → Nueva York → Ciudad de México → Tokio → Ciudad del Cabo en arcos de círculo máximo. El avión, recortado de A1, vuela orientado a la tangente con una sombra que marca la altura. La cámara lo sigue con retraso y se aleja a mitad de cada vuelo. Hay terminador día y noche, y las luces de las ciudades se encienden al llegar |
| 3    | **Llegar**   | A3–A6 (destinos)               | **Del globo al destino**. La cámara cae sobre el punto de la ciudad y, en el pico de velocidad, corta a la foto del destino, que sale de su punto de interés (motor de «Salto entre fotos»)                                                                                                                                                                                                                                                       |

- **Después de la historia:**
  - **a bordo:** la cabina (A7), con detalle de la suite;
  - **flota y cifras;**
  - **buscador de vuelos y pie.**
- **Catálogo reutilizado:** `scene-photo-warp`, `text-soft-rise`, `micro-depth-button` y `page-transition-iris-shutter` (el obturador como ventanilla).

### 2.3 Basalto · estudio de arquitectura (edificios)

- **Concepto:** estudio de arquitectura. «Dibujamos con la luz que tendrá el edificio».
- **Paleta (clara, contraste con las otras dos):**
  - hormigón `#E9E6E1` (fondo);
  - grafito `#1E1F21` (texto);
  - terracota `#B5532F` (acento: la línea de obra).
- **Tipografía (OFL):** Instrument Serif para los titulares (cursiva con carácter) e Inter Tight para el texto.
- **Páginas:**
  - `index`;
  - `proyectos`;
  - `proyecto` (un caso completo);
  - `estudio`.
- **Guion:**

| Acto | Verbo        | Imagen                                     | Transición 3D original                                                                                                                                                                                                     |
| ---- | ------------ | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **Trazar**   | ninguna (procedural)                       | **La ciudad se levanta**. Una planta de manzanas sobre papel se extruye en volúmenes, con una ola desde el solar del proyecto. Luz cenital, sombras y oclusión suaves. La grúa de cámara sube y gira con pistas desfasadas |
| 2    | **Levantar** | E2 → E1 (maqueta → edificio, misma cámara) | **De la maqueta al edificio**. Una línea de obra terracota sube desde el suelo: debajo, el edificio real; encima, la maqueta blanca. Con un leve paralaje entre capas y un acercamiento al final                           |
| 3    | **Habitar**  | E3–E5                                      | **Galería de planos en profundidad**, con la luz de cada proyecto                                                                                                                                                          |

- **Después de la historia:**
  - **proyectos;**
  - **proceso;**
  - **estudio** (E6);
  - **contacto.**
- **Catálogo reutilizado:** `scroll-depth-gallery`, `page-transition-card-expand` (de proyecto a caso), `text-line-reveal` y `background-paper-grain`.

## 3. Calidad y validación

- **Recursos:**
  - la biblia visual del encargo, con inspección automática de cada imagen (AIIMG-001);
  - recorte por croma con `scripts/preparar-recursos.mjs`, sin halos;
  - todas con la misma luz por web.
- **Cada transición 3D:**
  - meseta → movimiento principal → meseta;
  - anticipación, curvas C1 y pistas desfasadas;
  - validada con el validador: bucle exacto, velocidad sin saltos, presupuesto de GPU, contexto perdido y liberación.
- **Cada web:**
  - 375, 768, 1280 y 1440 px;
  - movimiento reducido con la composición final estática;
  - contraste AA medido sobre las fotos (TEST-003);
  - SEO con datos estructurados;
  - sin reseñas inventadas;
  - formularios de demostración sin envío real.
- **Rendimiento:** las métricas se miden con Playwright. Lighthouse no está instalado y necesita autorización.

## 4. Orden de trabajo

1. **Ya, sin imágenes:** el apartado Premium en la app, el **globo con ruta** (los puntos de las costas no dependen de imágenes; el avión va como marcador provisional hasta que llegue A1) y **la ciudad que se levanta**.
2. **Con las imágenes del coche (C1–C7):** las transiciones de Corvo y la web completa.
3. **Con las de Altura (A1–A7) y Basalto (E1–E6):** sus webs.
