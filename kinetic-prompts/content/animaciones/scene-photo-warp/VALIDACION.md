# Validación de Salto entre fotos (scene-photo-warp)

Fecha: 2026-12-01 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Fondo de la escena» | ✓ | base = "#00ff00" |
| kp:params cambia «Color del marco» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración del ciclo (tres fotos)» | ✓ | duration = 21 |
| kp:params cambia «Fotos de ejemplo» | ✓ | series = "Casa y bienestar" |
| kp:params cambia «Profundidad del salto» | ✓ | depth = 10 |
| kp:params cambia «Desenfoque de movimiento» | ✓ | blur = 1 |
| kp:params cambia «Titular de ejemplo» | ✓ | name = "Entra en la siguiente historia. prueba" |
| El bucle cierra en la primera foto nítida: el fotograma 0 y el último no se distinguen | ✓ | diferencia media 0.001 niveles; final: foto 0, zoom 1.0000 |
| Corte en el instante de máxima velocidad y con la misma rapidez a los dos lados (EDIT-001, regla 4) | ✓ | corte en el paso 188, pico de velocidad en el 188 (de 240 por tercio); velocidad antes 0.957 y después 0.936 |
| Amago hacia atrás antes de la zambullida y reposo casi quieto (acercamiento ≤ 3,5 %) | ✓ | zoom mínimo antes de saltar 0.9760; máximo en reposo 1.0350 |
| Zoom exponencial: el logaritmo de la escala llega justo a la profundidad elegida en el corte | ✓ | [{"depth":3,"top":3,"error":0},{"depth":6,"top":6,"error":0},{"depth":10,"top":10,"error":0}] |
| Desenfoque y separación de color solo durante el salto: en reposo cada foto se ve nítida | ✓ | desenfoque máximo en reposo 0.00016; en el salto 0.1849 |
| Una llamada por fotograma, tres texturas y tope de píxeles | ✓ | [{"width":390,"perFrame":1,"textures":3,"pixels":177450},{"width":1440,"perFrame":1,"textures":3,"pixels":525620}] |
| Al cambiar de serie, la anterior sigue en pantalla hasta que llegan las tres fotos nuevas | ✓ | {"visible":true,"serie":"Paisaje y ciudad"} |
| El titular es texto literal y los valores inválidos se ignoran | ✓ | {"text":"<Tres & una>","children":0,"serie":"Paisaje y ciudad"} |
| Pérdida de contexto: foto fija de respaldo y recuperación con dibujo | ✓ | {"lost":{"canvas":false,"fallback":true},"restored":true,"moving":true} |
| Al salir se liberan las tres texturas, el búfer y el programa, y el dibujo se detiene | ✓ | {"texture":3,"buffer":1,"program":1,"draws":9,"drawsAfter":0} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 6.03 s |
| Vídeo WebM < 600 KB | ✓ | 528 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 548 KB |
| Póster WebP < 80 KB | ✓ | 30 KB |

Pesos: loop.webm 528 KB · loop.mp4 548 KB · poster.webp 30 KB
Calidad de compresión: CRF 47 (WebM) y 30 (MP4).


Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).

Avisos apartados (no salen de la demo): 1440 px: 4 avisos de rendimiento del driver de SwiftShader (GPU por software del entorno de pruebas).
