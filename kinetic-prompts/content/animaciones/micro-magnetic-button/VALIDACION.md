# Validación de Botón magnético (micro-magnetic-button)

Fecha: 2026-11-28 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color de fondo» | ✓ | background = "#00ff00" |
| kp:params cambia «Color del botón» | ✓ | buttonColor = "#00ff00" |
| kp:params cambia «Color del relleno» | ✓ | accent = "#00ff00" |
| kp:params cambia «Fuerza del imán» | ✓ | strength = 0.6 |
| kp:params cambia «Zona de atracción» | ✓ | zone = 320 |
| Con el ratón a (+55, +54) px del centro, el botón se mueve 0,4× (±1 px) y su texto 0,24× por dentro | ✓ | botón 22.0, 21.6 px · texto 13.2, 13.0 px |
| Al salir de la zona vuelve con rebote: cruza al otro lado y se para en el centro | ✓ | mínimo -5.4 px · al final -0.00, -0.00 px |
| Fuera de la zona no hay imán | ✓ | 0, 0 px |
| En pantallas táctiles (sin hover) no hay imán, y con el teclado el foco se ve | ✓ | táctil 0, 0 px · foco en el botón, contorno solid 3px |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 5.03 s |
| Vídeo WebM < 600 KB | ✓ | 66 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 53 KB |
| Póster WebP < 80 KB | ✓ | 17 KB |

Pesos: loop.webm 66 KB · loop.mp4 53 KB · poster.webp 17 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
