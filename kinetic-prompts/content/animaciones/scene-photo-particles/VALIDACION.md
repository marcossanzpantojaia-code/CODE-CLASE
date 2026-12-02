# Validación de Foto en partículas (scene-photo-particles)

Fecha: 2026-12-02 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Fondo de la escena» | ✓ | base = "#00ff00" |
| kp:params cambia «Color de la luz» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración del ciclo» | ✓ | duration = 20 |
| kp:params cambia «Foto de ejemplo» | ✓ | photo = "Montaña" |
| kp:params cambia «Cómo se deshace» | ✓ | direction = "Desde el punto de interés" |
| kp:params cambia «Fuerza del viento» | ✓ | strength = 1.2 |
| kp:params cambia «Densidad de partículas» | ✓ | count = 40000 |
| kp:params cambia «Titular de ejemplo» | ✓ | name = "Cada detalle cuenta. prueba" |
| El bucle cierra en la foto nítida: el fotograma 0 y el último son iguales | ✓ | diferencia 0 ↔ final 0.002; 0 ↔ mitad 40.92 |
| Relevo sin valle de luz: la luminancia media no cae por debajo del 70 % del reposo (REC-002) | ✓ | reposo 66.8; mínimo 63.4 (95 %) en u = 0.725 |
| Velocidad sin saltos: ningún paso cambia más de 2,5 veces la mediana (MOT-002) | ✓ | mediana 16.16; mayor salto 3.19 (0.20×) |
| Al cambiar de foto, la anterior sigue en pantalla hasta que llega la nueva | ✓ | {"visible":true,"foto":"Águila","pedida":"Ciudad"} |
| Dos llamadas por fotograma, una textura y presupuesto de partículas y píxeles | ✓ | [{"width":390,"pixels":177450,"particles":11926,"textures":1,"strips":24,"points":24,"other":0},{"width":1440,"pixels":726418,"particles":19895,"textures":1,"strips":25,"points":25,"other":0}] |
| El titular es texto literal y los valores inválidos se ignoran | ✓ | {"text":"<Foto & luz>","children":0,"particles":39935,"foto":"Águila"} |
| Pérdida de contexto: foto fija de respaldo y recuperación con dibujo | ✓ | {"lost":{"canvas":false,"fallback":true},"restored":true,"moving":true} |
| Al salir se liberan textura, búferes, programas y el dibujo se detiene | ✓ | {"texture":1,"buffer":3,"program":2,"draws":18,"drawsAfter":0} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 4.00 s |
| Vídeo WebM < 600 KB | ✓ | 544 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 590 KB |
| Póster WebP < 80 KB | ✓ | 78 KB |

Pesos: loop.webm 544 KB · loop.mp4 590 KB · poster.webp 78 KB
Calidad de compresión: dos pasadas a 1105 kb/s (WebM) y CRF 30 (MP4).


Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).

Avisos apartados (no salen de la demo): 1440 px: 4 avisos de rendimiento del driver de SwiftShader (GPU por software del entorno de pruebas).
