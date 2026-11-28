# CONSULTA_BIBLIOTECA — Tarjetas que se apilan (`scroll-stacking-cards`)

## 1. Encargo

- Descripción breve: primer efecto del apartado Scroll, de nivel básico. Cada tarjeta se queda pegada arriba con `sticky`, la siguiente llega por encima y las de detrás encogen y forman una pila.
- Perfil (A/B) y motivo: ambos. Sirve para servicios, cartas, casos o planes.
- Versión de la biblioteca: 0.32.0 + fichas añadidas desde Kinetic Prompts.
- Stack y versiones: CSS `position: sticky` y JavaScript sin dependencias. Comprobado en Chromium (Playwright 1.63.0).

## 2. Necesidades → fichas

| Necesidad | Ficha (ID) | Ruta | Estado de la ficha | Versiones ficha vs proyecto |
|---|---|---|---|---|
| Pila de tarjetas al hacer scroll | CARD-001 | knowledge/scrolltrigger/CARD-001-pila-tarjetas-sticky.md | INVESTIGADO | Fuente framer-motion 10; propuesta GSAP 3.15; aquí, JS nativo |
| Movimiento ligado al scroll y criterios WCAG | A11Y-002 | knowledge/accessibility/A11Y-002-wcag-movimiento-y-contenido-animado.md | INVESTIGADO | WCAG 2.2 |
| Movimiento reducido | A11Y-001 | knowledge/accessibility/A11Y-001-reduced-motion.md | INVESTIGADO | — |

## 3. Aplicación

| Ficha | Decisión tomada | Archivo:línea | ¿Copia código de la fuente? (licencia) | Adaptación propia (sí/no) |
|---|---|---|---|---|
| CARD-001 §5 | Fijado con `position: sticky; top: 0` en contenedores de una pantalla, sin pin de JavaScript; desfase con `top: calc(i · desfase)` | preview/index.html (CSS `.tarjeta`, `.carta`) | No (el repositorio de la fuente no se copia) | — |
| CARD-001 §5 y corrección v0.4.0 | Progreso único repartido: la tarjeta i encoge desde i/(N−1) hasta 1 − (N−i)·reducción; la última no encoge | preview/index.html (`aplica`) | No | — |
| CARD-001 §4 | La foto entra ampliada y se ajusta (1,35 → 1; la fuente usa 2 → 1, demasiado para fotos de producto) | preview/index.html | No | Sí |
| CARD-001 §10 | Sin `overflow: hidden` por encima de la pila (anularía el sticky) | preview/index.html | No | — |
| CARD-001 §11 y A11Y-001 | Con movimiento reducido no hay escalas ni zoom; las tarjetas siguen pegándose con el sticky | preview/index.html | No | — |
| A11Y-002 (2.3.3) | La escala ligada al scroll es decorativa: se apaga con movimiento reducido | preview/index.html | No | — |

## 4. Fichas consultadas y descartadas

| Ficha | Motivo |
|---|---|
| ZOOM-001 y GS-005 | Otros efectos de scroll; quedan para las siguientes piezas del apartado |

## 5. Verificaciones en documentación oficial

| Afirmación | Fuente consultada | Resultado |
|---|---|---|
| `position: sticky` funciona en los navegadores actuales y lo anula un ancestro con `overflow` | CARD-001 §10 y §12 | Citado de la ficha; comprobado en Chromium (el validador mide `position: sticky`) |

## 6. Pruebas

| Prueba | Herramienta | Resultado | Artefacto |
|---|---|---|---|
| Reversible en p = 0,3, 0,6 y 0,9 | validar.mjs | 0,000 % | VALIDACION.md |
| Escalas finales 0,80 / 0,85 / 0,90 / 1 y desfase de 24 px | validar.mjs | ✓ | VALIDACION.md |
| El fijado es sticky de CSS | validar.mjs | ✓ | VALIDACION.md |
| Scroll real | validar.mjs | ✓ | VALIDACION.md |
| Consola, anchos, cinco parámetros, repetición, movimiento reducido, vídeo y póster | scripts/validar-animacion.mjs | 24/24 | VALIDACION.md |
| Safari, Firefox y móvil real | — | No probado | Pendiente |

## 7. Propuestas para la biblioteca

- CARD-001 queda probada sin dependencias en una demo validada (antes, solo código de la fuente leído). No se ha tocado la ficha.
