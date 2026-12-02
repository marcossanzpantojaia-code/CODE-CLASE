# Validación de Ventanilla que se abre (hero-window-reveal)

Fecha: 2026-12-02 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color de la pared» | ✓ | base = "#00ff00" |
| kp:params cambia «Color del marco» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración del ciclo» | ✓ | duration = 20 |
| kp:params cambia «Paisaje de ejemplo» | ✓ | photo = "Playa" |
| kp:params cambia «Profundidad del paso» | ✓ | depth = 14 |
| kp:params cambia «Titular de ejemplo» | ✓ | name = "Mira el mundo de otra manera. prueba" |
| El bucle cierra con la ventanilla abierta: el fotograma 0 y el último no se distinguen | ✓ | diferencia media 0.000 niveles |
| La persiana amaga hacia abajo antes de subir y termina abierta | ✓ | máximo 1.040 (cerrada = 1); al final 0 |
| La cámara atraviesa la ventanilla con zoom exponencial y el exterior se asienta después (pistas desfasadas) | ✓ | amago 0.973; escala al salir 10.00 con el exterior aún en 1.018; exterior asentado 1.000; a mitad del paso el log de la escala va al 11 % (cúbica: 12,5 %) |
| El titular y la descripción se leen sobre el paisaje con el velo (TEST-003: 3:1 y 4,5:1 en el percentil 10) | ✓ | [{"photo":"Montaña","selector":"#titular","p10":7.67,"min":3},{"photo":"Montaña","selector":".descripcion","p10":6.98,"min":4.5},{"photo":"Playa","selector":"#titular","p10":6.62,"min":3},{"photo":"Playa","selector":".descripcion","p10":7.17,"min":4.5}] |
| Al cambiar de paisaje, el anterior sigue en pantalla hasta que llega el nuevo | ✓ | {"visible":true,"foto":"Montaña"} |
| El titular es texto literal y los valores inválidos se ignoran | ✓ | {"text":"<Mira & vuela>","children":0,"foto":"Montaña"} |
| Al salir se detiene el dibujo | ✓ | {"before":"0.0014","after":"0.0014"} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 7.00 s |
| Vídeo WebM < 600 KB | ✓ | 542 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 598 KB |
| Póster WebP < 80 KB | ✓ | 76 KB |

Pesos: loop.webm 542 KB · loop.mp4 598 KB · poster.webp 76 KB
Calidad de compresión: dos pasadas a 631 kb/s (WebM) y CRF 30 (MP4).
Póster en WebP con calidad 64.

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
