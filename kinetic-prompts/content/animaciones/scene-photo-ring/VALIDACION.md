# Validación de Anillo de fotos (scene-photo-ring)

Fecha: 2026-12-01 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Fondo y niebla» | ✓ | base = "#00ff00" |
| kp:params cambia «Color del marco» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración del ciclo (tres fotos)» | ✓ | duration = 21 |
| kp:params cambia «Fotos de ejemplo» | ✓ | series = "Casa y bienestar" |
| kp:params cambia «Separación entre fotos» | ✓ | gap = 0.12 |
| kp:params cambia «Separación de color al girar» | ✓ | chroma = 1 |
| kp:params cambia «Titular de ejemplo» | ✓ | name = "Tres miradas, una historia. prueba" |
| El bucle cierra en el mismo encuadre (media vuelta del anillo) | ✓ | giro final 180°; capturas distintas |
| Amago, giro y llegada: −2° antes de girar, pico de velocidad al 40 % y sin tirones en las uniones (MOT-002) | ✓ | amago -2.00°; pico en el 40 % del giro; velocidad al llegar 0.0 % del pico; mayor salto en las uniones 0.75× la mediana |
| Pistas desfasadas: la cámara llega a su punto más lejano antes que el giro y vuelve antes de que el anillo frene | ✓ | más lejos en u = 0.219; giro más rápido en u = 0.256; cámara de vuelta mientras el anillo aún frena: sí (u = 0.300, giro 57.67°) |
| El color solo se separa mientras gira: en reposo cada foto se ve tal cual | ✓ | separación en reposo: 0; máxima en el giro: 0.0084 |
| Tres llamadas por fotograma, tres texturas y tope de píxeles | ✓ | [{"width":390,"perFrame":3,"textures":3,"pixels":177450},{"width":1440,"perFrame":3,"textures":3,"pixels":714696}] |
| Al cambiar de serie, la anterior sigue en el anillo hasta que llegan las tres fotos nuevas | ✓ | {"visible":true,"serie":"Paisaje y ciudad"} |
| El titular es texto literal y los valores inválidos se ignoran | ✓ | {"text":"<Tres & una>","children":0,"serie":"Paisaje y ciudad"} |
| Pérdida de contexto: foto fija de respaldo y recuperación con dibujo | ✓ | {"lost":{"canvas":false,"fallback":true},"restored":true,"moving":true} |
| Al salir se liberan las tres texturas, el búfer y el programa, y el dibujo se detiene | ✓ | {"texture":3,"buffer":1,"program":1,"draws":30,"drawsAfter":0} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 6.53 s |
| Vídeo WebM < 600 KB | ✓ | 569 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 464 KB |
| Póster WebP < 80 KB | ✓ | 35 KB |

Pesos: loop.webm 569 KB · loop.mp4 464 KB · poster.webp 35 KB
Calidad de compresión: CRF 47 (WebM) y 30 (MP4).


Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).

Avisos apartados (no salen de la demo): 1440 px: 4 avisos de rendimiento del driver de SwiftShader (GPU por software del entorno de pruebas).
