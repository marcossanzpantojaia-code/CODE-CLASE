# Validación de Galería de planos (scroll-depth-gallery)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Fondo de la galería» | ✓ | base = "#00ff00" |
| kp:params cambia «Color de las líneas» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración de la demo» | ✓ | duration = 12 |
| kp:params cambia «Separación en profundidad» | ✓ | depth = 1.4 |
| kp:params cambia «Giro lateral» | ✓ | tilt = 24 |
| kp:params cambia «Punto de interés horizontal» | ✓ | focusX = 100 |
| kp:params cambia «Título de la galería» | ✓ | name = "Tres formas de habitar. prueba" |
| El desplazamiento nativo alcanza tres encuadres y volver conserva la geometría | ✓ | [[{"x":0,"z":0,"opacity":1},{"x":467.917,"z":-162,"opacity":0.49},{"x":935.834,"z":-324,"opacity":0}],[{"x":-467.917,"z":-162,"opacity":0.49},{"x":0,"z":0,"opacity":1},{"x":467.917,"z":-162,"opacity":0.49}],[{"x":-935.834,"z":-324,"opacity":0},{"x":-467.917,"z":-162,"opacity":0.49},{"x":0,"z":0,"opacity":1}],[{"x":-467.917,"z":-162,"opacity":0.49},{"x":0,"z":0,"opacity":1},{"x":467.917,"z":-162,"opacity":0.49}]] |
| Aumentar profundidad aleja un plano lateral y cambia el foco de la fotografía | ✓ | {"before":{"z":-162,"focus":"50% 50%"},"after":{"z":-252,"focus":"88% 50%"}} |
| La vista en lista conserva tres imágenes y libera la sección fija | ✓ | {"titles":["Costa","Arcilla","Niebla"],"positions":["none","none","none"],"stage":"relative"} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 7.00 s |
| Vídeo WebM < 600 KB | ✓ | 584 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 554 KB |
| Póster WebP < 80 KB | ✓ | 61 KB |

Pesos: loop.webm 584 KB · loop.mp4 554 KB · poster.webp 61 KB
Calidad de compresión: CRF 38 (WebM) y 30 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
