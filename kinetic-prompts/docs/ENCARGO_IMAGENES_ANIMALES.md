# Encargo de imágenes: fondo de foto con animales

Imágenes generadas con IA por el dueño (ChatGPT) para una pieza nueva del apartado Fondos: **una foto a sangre detrás del contenido, con un velo que asegura que el texto se lee**. Pedido del dueño (2026-12-01): «otro de animales con imágenes de IA, ya sea leopardos, águilas, a tu gusto». Basado en AIIMG-001 (contrato y biblia visual, inspección) y ASSET-001 (origen y licencia).

Es un **fondo**, no una foto de producto. El animal va a un lado y el resto de la imagen queda tranquilo y algo más oscuro, porque ahí irá el titular de la web.

## Biblia visual (igual en todas las imágenes)

| Aspecto        | Valor                                                                                                                 |
| -------------- | --------------------------------------------------------------------------------------------------------------------- |
| Estilo         | Fotografía de naturaleza fotorrealista, editorial, sobria; nada de ilustración ni aspecto «render»                    |
| Formato        | **Horizontal 3:2, 1536 × 1024** (el mayor apaisado de ChatGPT)                                                        |
| Encuadre       | El animal en el **tercio derecho**, mirando hacia la izquierda (hacia donde irá el texto). Nada cortado de forma rara |
| Zona del texto | Los **dos tercios de la izquierda**, tranquilos: fondo desenfocado, sin detalles fuertes ni zonas muy claras          |
| Cámara         | Teleobjetivo (unos 400 mm), a la altura del animal, poca profundidad de campo                                         |
| Luz            | Natural y suave; la dirección y el tono indicados en cada imagen                                                      |
| Prohibido      | Texto, logotipos, marcas de agua, marcos, personas, otros animales, collares o elementos humanos                      |

## Imágenes

### 1. Leopardo (imprescindible) → `leopardo.png`

Un leopardo tumbado en una rama gruesa de acacia, al atardecer, tonos cálidos.

```text
Photorealistic wildlife photograph of a leopard resting on a thick acacia tree branch at golden hour, the leopard placed in the RIGHT third of the frame and looking toward the left, telephoto 400mm lens at eye level, shallow depth of field, the left two thirds of the image are a calm, softly blurred warm savanna background slightly darker than the leopard, natural warm light from the right, rich but natural colors, editorial nature photography, no text, no logos, no watermark, no frame, no people, landscape 3:2, 1536x1024
```

### 2. Águila (imprescindible) → `aguila.png`

Un águila real posada en una roca, con montañas en bruma al amanecer, tonos fríos.

```text
Photorealistic wildlife photograph of a golden eagle perched on a rocky outcrop at dawn, the eagle placed in the RIGHT third of the frame and looking toward the left, telephoto 400mm lens at eye level, shallow depth of field, the left two thirds of the image are a calm misty mountain range softly blurred in cool blue-grey tones, slightly darker than the eagle, soft natural light from the right, editorial nature photography, no text, no logos, no watermark, no frame, no people, landscape 3:2, 1536x1024
```

### 3. Búho nival (opcional) → `buho.png`

Para tener un tercer tono (claro y nevado). Si sale, sirve también para probar el velo con un fondo claro.

```text
Photorealistic wildlife photograph of a snowy owl perched on a snow-covered fence post in soft overcast winter light, the owl placed in the RIGHT third of the frame and looking toward the left, telephoto 400mm lens at eye level, shallow depth of field, the left two thirds of the image are a calm, softly blurred snowy field and pale grey sky, editorial nature photography, no text, no logos, no watermark, no frame, no people, landscape 3:2, 1536x1024
```

## Entrega

- Adjunta las imágenes en este chat o súbelas a la carpeta `kinetic-prompts-imagenes` de tu Google Drive.
- Si una sale con el animal en el centro o a la izquierda, pídele a ChatGPT que lo repita «con el animal en el tercio derecho, mirando a la izquierda».
- Indica con qué herramienta las has generado, para el registro de origen y licencia (ASSET-001).

## Qué se hace después (Claude Code)

1. **Inspección** (AIIMG-001): tamaño, que no haya texto ni marcas, el animal en el tercio derecho y la zona del texto tranquila.
2. **Exportación** en WebP de menos de 300 KB por imagen, con su origen anotado en `preview/recursos/RECURSOS.md`.
3. **La pieza** «Foto de fondo con velo» (Fondos, sin movimiento):
   - Opciones: elegir el animal, color del velo, intensidad y dirección del velo, y encuadre en móvil.
   - El contraste del titular se mide sobre la foto con el velo puesto, en el peor punto (TEST-003).
4. **Validación** con el validador y revisión de las capturas a 390 y 1440 px.
