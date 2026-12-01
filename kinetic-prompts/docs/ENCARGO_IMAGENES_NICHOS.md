# Encargo de imágenes: fondos de foto por nichos

Imágenes generadas con IA por el dueño (ChatGPT) para la pieza **«Foto con velo»** (Fondos, sin movimiento). Pedido del dueño (2026-12-01): «añade fondos de otros nichos… muebles, fondos de montaña, playa, etc.». Cada imagen pasa a ser una opción de «Foto de ejemplo», con su nicho en el rótulo. Basado en AIIMG-001 (biblia visual e inspección) y ASSET-001 (origen y licencia). Sigue el encargo de animales (`docs/ENCARGO_IMAGENES_ANIMALES.md`): el leopardo y el águila ya están.

## Biblia visual (igual en todas)

| Aspecto        | Valor                                                                                                                       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Estilo         | Fotografía fotorrealista, editorial, sobria; nada de ilustración ni aspecto «render»                                        |
| Formato        | **Horizontal 3:2, 1536 × 1024**                                                                                             |
| Encuadre       | Lo importante en el **tercio derecho**. Nada cortado de forma rara                                                          |
| Zona del texto | Los **dos tercios de la izquierda**, tranquilos y algo más oscuros o en sombra suave: sin detalles fuertes ni zonas blancas |
| Luz            | Natural y suave, la de cada imagen                                                                                          |
| Prohibido      | Texto, logotipos, marcas, marcas de agua, marcos y personas                                                                 |

## Imágenes

### 1. Muebles · Salón → `salon.png`

```text
Photorealistic interior design photograph of a modern living room with a designer sofa in warm boucle fabric and a wooden side table placed in the RIGHT third of the frame, soft late-afternoon window light from the right, the left two thirds are a calm plaster wall in soft shadow with a few blurred decor elements, warm neutral palette, shallow depth of field, editorial interior photography, no text, no logos, no brand names, no watermark, no frame, no people, landscape 3:2, 1536x1024
```

### 2. Montaña → `montana.png`

```text
Photorealistic landscape photograph of a dramatic snow-capped mountain peak at sunrise with a calm alpine lake, the peak placed in the RIGHT third of the frame, the left two thirds are a calm, slightly darker sky and soft mountain ridges in shadow, cool blue tones with warm first light on the summit, editorial travel photography, no text, no logos, no watermark, no frame, no people, landscape 3:2, 1536x1024
```

### 3. Playa → `playa.png`

```text
Photorealistic travel photograph of a quiet Mediterranean cove with turquoise water and a sculpted limestone rock formation in the RIGHT third of the frame, late afternoon soft light, the left two thirds are calm open sea and sky, slightly darker toward the left edge, no bright white areas, editorial travel photography, no text, no logos, no watermark, no frame, no people, no boats, landscape 3:2, 1536x1024
```

### 4. Ciudad · Arquitectura → `ciudad.png`

```text
Photorealistic architecture photograph of a modern building facade with clean lines and warm lit windows at blue hour, the building placed in the RIGHT third of the frame, the left two thirds are a calm deep blue evening sky with soft gradients, editorial architecture photography, no text, no signs, no logos, no watermark, no frame, no people, landscape 3:2, 1536x1024
```

### 5. Gastronomía · Restaurante → `restaurante.png`

```text
Photorealistic food photograph of an elegant plated dish on a dark stone table in a restaurant, the plate placed in the RIGHT third of the frame, warm low candlelight from the right, the left two thirds are a calm, dark, softly blurred restaurant interior with warm bokeh, moody editorial food photography, no text, no logos, no menu, no watermark, no frame, no people, landscape 3:2, 1536x1024
```

### 6. Bienestar · Spa → `spa.png`

```text
Photorealistic wellness photograph of a spa corner with smooth stacked stones, a folded linen towel and a small green plant placed in the RIGHT third of the frame, soft diffused daylight from the right, the left two thirds are a calm, slightly shaded natural stone wall, warm neutral palette, shallow depth of field, editorial wellness photography, no text, no logos, no watermark, no frame, no people, landscape 3:2, 1536x1024
```

## Entrega

- **Envía cada imagen como mensaje normal en el chat**, no mientras Claude está trabajando: así llega como archivo.
- Si alguna sale con lo importante en el centro o a la izquierda, pide a ChatGPT que la repita «con el sujeto en el tercio derecho y la izquierda tranquila».

## Qué se hace después (Claude Code)

1. **Inspección** (AIIMG-001): tamaño, que no haya texto, marcas ni personas, y que el sujeto esté a la derecha.
2. **Exportación** a WebP de menos de 300 KB, con su origen en `preview/recursos/RECURSOS.md`.
3. **Cada foto, opción de «Foto de ejemplo»**, con su nicho en el rótulo y su encuadre propio en móvil.
   - Las fotos que no se ven se cargan cuando se eligen, para que la demo no pese más.
4. **El contraste se mide sobre cada foto con el velo** (TEST-003), en las tres direcciones y a 390 y 1440 px. Si una foto clara no llega a 4,5:1, se ajusta su velo antes de publicarla.
