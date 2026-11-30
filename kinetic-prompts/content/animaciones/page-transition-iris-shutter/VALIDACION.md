# Validación de Obturador de diafragma (page-transition-iris-shutter)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color de las hojas» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración de la transición» | ✓ | duration = 2.2 |
| kp:params cambia «Número de hojas» | ✓ | blades = "8 hojas" |
| kp:params cambia «Sentido del giro» | ✓ | direction = "Antihorario" |
| La meseta del obturador cubre el rectángulo completo a 390 y 1440 px | ✓ | [{"opaque":true,"covers":true,"blades":6},{"opaque":true,"covers":true,"blades":6}] |
| El aviso se envía una sola vez por recorrido y se puede repetir | ✓ | [1,1] |
| Las ocho hojas invierten el signo de la rotación | ✓ | {"a":{"angle":0.31415912123577094,"leaves":8},"b":{"angle":-0.31415912123577094,"leaves":8}} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 5.40 s |
| Vídeo WebM < 600 KB | ✓ | 105 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 116 KB |
| Póster WebP < 80 KB | ✓ | 16 KB |

Pesos: loop.webm 105 KB · loop.mp4 116 KB · poster.webp 16 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
