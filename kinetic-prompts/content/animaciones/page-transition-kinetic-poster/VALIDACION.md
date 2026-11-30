# Validación de Cartel cinético (page-transition-kinetic-poster)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color del cartel» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración completa» | ✓ | duration = 2 |
| kp:params cambia «Giro del cartel» | ✓ | angle = 12 |
| kp:params cambia «Palabra protagonista» | ✓ | name = "IDEAS prueba" |
| La cobertura real tapa el viewport y la geometría intermedia cambia | ✓ | [{"width":390,"variation":{"angle":0},"moving":true,"cover":true,"hidden":true},{"width":390,"variation":{"angle":12},"moving":true,"cover":true,"hidden":true},{"width":1440,"variation":{"angle":0},"moving":true,"cover":true,"hidden":true},{"width":1440,"variation":{"angle":12},"moving":true,"cover":true,"hidden":true}] |
| El texto se inserta literal y el contraste se recalcula sobre los colores reales | ✓ | [[{"text":"<img> Áñ & texto d","children":0,"ratio":21,"width":1186,"available":1186}],[{"text":"<img> Áñ & texto d","children":0,"ratio":21,"width":1186,"available":1186}],[{"text":"<img> Áñ & texto d","children":0,"ratio":5.980697711167099,"width":1186,"available":1186}]] |
| Un aviso por replay y un único reloj después de repetir | ✓ | {"first":1,"events":2,"clocks":1} |
| Movimiento reducido quieto y reproducción únicamente por opacidad | ✓ | {"idle":true,"hidden":true,"keys":["opacity","opacity"]} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 7.20 s |
| Vídeo WebM < 600 KB | ✓ | 376 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 380 KB |
| Póster WebP < 80 KB | ✓ | 27 KB |

Pesos: loop.webm 376 KB · loop.mp4 380 KB · poster.webp 27 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
