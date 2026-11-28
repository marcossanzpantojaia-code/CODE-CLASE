# CONSULTA_BIBLIOTECA — Producto fijo, entorno que cambia (`object-transition-fixed-product`)

## 1. Encargo

- Descripción breve: transición de objetos de nivel avanzado, por scroll. El producto (una taza fotografiada) queda quieto mientras el entorno cambia a su alrededor en tres actos. El primer titular pasa por dentro de la taza.
- Perfil (A/B) y motivo: cinematográfico. En una web comercial, solo en la portada o en la presentación de un producto.
- Versión de la biblioteca: 0.32.0 + fichas FONDO añadidas desde Kinetic Prompts.
- Stack y versiones: JavaScript sin dependencias, imágenes WebP con alfa. Comprobado en Chromium (Playwright 1.63.0).

## 2. Necesidades → fichas

| Necesidad | Ficha (ID) | Ruta | Estado de la ficha | Versiones ficha vs proyecto |
|---|---|---|---|---|
| Producto fijo con el entorno cambiando | REC-003 | knowledge/recetas/REC-003-producto-fijo-entorno-cambiante.md | IMPLEMENTADO | Microdemo nativa + GSAP 3.15 documentado; aquí, JS nativo |
| Titular entre capas del objeto, palabra fantasma y primer plano | DEPTH-001 | knowledge/animations/DEPTH-001-capas-sandwich-tipografia-objeto.md | INVESTIGADO | — |
| Imágenes generadas por IA en una escena 2,5D | AIIMG-001 | knowledge/frontend/AIIMG-001-integracion-de-imagenes-generadas-por-ia-en-escenas-2-5d.md | (ver ficha) | — |
| Movimiento reducido | A11Y-001 | knowledge/accessibility/A11Y-001-reduced-motion.md | INVESTIGADO | — |

## 3. Aplicación

| Ficha | Decisión tomada | Archivo:línea | ¿Copia código de la fuente? (licencia) | Adaptación propia (sí/no) |
|---|---|---|---|---|
| REC-003 §1 | Tabla de estados adaptada a tres actos: titular enhebrado; foto de ambiente con primer plano; color de marca. Dolly continuo de 1 a 1,06 | preview/index.html (`aplica`) | No | Sí: con una taza y sin plato |
| REC-003 §2 | Producto en dos capas de la misma imagen: trasera entera y delantera recortada con `clip-path` (todo lo que queda bajo el centro de la boca menos la mitad inferior de su elipse). El titular va entre las dos | preview/index.html (`measure`) | No | Sí: recorte por elipse medida en vez de `inset()` |
| REC-003 §2 (legibilidad) | Solape medido en tinta, no en área de la caja: 11,9 % en la línea enhebrada a 1280 px y 0 % en móvil (límite: 15 %) | validar.mjs | No | Sí: métrica por tinta |
| DEPTH-001 §5 | Sobre un producto oscuro, el titular oscuro no se leía: una copia clara del titular, enmascarada con la silueta de la taza y contraescalada con el dolly, coincide con él a 0,2 px | preview/index.html (`#sobre-taza`) | No | Sí |
| REC-003 §3 y DEPTH-001 §7 | Planos a velocidades distintas: la foto al 60 % y luego a la deriva, titulares a la par y granos del primer plano ×1,6 en arco | preview/index.html | No | — |
| REC-003 §5 y §7b | Granos reales recortados de la foto del usuario, solo desenfocados (los nítidos se notaban recortados). Desenfoque horneado, sin `filter` en vivo | preparar-recursos.mjs | No | Sí |
| REC-003 §7b | Contraluz cálido detrás del producto en el acto oscuro; el primer plano tapa como mucho un 2,7 % del producto (límite: 10 %) | preview/index.html, validar.mjs | No | — |
| REC-003 §11 (lote 27) | Sin `mix-blend-mode`: la sombra de contacto va horneada en la imagen de la taza | recursos (de la pieza de la jarra) | No | — |
| REC-003 §6 | En móvil, el producto al 80 % del ancho en la mitad inferior y el titular arriba sin enhebrar | preview/index.html | No | Sí: 80 % en vez de 96 % para que quepa el titular |
| AIIMG-001 | Imágenes decodificadas antes de arrancar (`img.decode()`) | preview/index.html | No | — |
| A11Y-001 | Con movimiento reducido no hay recorrido: el acto 1 quieto, y «Reproducir» pasa de acto con un fundido de 150 ms | preview/index.html | No | — |

## 4. Fichas consultadas y descartadas

| Ficha | Motivo |
|---|---|
| Órbitas de DEPTH-001 §9 | Los ingredientes que orbitan necesitan recortes nítidos y aquí solo los hay desenfocados: los granos entran en arco y flotan, sin órbita |
| Aterrizaje de REC-003 §12–13 | Es propio del plato de ROSSO; con una taza fija no hay aterrizaje |

## 5. Verificaciones en documentación oficial

| Afirmación | Fuente consultada | Resultado |
|---|---|---|
| `mask-image` se pide en modo CORS, así que en un iframe con `sandbox` (origen opaco) una máscara de archivo falla | Observado en Chromium: error de CORS en la consola con la máscara como archivo; resuelto con `data:` URI | Comprobado en la demo; especificación no consultada |
| `opacity < 1`, `transform`, `clip-path` o `mask` crean contextos de apilamiento | REC-003 §7 (MDN, leído por la biblioteca) | Citado de la ficha |

## 6. Pruebas

| Prueba | Herramienta | Resultado | Artefacto |
|---|---|---|---|
| Reversible en p = 0,27, 0,5 y 0,7 | validar.mjs | 0,000 % | VALIDACION.md |
| El centro del producto no se mueve | validar.mjs | 0,00 px | VALIDACION.md |
| Tinta tapada por línea (1280 y 390 px) | validar.mjs | 0 % y 11,9 %; 0 % y 0 % | VALIDACION.md |
| Copia clara alineada con el titular (dolly 6 y 12 %) | validar.mjs | 0,203 px | VALIDACION.md |
| Primer plano sobre el producto | validar.mjs | 2,7 % | VALIDACION.md |
| Scroll real | validar.mjs | ✓ | VALIDACION.md |
| Consola, anchos, parámetros, repetición, movimiento reducido, vídeo y póster | scripts/validar-animacion.mjs | 26/26 | VALIDACION.md |
| Revisión humana de la calidad visual (C3 de REC-003) | — | Pendiente | — |
| Safari, Firefox, GPU y móvil reales | — | No probado | Pendiente de prueba manual |

## 7. Propuestas para la biblioteca

- REC-003 podría añadir la variante del titular sobre un producto oscuro: copia clara enmascarada con la silueta del producto y contraescalada con el dolly.
- La métrica de legibilidad por tinta (píxeles de letra tapados entre todos los píxeles de letra de la línea) es más estricta que la de área de la caja.
- Aviso práctico: una máscara CSS de archivo no carga en un iframe con `sandbox` sin `allow-same-origin`. Hay que meterla en una `data:` URI o servirla con `Access-Control-Allow-Origin`.
