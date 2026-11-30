# Validación de Mosaico de píxeles (page-transition-pixels)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color del mosaico» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración de la transición» | ✓ | duration = 2 |
| kp:params cambia «Columnas de píxeles» | ✓ | columns = 16 |
| kp:params cambia «Orden de los bloques» | ✓ | order = "diagonal" |
| La meseta cubre todos los píxeles del viewport con el color elegido, sin costuras | ✓ | Cobertura completa a 1366 y 390 px |
| El escalonado es visible y el mismo replay reconstruye exactamente el mismo mosaico | ✓ | 70 bloques; amplitud de opacidades 0.719; capturas iguales |
| En móvil y escritorio, la rejilla se reconstruye y nunca supera 480 bloques | ✓ | 16 columnas, 480 celdas, desborde 0px; 16 columnas, 160 celdas, desborde 0px |
| El aviso de cobertura se emite una sola vez por replay y con todas las celdas opacas | ✓ | Avisos tras primer replay: 1; opacidades mínimas 1, 1 |
| loop=0 espera y el ciclo completo regresa al mismo estado inicial | ✓ | Espera sin reloj: true; contenido sin controles: cierre idéntico |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 5.73 s |
| Vídeo WebM < 600 KB | ✓ | 244 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 299 KB |
| Póster WebP < 80 KB | ✓ | 12 KB |

Pesos: loop.webm 244 KB · loop.mp4 299 KB · poster.webp 12 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
