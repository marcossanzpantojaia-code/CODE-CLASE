# Validación de Revelado editorial (hero-editorial-reveal)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset, transform |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color del fondo» | ✓ | base = "#00ff00" |
| kp:params cambia «Color del borde» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración del revelado» | ✓ | duration = 2.3 |
| kp:params cambia «Escala inicial de la imagen» | ✓ | zoom = 1.24 |
| kp:params cambia «Punto de interés horizontal» | ✓ | focusX = 100 |
| kp:params cambia «Dirección del revelado» | ✓ | direction = "Horizontal" |
| kp:params cambia «Titular de portada» | ✓ | name = "Materia y luz. prueba" |
| La primera lámina lleva ventaja y la imagen aún está acercada | ✓ | {"matte":-444.655,"edge":-383.111,"scale":1.03891} |
| El modo horizontal desplaza el velo en X y no en Y | ✓ | {"x":-937.974,"y":0} |
| Después de la reproducción única queda la foto nítida y el titular visible | ✓ | {"heading":"1","zoom":"none","open":true} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 4.40 s |
| Vídeo WebM < 600 KB | ✓ | 206 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 244 KB |
| Póster WebP < 80 KB | ✓ | 57 KB |

Pesos: loop.webm 206 KB · loop.mp4 244 KB · poster.webp 57 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
