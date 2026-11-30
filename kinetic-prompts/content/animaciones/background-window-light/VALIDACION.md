# Validación de Luz de ventana (background-window-light)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset, transform |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color de la superficie» | ✓ | base = "#00ff00" |
| kp:params cambia «Color de la luz» | ✓ | color = "#00ff00" |
| kp:params cambia «Recorrido de la luz» | ✓ | distance = 160 |
| kp:params cambia «Duración del ciclo» | ✓ | duration = 18 |
| Las tres luces se desplazan juntas y el plano sigue cubriendo la vista | ✓ | {"x":64,"left":-112,"right":1520,"width":1280} |
| El inicio y el final del ciclo tienen la misma transformación y opacidad | ✓ | {"a":{"scale":1,"x":0,"opacity":1},"b":{"scale":1,"x":0.0000134395,"opacity":1}} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 6.00 s |
| Vídeo WebM < 600 KB | ✓ | 79 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 141 KB |
| Póster WebP < 80 KB | ✓ | 21 KB |

Pesos: loop.webm 79 KB · loop.mp4 141 KB · poster.webp 21 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
