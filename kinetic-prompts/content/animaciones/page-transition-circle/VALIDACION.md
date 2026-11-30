# Validación de Apertura circular (page-transition-circle)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color del círculo» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración de la transición» | ✓ | duration = 2 |
| kp:params cambia «Punto de apertura» | ✓ | origin = "esquina inferior" |
| El radio real alcanza las cuatro esquinas en ambos orígenes y tamaños | ✓ | 390, centro: margen 2.00px, deformación 0.000px; 390, esquina inferior: margen 2.00px, deformación 0.000px; 1440, centro: margen 2.00px, deformación 0.000px; 1440, esquina inferior: margen 1.99px, deformación 0.000px |
| El disco crece, desaparece al final y su punto de origen cambia de verdad | ✓ | Escala intermedia 0.464, final 0.000; desplazamiento del origen 754.7px |
| Movimiento reducido: sin expansión, solo un fundido y sin autoplay | ✓ | Reposo sin reloj true; disco none; animación opacity, opacity |
| kp:covered se emite una vez por replay y el segundo replay no duplica el reloj | ✓ | Primer replay 1; total 2; relojes 1 |
| loop=0 espera; el ciclo vuelve al mismo fotograma sin cambiar el foco | ✓ | Sin autoplay true; foco BODY→BODY; contenido sin controles: cierre idéntico |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 5.43 s |
| Vídeo WebM < 600 KB | ✓ | 98 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 114 KB |
| Póster WebP < 80 KB | ✓ | 12 KB |

Pesos: loop.webm 98 KB · loop.mp4 114 KB · poster.webp 12 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
