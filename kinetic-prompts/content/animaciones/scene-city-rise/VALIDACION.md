# Validación de La ciudad se levanta (scene-city-rise)

Fecha: 2026-12-02 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Papel (fondo y suelo)» | ✓ | base = "#00ff00" |
| kp:params cambia «Color del proyecto» | ✓ | color = "#00ff00" |
| kp:params cambia «Color del trazo» | ✓ | ink = "#00ff00" |
| kp:params cambia «Duración del ciclo» | ✓ | duration = 40 |
| kp:params cambia «Tamaño de la ciudad» | ✓ | blocks = 9 |
| kp:params cambia «Altura de la ciudad» | ✓ | height = 1.6 |
| kp:params cambia «Titular de ejemplo» | ✓ | name = "Dibujamos con la luz que tendrá el edificio. prueba" |
| El bucle cierra en la planta: el fotograma 0 y el último no se distinguen | ✓ | diferencia media 0.000 niveles |
| El proyecto se levanta primero y se retira el último; la planta y la maqueta son el mismo modelo | ✓ | mitad de altura al subir: proyecto u = 0.225, periferia u = 0.36; al bajar: periferia u = 0.805, proyecto u = 0.89 |
| Cámara desfasada de la ola: empieza a inclinarse después de que suban los edificios y vuelve a la planta antes | ✓ | sube desde u = 0.145, la cámara se inclina desde u = 0.19; la cámara vuelve en u = 0.915, la ciudad se retira del todo en u = 0.935 |
| Tres llamadas por fotograma, sin texturas y tope de píxeles | ✓ | [{"width":390,"perFrame":3,"textures":0,"pixels":203970},{"width":1440,"perFrame":3,"textures":0,"pixels":777324}] |
| Cambiar el tamaño de la ciudad reconstruye sus tres búferes una sola vez | ✓ | subidas: 3; edificios 118 → 209 |
| El titular es texto literal, los valores inválidos se ignoran y la ciudad siempre tiene un número impar de manzanas | ✓ | {"text":"<Planta & alzado>","children":0,"buildings":118} |
| Pérdida de contexto: respaldo estático y recuperación con dibujo | ✓ | {"lost":{"canvas":false,"fallback":true},"restored":true,"moving":true} |
| Al salir se liberan los tres búferes y los tres programas, y el dibujo se detiene | ✓ | {"buffer":3,"program":3,"draws":33,"drawsAfter":0} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 7.00 s |
| Vídeo WebM < 600 KB | ✓ | 541 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 519 KB |
| Póster WebP < 80 KB | ✓ | 50 KB |

Pesos: loop.webm 541 KB · loop.mp4 519 KB · poster.webp 50 KB
Calidad de compresión: dos pasadas a 631 kb/s (WebM) y CRF 33 (MP4).


Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).

Avisos apartados (no salen de la demo): 1440 px: 4 avisos de rendimiento del driver de SwiftShader (GPU por software del entorno de pruebas).
