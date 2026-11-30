# Validación de Entrada suave del titular (text-soft-rise)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset, transform |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color del titular» | ✓ | color = "#00ff00" |
| kp:params cambia «Fondo de la muestra» | ✓ | background = "#00ff00" |
| kp:params cambia «Titular» | ✓ | name = "Lo esencial, en una frase. prueba" |
| kp:params cambia «Duración de entrada» | ✓ | duration = 1.4 |
| kp:params cambia «Altura del ascenso» | ✓ | distance = 56 |
| El titular asciende como un bloque completo | ✓ | {"y":5.91645,"opacity":0.753481,"children":0} |
| Capa: el texto literal es seguro y queda visible al acabar | ✓ | {"text":"<b>Tu titular</b>","hasMarkup":false,"opacity":1,"container":"rgba(0, 0, 0, 0)","minimumWordOpacity":1} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 4.23 s |
| Vídeo WebM < 600 KB | ✓ | 64 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 72 KB |
| Póster WebP < 80 KB | ✓ | 18 KB |

Pesos: loop.webm 64 KB · loop.mp4 72 KB · poster.webp 18 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
