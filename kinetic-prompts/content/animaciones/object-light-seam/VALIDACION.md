# Validación de Costura de luz (object-light-seam)

Fecha: 2026-12-02 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Fondo de la sección» | ✓ | base = "#00ff00" |
| kp:params cambia «Color de la luz» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración del ciclo» | ✓ | duration = 20 |
| kp:params cambia «Pareja de ejemplo» | ✓ | pair = "Salón" |
| kp:params cambia «Inclinación de la costura» | ✓ | tilt = 20 |
| kp:params cambia «Titular de ejemplo» | ✓ | name = "Del plano a la obra, sin perder la línea. prueba" |
| El bucle cierra en el plano: el fotograma 0 y el último no se distinguen | ✓ | diferencia media 0.000 niveles |
| Meseta de comparación: la costura se queda a la mitad, quieta y sin brillo, entre u = 0,30 y 0,45 | ✓ | 0.500/0.000 · 0.500/0.000 · 0.500/0.000 · 0.500/0.000 |
| El brillo depende de la velocidad: máximo a mitad del recorrido, nulo en las mesetas | ✓ | velocidad normalizada a mitad del tramo 1.000; en la meseta de la obra 0.000 |
| Cada rótulo HTML va a su lado de la costura | ✓ | costura en x = 858; obra 787–844; plano desde 872 |
| Al cambiar de pareja, la anterior sigue en pantalla hasta que llegan las dos imágenes nuevas | ✓ | {"visible":true,"pareja":"Edificio"} |
| El titular es texto literal y los valores inválidos se ignoran | ✓ | {"text":"<Plano & obra>","children":0,"pareja":"Edificio"} |
| Al salir se detiene el dibujo | ✓ | {"before":"0.0000","after":"0.0000"} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 7.57 s |
| Vídeo WebM < 600 KB | ✓ | 425 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 365 KB |
| Póster WebP < 80 KB | ✓ | 56 KB |

Pesos: loop.webm 425 KB · loop.mp4 365 KB · poster.webp 56 KB
Calidad de compresión: CRF 38 (WebM) y CRF 27 (MP4).


Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
