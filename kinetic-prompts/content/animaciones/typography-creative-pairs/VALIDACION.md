# Validación de Tipografías con carácter (typography-creative-pairs)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Pareja» | ✓ | pair = "Manrope + Manrope" |
| kp:params cambia «Color del texto» | ✓ | textColor = "#00ff00" |
| kp:params cambia «Color de fondo» | ✓ | background = "#00ff00" |
| kp:params cambia «Color de acento» | ✓ | accent = "#00ff00" |
| kp:params cambia «Tamaño del titular» | ✓ | scale = 4.5 |
| kp:params cambia «Duración del ciclo» | ✓ | duration = 8 |
| kp:params cambia «Titular de ejemplo» | ✓ | name = "Ideas con carácter. prueba" |
| Las cuatro parejas cargan sus fuentes y aplican familia y peso al titular y cuerpo | ✓ | [{"family":"Space Grotesk","ok":true},{"family":"Manrope","ok":true},{"family":"Cormorant Garamond","ok":true},{"family":"IBM Plex Mono","ok":true}] |
| A 390 y 1280 px no desborda un titular largo de 80 caracteres | ✓ | [{"viewport":390,"content":390,"title":350},{"viewport":390,"content":390,"title":350},{"viewport":390,"content":390,"title":289.765625},{"viewport":390,"content":390,"title":350},{"viewport":1280,"content":1280,"title":699.828125},{"viewport":1280,"content":1280,"title":710.625},{"viewport":1280,"content":1280,"title":515.15625},{"viewport":1280,"content":1280,"title":648}] |
| Loop=0 espera replay y el ciclo termina con los mismos valores de transform y opacity | ✓ | 0 animaciones en reposo; [{"opacity":"1","transform":"none"},{"opacity":"1","transform":"none"}] |
| La preferencia reducida permanece quieta y el botón usa un fundido sin traslación | ✓ | 0 animaciones iniciales; {"opacity":0,"transform":"none"} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 5.00 s |
| Vídeo WebM < 600 KB | ✓ | 93 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 75 KB |
| Póster WebP < 80 KB | ✓ | 16 KB |

Pesos: loop.webm 93 KB · loop.mp4 75 KB · poster.webp 16 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
