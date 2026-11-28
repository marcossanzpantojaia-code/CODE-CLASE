# Recursos de «Producto fijo, entorno que cambia»

| Archivo | Origen | Licencia | Preparación |
|---|---|---|---|
| `taza.webp` (900 × 744) | La taza de «Objeto que une dos secciones»: imagen generada con IA por el usuario (2026-11-28) con ChatGPT (OpenAI), sobre fondo verde croma | Del usuario, que la cede al proyecto (revisar los términos de uso de OpenAI antes de un uso comercial) | Copia sin cambios (recorte, descontaminación del borde y sombra de contacto horneada, hechos para aquella pieza) |
| `granos.webp` (1600 × 1001) | La foto de granos del usuario, generada con ChatGPT (OpenAI) | Igual que la taza | Copia sin cambios. Es el fondo del acto 2 |
| `grano-cerca-1…3.webp` (360 px de ancho) | Tres granos de `granos.webp` | Igual que la taza | Recorte con una elipse girada y suavizada, desenfoque gaussiano horneado (σ 9) y WebP con alfa. El desenfoque disimula el borde del recorte: son objetos de primer plano fuera de foco |
| Máscara de la taza (en `index.html`) | El alfa de `taza.webp` | Igual que la taza | PNG blanco con ese alfa, a 360 px, como `data:` URI. Una máscara CSS se pide con CORS y en el iframe con `sandbox` un archivo suelto no cargaría |

Script: `../preparar-recursos.mjs` (en la carpeta de la pieza, fuera de `preview/`). Rehace los recursos desde los originales y vuelve a escribir la máscara en `index.html`.

## Inspección

- **Boca de la taza** (para la capa delantera): elipse de la superficie del café, con centro (355, 134) y radios 312 × 74 px en la imagen de 900 × 744. Se ajustó superponiendo la elipse a la foto ampliada.
- **Granos nítidos descartados:** probados con un desenfoque mínimo, se notaban recortados con una elipse, con textura del grano vecino en el borde. REC-003 §5 pide no fingir los ingredientes con formas. Solo se usan desenfocados.
- **Luz:** la taza tiene la luz principal a la izquierda y los granos desde arriba a la izquierda. La diferencia no se nota con el velo y el desenfoque.
