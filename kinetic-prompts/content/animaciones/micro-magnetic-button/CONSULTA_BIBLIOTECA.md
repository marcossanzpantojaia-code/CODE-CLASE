# CONSULTA_BIBLIOTECA — Botón magnético (`micro-magnetic-button`)

## 1. Encargo

- Descripción breve: primera pieza del apartado Microinteracciones, de nivel básico. El botón principal se deja atraer por el ratón dentro de una zona, su texto se mueve un poco más (paralaje), se rellena de color al pasar por encima y vuelve con un rebote corto.
- Perfil (A/B) y motivo: ambos. Sirve para el CTA de cualquier web («Hablemos», «Pedir presupuesto»).
- Versión de la biblioteca: 0.32.0 + fichas añadidas desde Kinetic Prompts.
- Stack y versiones: JavaScript sin dependencias y CSS. Comprobado en Chromium (Playwright 1.63.0).

## 2. Necesidades → fichas

| Necesidad | Ficha (ID) | Ruta | Estado de la ficha | Versiones ficha vs proyecto |
|---|---|---|---|---|
| Botón magnético | HOV-001 | knowledge/interactions/HOV-001-boton-magnetico-quickto.md | INVESTIGADO (perfil GSAP oficial medido) | GSAP 3.15 en la ficha; aquí, JS nativo |
| Movimiento reducido | A11Y-001 | knowledge/accessibility/A11Y-001-reduced-motion.md | INVESTIGADO | — |
| Duraciones de interfaz | UX-001 | knowledge/ux/UX-001-duracion-y-easing.md | INVESTIGADO | — |

## 3. Aplicación

| Ficha | Decisión tomada | Archivo:línea | ¿Copia código de la fuente? (licencia) | Adaptación propia (sí/no) |
|---|---|---|---|---|
| HOV-001, lote 5 (perfil GSAP oficial medido) | Zona de 200 px alrededor del botón; botón 0,4 × distancia y texto 0,24 × (60 % del botón, por dentro) | preview/index.html | No (el CodePen de GreenSock no se copia) | — |
| HOV-001, lote 5 | Seguimiento equivalente a `power2.out` de 0,4 s con un suavizado exponencial de 0,1 s; vuelta elástica que sobrepasa ~22 % a ~90 ms (medido en la ficha: −5,1 de 22,2 px a ~85 ms; aquí, −5,4 px) | preview/index.html (`elastic`, `FOLLOW`) | No | Sí: fórmula cerrada en vez de `elastic.out` |
| HOV-001 §1 (variante Larose) | Relleno circular que sube al entrar y sale hacia arriba 0,3 s después de salir | preview/index.html (`fillAt`) | No | — |
| HOV-001 §7 y §11 | Solo con `(hover: hover) and (pointer: fine)` y sin movimiento reducido; `<button>` real con foco propio | preview/index.html | No | — |
| HOV-001 §10 | Listeners en la zona y un solo `requestAnimationFrame`; sin `setTimeout` que se quede colgado | preview/index.html | No | — |
| A11Y-001 | Con movimiento reducido no hay imán: el relleno aparece con un fundido | preview/index.html | No | — |

Para el vídeo de la galería y el validador, un cursor simulado recorre la zona. El botón se calcula en función del tiempo, sin estado, para que un mismo instante se vea siempre igual.

## 4. Fichas consultadas y descartadas

| Ficha | Motivo |
|---|---|
| HOV-005 (cursor pegajoso) y BTN-001 | Otras microinteracciones; quedan para las siguientes piezas del apartado |

## 5. Verificaciones en documentación oficial

| Afirmación | Fuente consultada | Resultado |
|---|---|---|
| Con un `gsap.to` por cada movimiento hace falta `overwrite`; `quickTo` reutiliza un tween | HOV-001 (demo oficial de GreenSock leída por la biblioteca) | Citado de la ficha |

## 6. Pruebas

| Prueba | Herramienta | Resultado | Artefacto |
|---|---|---|---|
| Ratón real a (+55, +54) px: botón 22,0 / 21,6 px y texto 13,2 / 13,0 px | validar.mjs | ✓ | VALIDACION.md |
| Rebote al salir (mínimo −5,4 px) y reposo en 0 | validar.mjs | ✓ | VALIDACION.md |
| Fuera de la zona, sin imán; en táctil, sin imán; foco visible con el teclado | validar.mjs | ✓ | VALIDACION.md |
| Consola, anchos, cinco parámetros, repetición, movimiento reducido, vídeo y póster | scripts/validar-animacion.mjs | 24/24 | VALIDACION.md |
| Safari, Firefox y trackpad real | — | No probado | Pendiente |

## 7. Propuestas para la biblioteca

- HOV-001 queda reproducida sin dependencias con el perfil oficial medido: el rebote de la demo (−5,4 px) cae a 0,3 px del medido en la ficha (−5,1 px).
