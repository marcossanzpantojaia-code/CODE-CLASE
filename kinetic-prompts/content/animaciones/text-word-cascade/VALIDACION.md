# Validación de Cascada de palabras (text-word-cascade)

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
| kp:params cambia «Titular» | ✓ | name = "Cada palabra tiene peso. prueba" |
| kp:params cambia «Duración por palabra» | ✓ | duration = 1 |
| kp:params cambia «Desfase entre palabras» | ✓ | stagger = 0.22 |
| Las palabras presentan un desfase y conservan la lectura | ✓ | {"words":[0.823781,0.509658,0,0],"label":"Cada palabra tiene peso.","hidden":true} |
| Capa: el texto literal es seguro y queda visible al acabar | ✓ | {"text":"<b>Tu titular</b>","hasMarkup":false,"opacity":1,"container":"rgba(0, 0, 0, 0)","minimumWordOpacity":1} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 4.23 s |
| Vídeo WebM < 600 KB | ✓ | 67 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 73 KB |
| Póster WebP < 80 KB | ✓ | 17 KB |

Pesos: loop.webm 67 KB · loop.mp4 73 KB · poster.webp 17 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
