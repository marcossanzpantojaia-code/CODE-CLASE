# Encargo de imágenes con IA · la app

**Para qué:**
- las portadas de los tres caminos (Biblioteca, Crear web y Premium);
- las bandas de los apartados de la biblioteca.

**Cómo generarlas:**
1. Genera primero **APP-1** y pide las demás **en la misma conversación**, adjuntándola. Escribe: «misma luz, mismo fondo, misma cámara».
2. Formato 1536×1024, sin texto, letras ni logotipos.

**Biblia visual:**
- **Objeto:** uno solo, escultórico, sobre un fondo de estudio continuo blanco roto cálido (`#F1EEE8`).
- **Luz:** suave de ventana desde la izquierda y una sombra de contacto muy leve.
- **Cámara:** objetivo de 85 mm, a la altura del objeto.
- **Composición:** el objeto en el tercio derecho, con aire a la izquierda para el texto.
- **Materiales:** nobles (vidrio esmerilado, papel, latón, travertino, cerámica). En cada imagen hay un detalle en bronce cálido que recuerda al acento de la app (`#87653E`).

## Imprescindibles (los tres caminos)

### APP-1 · `camino-biblioteca` (ancla)

```text
Photorealistic studio still life: a tall neat stack of translucent frosted-glass and paper sheets, each sheet slightly offset so the stack fans out like frames of an animation, one thin brass sheet in the middle catching the light, on a seamless warm off-white studio backdrop (#F1EEE8), soft window light from the left, gentle contact shadow, 85mm lens at object height, object in the right third with empty space on the left, minimal and calm, no text, no letters, no logos. 1536x1024.
```

### APP-2 · `camino-crear`

```text
Same studio, same light, same backdrop and camera as the attached image: a few sculptural building blocks of travertine, frosted glass and brass being assembled into a small abstract layout, one block floating a few centimetres above its place as if about to click in, object in the right third, empty space on the left, no text, no letters, no logos. 1536x1024.
```

### APP-3 · `camino-premium`

```text
Same studio, same light, same backdrop and camera as the attached image: a black lacquered box with its lid slightly open, warm golden light spilling out from inside onto the off-white floor, a thin brass edge on the lid, object in the right third, empty space on the left, elegant and minimal, no text, no letters, no logos. 1536x1024.
```

## Deseables (bandas de la biblioteca)

Mismo estudio, luz, fondo y cámara (adjunta APP-1). Escribe solo esta frase, cambiando el objeto: «Same studio, same light, same backdrop and camera as the attached image: [OBJETO], object in the right third, empty space on the left, no text, no letters, no logos. 1536x1024.»

| Código | Apartado | Objeto (en inglés, para el prompt) |
| --- | --- | --- |
| APP-4 | Fondos | `three large translucent sheets of tinted frosted glass standing in a row, light passing through them and casting soft coloured shadows` |
| APP-5 | Transiciones de página | `a sheet of thick paper caught mid-turn over another sheet, its edge curved like a page being flipped, slight motion blur on the moving edge` |
| APP-6 | Transiciones de objetos | `a polished brass sphere frozen halfway through melting into a cube, liquid metal surface` |
| APP-7 | Tipografía | `a large sculptural ampersand glyph carved from travertine, standing upright` |
| APP-8 | Letras | `scattered antique metal movable-type blocks seen from above at an angle, a few brass ones among steel ones, no readable letters` |
| APP-9 | Heros | `a monumental arched doorway of white plaster with warm light pouring through the opening` |
| APP-10 | Scroll | `a long ribbon of paper unrolling in a gentle spiral across the floor` |
| APP-11 | Microinteracciones | `a single glossy ceramic button-shaped pebble pressed slightly into a soft surface, with a small ripple around it` |
| APP-12 | 3D / WebGL | `a faceted low-poly crystal with thin brass wire along its edges, glowing faintly` |
| APP-13 | Pizarra | `a linen-covered board with a few blank paper cards and swatches pinned with brass pins, connected by a thin thread` |
| APP-14 | Arquitecto final | `white architectural model blocks arranged as a website wireframe layout on a table, one block in brass` |
| APP-15 | Premium (banda) | `the same black lacquered box closed, a single brass line around it, a soft glow at its base` |

## Qué se hace después (Claude Code)

1. **Inspección (AIIMG-001):** que no haya texto ni marcas, y que la luz y el fondo sean iguales en toda la serie.
2. **Versiones:** WebP de 1536 y 900 px y póster de 480 px.
3. **Registro de origen:** en `public/` con su `RECURSOS.md`.
