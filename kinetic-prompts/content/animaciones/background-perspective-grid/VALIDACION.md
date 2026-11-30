# Validación de Horizonte infinito (background-perspective-grid)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color de fondo» | ✓ | base = "#00ff00" |
| kp:params cambia «Color de la rejilla» | ✓ | color = "#00ff00" |
| kp:params cambia «Luz del horizonte» | ✓ | glow = "#00ff00" |
| kp:params cambia «Duración del ciclo» | ✓ | duration = 20 |
| kp:params cambia «Tamaño de las celdas» | ✓ | cell = 96 |
| kp:params cambia «Inclinación del plano» | ✓ | tilt = 75 |
| Una cuarta parte del ciclo desplaza la malla un cuarto de celda | ✓ | {"y":16,"tile":"64px 64px, 64px 64px"} |
| La perspectiva es real y las capas desplazadas no usan filtros | ✓ | {"perspective":"700px","matrix":"matrix3d(1, 0, 0, 0, 0, 0.438371, 0.898794, 0, 0, -0.898794, 0.438371, 0, 0, 0, 0, 1)","filter":"none"} |
| La malla sobredimensionada cubre su plano en ambos anchos | ✓ | [{"viewport":390,"document":390,"width":1310,"parent":819,"height":2026,"parentHeight":1266},{"viewport":1280,"document":1280,"width":4301,"parent":2688,"height":2026,"parentHeight":1266}] |
| Con movimiento reducido no existe un reloj en marcha | ✓ | {"animations":0,"y":0} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 5.00 s |
| Vídeo WebM < 600 KB | ✓ | 118 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 124 KB |
| Póster WebP < 80 KB | ✓ | 28 KB |

Pesos: loop.webm 118 KB · loop.mp4 124 KB · poster.webp 28 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
