# Validación de Tarjetas que se apilan (scroll-stacking-cards)

Fecha: 2026-11-28 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color de la página» | ✓ | background = "#00ff00" |
| kp:params cambia «Color de las tarjetas» | ✓ | cardColor = "#00ff00" |
| kp:params cambia «Color de acento (números y precios)» | ✓ | accent = "#00ff00" |
| kp:params cambia «Reducción por tarjeta» | ✓ | shrink = 10 |
| kp:params cambia «Desfase entre tarjetas» | ✓ | offset = 48 |
| Es reversible: al volver, el mismo punto del recorrido se ve igual (≤ 0,5 % de píxeles) | ✓ | peor caso 0.000 % (p = 0,3, 0,6 y 0,9) |
| Al final, la pila es la de CARD-001: escalas 1 − (N−i)·5 %, la última a tamaño completo y el desfase de 24 px | ✓ | escalas 0.800, 0.850, 0.900, 1.000 · desfases 24.0, 24.0, 24.0 px |
| El fijado es sticky de CSS: las tarjetas no se mueven con JavaScript | ✓ | sticky, sticky, sticky, sticky |
| Con scroll real, el estado sigue al scroll (a mitad, la segunda tarjeta ya encoge) | ✓ | escalas 0.899, 0.962, 1.000, 1.000 |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 5.83 s |
| Vídeo WebM < 600 KB | ✓ | 591 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 436 KB |
| Póster WebP < 80 KB | ✓ | 25 KB |

Pesos: loop.webm 591 KB · loop.mp4 436 KB · poster.webp 25 KB
Calidad de compresión: CRF 38 (WebM) y 30 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
