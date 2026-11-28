# CONSULTA_BIBLIOTECA — Logotipo que se abre (`hero-logo-mask`)

## 1. Encargo

- Descripción breve: primera pieza del apartado Heros, de nivel intermedio. La portada empieza con la foto vista a través de un logotipo gigante; al bajar, el logotipo se encoge hasta su tamaño y aparece el titular.
- Perfil (A/B) y motivo: cinematográfico, pero sobrio en la ejecución. Sirve para lanzamientos, marcas con un logotipo con forma y portadas de campaña.
- Versión de la biblioteca: 0.32.0 + fichas añadidas desde Kinetic Prompts.
- Stack y versiones: SVG y JavaScript sin dependencias. Comprobado en Chromium (Playwright 1.63.0).

## 2. Necesidades → fichas

| Necesidad | Ficha (ID) | Ruta | Estado de la ficha | Versiones ficha vs proyecto |
|---|---|---|---|---|
| Revelado con máscara de logotipo | MASK-001 | knowledge/transitions/MASK-001-revelado-mascara-logo.md | INVESTIGADO | GSAP 3.13 en la fuente; aquí, JS nativo |
| Movimiento ligado al scroll y criterios WCAG | A11Y-002 | knowledge/accessibility/A11Y-002-wcag-movimiento-y-contenido-animado.md | INVESTIGADO | WCAG 2.2 |
| Movimiento reducido | A11Y-001 | knowledge/accessibility/A11Y-001-reduced-motion.md | INVESTIGADO | — |

## 3. Aplicación

| Ficha | Decisión tomada | Archivo:línea | ¿Copia código de la fuente? (licencia) | Adaptación propia (sí/no) |
|---|---|---|---|---|
| MASK-001 §4–5 | Mismo resultado (la foto se ve a través de un logotipo enorme que se encoge con el scroll, y la foto se aleja) | preview/index.html | No (el repositorio de la fuente no tiene licencia) | — |
| MASK-001 §11 | En vez de animar `mask-size` (repinta la máscara en cada fotograma), el logotipo es un agujero en una capa de color y se escala esa capa con `transform` alrededor de un punto de dentro del logotipo | preview/index.html (`#capa`, `measure`) | No | Sí |
| MASK-001 §8 | Escala inicial 40 (en la fuente, `3500%` de `mask-size`) e interpolación exponencial | preview/index.html (`aplica`) | No | Sí |
| MASK-001 §10 | Logotipo como trazados SVG propios (un grano de café con su surco), no texto, para conocer su interior; la foto con nombre accesible | preview/index.html | No | Sí |
| Hallazgo propio | Sin `will-change` en la capa escalada: con él, Chrome la rasteriza una vez a escala 40 y al encogerla salían restos | preview/index.html | No | Sí |
| A11Y-001 y MASK-001 §11 | Con movimiento reducido, estado final quieto; «Reproducir» alterna con la foto entera mediante un fundido | preview/index.html | No | — |

## 4. Fichas consultadas y descartadas

| Ficha | Motivo |
|---|---|
| Revelado final del mensaje con `radial-gradient` animado (MASK-001 §5) | También repinta en cada fotograma: el titular entra con máscaras de línea y `transform` |
| CLIP-001 (no leída) | Revelados con `clip-path`; queda para otra pieza |

## 5. Verificaciones en documentación oficial

| Afirmación | Fuente consultada | Resultado |
|---|---|---|
| Animar `mask-size` repinta en cada fotograma | MASK-001 §11 (análisis de la biblioteca) | Citado de la ficha; aquí se evita |
| Soporte de `mask-image` sin prefijo | MASK-001 §10 (pendiente en la ficha) | No hace falta: la máscara es un `<mask>` de SVG, con soporte amplio |

## 6. Pruebas

| Prueba | Herramienta | Resultado | Artefacto |
|---|---|---|---|
| Reversible en p = 0,3, 0,55 y 0,8 | validar.mjs | 0,000 % | VALIDACION.md |
| Al principio, la foto llena la pantalla (0,20 % de píxeles del color de la capa, de zonas oscuras de la foto); al final, color fuera y foto dentro | validar.mjs | ✓ | VALIDACION.md |
| Solo cambia la escala de la capa; la máscara no se toca | validar.mjs | ✓ | VALIDACION.md |
| Scroll real | validar.mjs | ✓ | VALIDACION.md |
| Consola, anchos, cuatro parámetros, repetición, movimiento reducido, vídeo y póster | scripts/validar-animacion.mjs | 23/23 | VALIDACION.md |
| Rendimiento en un móvil real (el SVG se rasteriza a cada escala) | — | No medido | Pendiente |
| Safari y Firefox | — | No probado | Pendiente |

## 7. Propuestas para la biblioteca

- MASK-001 podría recoger la variante con `transform`: el logotipo como agujero en una capa de color, escalada alrededor de un punto interior, y la advertencia de no usar `will-change` en una capa que se escala tanto.
