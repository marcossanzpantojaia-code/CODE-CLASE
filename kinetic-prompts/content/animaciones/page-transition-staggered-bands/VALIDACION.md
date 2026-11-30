# Validación de Bandas escalonadas (page-transition-staggered-bands)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color de las bandas» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración de la transición» | ✓ | duration = 2 |
| kp:params cambia «Número de bandas» | ✓ | bands = 8 |
| kp:params cambia «Entrada de las bandas» | ✓ | direction = "desde la izquierda" |
| Cobertura real sin huecos verticales y salida completa con 3 y 8 bandas en tres tamaños | ✓ | 390×844, 3 bandas: solape 2.00px, margen lateral 2.00px, fuera en extremos true; 390×844, 8 bandas: solape 2.00px, margen lateral 2.00px, fuera en extremos true; 1366×768, 3 bandas: solape 2.00px, margen lateral 2.00px, fuera en extremos true; 1366×768, 8 bandas: solape 2.00px, margen lateral 2.00px, fuera en extremos true; 1440×900, 3 bandas: solape 2.00px, margen lateral 2.00px, fuera en extremos true; 1440×900, 8 bandas: solape 2.00px, margen lateral 2.00px, fuera en extremos true |
| El escalonado produce posiciones distintas y las tres direcciones cambian el recorrido | ✓ | desde la izquierda: -0.268, -0.406, -0.552, -0.694, -0.822 anchos de pantalla; desde la derecha: 0.268, 0.406, 0.552, 0.694, 0.822 anchos de pantalla; alternadas: -0.268, 0.406, -0.552, 0.694, -0.822 anchos de pantalla |
| Cada replay avisa una vez y no acumula relojes ni bandas | ✓ | Primer replay 1; total 2; relojes 1; bandas 8 |
| Movimiento reducido: sin autoplay, bandas ocultas y reproducción solo con opacidad | ✓ | Sin autoplay true; bandas ocultas true; propiedades opacity, opacity |
| loop=0 espera y el ciclo cierra con contenido idéntico sin robar el foco | ✓ | Sin autoplay true; foco BODY→BODY; cierre idéntico true |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 6.03 s |
| Vídeo WebM < 600 KB | ✓ | 81 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 88 KB |
| Póster WebP < 80 KB | ✓ | 9 KB |

Pesos: loop.webm 81 KB · loop.mp4 88 KB · poster.webp 9 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
