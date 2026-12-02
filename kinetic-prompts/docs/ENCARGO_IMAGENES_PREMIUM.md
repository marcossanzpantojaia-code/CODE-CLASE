# Encargo de imágenes · apartado Premium

Imágenes generadas con IA por el dueño (ChatGPT) para las tres webs premium de `docs/PREMIUM_PROPUESTA.md`. Son **21 imágenes** (20 + la ventanilla A8, que añade el análisis de `docs/ANALISIS_WEBS_PREMIUM.md`) y **2 vídeos opcionales**. Se pueden entregar por tandas, **empezando por el coche**.

## Cómo generarlas (importante para que parezcan un solo rodaje)

1. **Genera primero la imagen «ancla» de cada web** (C1, A1, E1). Las demás de esa web se piden **en la misma conversación de ChatGPT, adjuntando la ancla** y diciendo «mismo coche / mismo avión / mismo edificio, misma luz».
2. **Recoloreados y maqueta** (C2–C4, E2): usa la opción de **editar la imagen** de ChatGPT sobre la ancla, no una generación nueva. Así no cambia la forma.
3. **Fondo para recortar** (C1–C5, A1): verde croma liso. Si ChatGPT te ofrece **fondo transparente (PNG)**, mejor todavía.
4. **Prohibido en todas:** texto, letras, matrículas, logotipos, marcas, insignias, marcas de agua y marcos.
5. **Formato:** horizontal **1536 × 1024**, salvo A1, que es cuadrada **1024 × 1024**.

## Entrega

- Súbelas a la carpeta `kinetic-prompts-imagenes/premium` de tu Google Drive, o adjúntalas en este chat (mejor de 3 en 3), con el **nombre exacto** de la lista.
- Si alguna sale con texto, con el objeto cortado por el borde o con otro ángulo, pídele a ChatGPT que la repita indicándole el fallo.

---

## Web 1 · Corvo (coche)

**Biblia visual:**

- **Coche:** gran turismo eléctrico ficticio, coupé de dos puertas, bajo y ancho, capó largo, techo en caída (fastback), faros de línea LED muy fina delante y detrás, llantas aerodinámicas de 21″, sin parrilla.
- **Estudio:** cámara baja (60 cm), objetivo de 85 mm, softbox grande arriba a la izquierda y luz de contorno a la derecha.
- **Pintura base:** negro obsidiana metalizado.

### C1 · `coche-34-negro.png` (ANCLA, imprescindible)

```text
Photorealistic automotive studio photograph of a fictional sleek electric grand tourer coupe, two doors, low and wide stance, long hood, fastback roofline, ultra-thin LED light bar headlights, 21-inch aerodynamic wheels, no grille, metallic obsidian black paint. Front three-quarter view, the car pointing toward the LEFT side of the frame, whole car inside the frame with generous margin on all sides, camera low at 60 cm height, 85mm lens. Large softbox key light from upper left creating long clean reflections on the body, thin rim light from the right outlining the roof and rear. Perfectly flat uniform chroma green background (#00B140), no floor reflection, no shadow on the background, no text, no logos, no badges, no license plate. 1536x1024.
```

### C2, C3 y C4 · recoloreados de C1 (imprescindibles, con «editar imagen» sobre C1)

```text
Edit this exact image: keep the same car, same angle, same lighting, same reflections and same green background. Change ONLY the paint color to [COLOR]. Do not change the shape, the wheels or the framing.
```

- `coche-34-grafito.png` → `[COLOR]` = `satin graphite grey`
- `coche-34-granate.png` → `[COLOR]` = `deep garnet red metallic`
- `coche-34-perla.png` → `[COLOR]` = `pearl white`

### C5 · `coche-perfil.png` (imprescindible, adjuntando C1)

```text
The same car as in the attached image (same design, same obsidian black paint). Exact side profile view, the car pointing toward the LEFT, camera at the height of the door handles, 100mm lens, perfectly horizontal, whole car inside the frame with generous margin, wheels clearly visible. Same studio lighting, perfectly flat uniform chroma green background (#00B140), no shadow on the background, no text, no logos, no license plate. 1536x1024.
```

### C6 · `coche-carretera.png` (imprescindible, adjuntando C1)

```text
The same car as in the attached image (same design, obsidian black paint) driving on an empty coastal cliff road at golden hour, panning shot: the car sharp, the background and the road with strong horizontal motion blur. The car in the RIGHT half of the frame heading toward the LEFT, the left third of the image calm (sea and sky) for text. Warm low sun from behind the camera on the left, cinematic color grade, no other cars, no people, no text, no logos, no license plate. 1536x1024.
```

### C7 · `coche-interior.png` (imprescindible)

```text
Photorealistic interior of a fictional luxury electric grand tourer at night, view from the passenger seat toward the driver side: minimalist dashboard, slim wide black screen turned off, leather and brushed aluminium, warm amber ambient light strips, city lights softly blurred through the windscreen. No text, no logos, no icons on screens. 1536x1024.
```

### C8 · `coche-faro.png` (opcional, adjuntando C1)

```text
Macro detail of the front ultra-thin LED light bar of the car in the attached image, lit, in a dark studio, shallow depth of field, reflections on the black paint, no text, no logos. 1536x1024.
```

---

## Web 2 · Altura (línea aérea)

**Biblia visual:**

- **Avión:** bimotor de fuselaje ancho, casco blanco y deriva azul noche con una línea fina dorada. **Sin letras ni logotipos en el avión.**
- **Destinos:** hora azul o dorada, vista elevada y el mismo tratamiento de color cinematográfico en todos.

### A1 · `avion-cenital.png` (ANCLA, imprescindible, cuadrada)

```text
Photorealistic commercial wide-body twin-engine airliner seen exactly from directly above (top-down orthographic view), nose pointing UP, white fuselage and wings, deep navy blue tail fin with a thin gold line, no lettering, no logos, no registration. The aircraft centered and filling about 80% of the frame with margin on all sides. Soft even daylight from the top of the frame. Perfectly flat uniform chroma green background (#00B140), no shadow on the background. 1024x1024.
```

### A2 · `avion-nubes.png` (imprescindible, adjuntando A1)

```text
The same airliner livery as in the attached image (white, navy tail with thin gold line, no lettering) flying above a sea of clouds at sunrise, side three-quarter view, the aircraft in the RIGHT third of the frame heading toward the LEFT, warm golden light, the left two thirds of the image calm sky and clouds for text, cinematic, photorealistic, no text, no logos. 1536x1024.
```

### A3–A6 · destinos (imprescindibles, el mismo prompt cambiando la ciudad)

```text
Photorealistic cinematic travel photograph of [CITY VIEW] at blue hour, elevated viewpoint, 35mm lens, warm city lights against a deep blue sky, the main landmark slightly RIGHT of center, horizon in the lower third, no visible text, no brand signs, no people close-up. Consistent elegant color grade. 1536x1024.
```

- `destino-nueva-york.png` → `[CITY VIEW]` = `the Manhattan skyline seen from across the river`
- `destino-ciudad-de-mexico.png` → `[CITY VIEW]` = `Mexico City with the Palacio de Bellas Artes and the Torre Latinoamericana`
- `destino-tokio.png` → `[CITY VIEW]` = `Tokyo skyline with Mount Fuji in the distance`
- `destino-ciudad-del-cabo.png` → `[CITY VIEW]` = `Cape Town with Table Mountain above the city lights`

### A7 · `cabina-business.png` (imprescindible)

```text
Photorealistic interior of a premium business class suite on a long-haul flight at night, lie-flat seat with navy fabric and ivory leather, warm reading light, the window showing a deep blue dusk sky above clouds, elegant and calm, no logos, no text, no people. 1536x1024.
```

### A8 · `ventanilla.png` (imprescindible, para la ventanilla que se abre)

```text
Photorealistic view from inside a modern airliner cabin looking straight at one oval window, the window centered in the frame and filling about one third of the image height, soft cream cabin wall panel around it, the window shade fully open, outside a sea of clouds at sunrise with warm golden light, shallow depth of field on the cabin wall, calm and elegant, no people, no text, no logos. 1536x1024.
```

---

## Vídeos opcionales (si tu ChatGPT incluye Sora u otra herramienta de imagen a vídeo)

Sirven para la **secuencia ligada al scroll** (lo que hace Polestar con 425 fotogramas). Sin ellos se usa el barrido de luz sobre C1.

### V1 · `coche-giro.mp4` (a partir de C1)

```text
Start from the attached image exactly as it is. The camera slowly orbits 90 degrees around the car from the front three-quarter view to the exact side profile, at the same height and distance, constant speed, the car completely still, the same studio light and the same flat chroma green background. No other movement, no text. 5 seconds, 16:9, no music.
```

### V2 · `avion-ladeo.mp4` (a partir de A2)

```text
Start from the attached image exactly as it is. The airliner gently banks a few degrees to the left and continues forward above the clouds, the camera follows smoothly at the same distance, the clouds drift slowly below, warm sunrise light. No text. 5 seconds, 16:9, no music.
```

---

## Web 3 · Basalto (estudio de arquitectura)

**Biblia visual:**

- **Fotografía de arquitectura:** objetivo de 24 mm con las verticales rectas (descentrable).
- **Luz y materiales:** luz de tarde suave y materiales naturales (hormigón, madera, piedra, vidrio).
- **Composición:** cielo limpio y ninguna persona o solo muy pequeñas.

### E1 · `edificio-torre.png` (ANCLA, imprescindible)

```text
Photorealistic architectural photograph of a contemporary residential tower with deep horizontal board-formed concrete balconies and planted terraces, about 20 floors, shot from street level at a slight diagonal, 24mm tilt-shift lens with perfectly straight verticals, soft late afternoon light from the left, clean pale sky, the tower in the RIGHT half of the frame, no people, no text, no signage, no logos. 1536x1024.
```

### E2 · `edificio-maqueta-torre.png` (imprescindible, con «editar imagen» sobre E1)

```text
Edit this exact image: turn the building into a white architectural scale model made of matte cardboard and foam, with the SAME shape, SAME camera angle and SAME framing, standing on a plain light grey table in front of a plain light grey studio background, soft diffuse light from the left. No text, no logos.
```

### E3–E5 · proyectos (imprescindibles, con el mismo estilo que E1)

- `edificio-museo.png`:

```text
Photorealistic architectural photograph of a low contemporary museum of board-formed concrete with a long dramatic cantilever over a still reflecting pool, 24mm with straight verticals, soft late afternoon light from the left, clean pale sky, no people, no text, no signage. 1536x1024.
```

- `edificio-casa-acantilado.png`:

```text
Photorealistic architectural photograph of a house of dark stone and glass cantilevered over a sea cliff at dusk, warm interior light, calm sea, 24mm with straight verticals, no people, no text. 1536x1024.
```

- `edificio-oficinas-madera.png`:

```text
Photorealistic architectural photograph of a mass-timber office building with exposed wooden structure behind large glass facades, soft late afternoon light from the left, 24mm with straight verticals, no people, no text, no signage. 1536x1024.
```

### E6 · `estudio-interior.png` (imprescindible)

```text
Photorealistic interior of an architecture studio: a long oak table with white architectural models, drawings and material samples, soft daylight from a large skylight, calm and minimal, no people, no text, no logos. 1536x1024.
```

---

## Qué se hace después (Claude Code)

1. **Inspección** (AIIMG-001):
   - tamaño y márgenes;
   - que no haya texto ni marcas;
   - dirección de la luz igual en cada web;
   - fondo croma liso y recorte sin halo con `scripts/preparar-recursos.mjs`.
2. **Registro** del origen en `RECURSOS.md` de cada web (generadas por el dueño con ChatGPT).
3. **Construcción** de las transiciones y de la web, en el orden de la propuesta, y validación.
