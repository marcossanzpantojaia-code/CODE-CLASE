# Validación de Cuadrícula de papel (background-paper-grid)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset, transform |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color del papel» | ✓ | base = "#00ff00" |
| kp:params cambia «Tinta de la cuadrícula» | ✓ | color = "#00ff00" |
| kp:params cambia «Tamaño de celda» | ✓ | cell = 76 |
| kp:params cambia «Duración del ciclo» | ✓ | duration = 18 |
| La luz crece sin cambiar el tamaño de la trama | ✓ | {"scale":1.15,"opacity":0.85,"cell":"42px 42px, 42px 42px"} |
| El inicio y el final del ciclo tienen la misma transformación y opacidad | ✓ | {"a":{"scale":1,"x":0,"opacity":0.45},"b":{"scale":1,"x":0,"opacity":0.45}} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 6.03 s |
| Vídeo WebM < 600 KB | ✓ | 114 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 230 KB |
| Póster WebP < 80 KB | ✓ | 22 KB |

Pesos: loop.webm 114 KB · loop.mp4 230 KB · poster.webp 22 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
