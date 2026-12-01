# Validación de Núcleo de partículas (scene-particle-morph)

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
| kp:params cambia «Color principal» | ✓ | color = "#00ff00" |
| kp:params cambia «Color secundario» | ✓ | secondary = "#00ff00" |
| kp:params cambia «Duración del ciclo» | ✓ | duration = 24 |
| kp:params cambia «Encuadre» | ✓ | zoom = 1.25 |
| kp:params cambia «Orientación inicial» | ✓ | pose = 360 |
| kp:params cambia «Densidad de partículas» | ✓ | count = 6000 |
| kp:params cambia «Tamaño de los puntos» | ✓ | size = 5 |
| kp:params cambia «Dispersión al transformarse» | ✓ | dispersion = 0.6 |
| kp:params cambia «Formas del ciclo» | ✓ | shape = "Esfera y hélice" |
| kp:params cambia «Titular de ejemplo» | ✓ | name = "Todo empieza con una idea. prueba" |
| La densidad y el búfer reales se reducen en móvil | ✓ | [{"rendered":true,"pixels":168480,"bytes":17280},{"rendered":true,"pixels":279560,"bytes":28800}] |
| El morph cambia de superficie y el ciclo vuelve a la imagen inicial | ✓ | Esfera/destino iguales: false; inicio/final: true |
| Elegir hélice cambia el destino real del morph | ✓ | Destinos idénticos: false |
| POINTS dibuja la cantidad solicitada sin reasignar búferes en cada fase | ✓ | {"initial":2,"uploads":2,"last":{"mode":0,"count":6000}} |
| El titular es texto literal y los rangos no aceptan valores inválidos | ✓ | {"text":"<Una idea & otra>","children":0,"rendered":true,"bytes":48000,"expected":48000} |
| La preferencia reducida deja el reloj quieto y permite fundido tras clic | ✓ | {"idle":0,"clock":0,"opacity":0.2} |
| La pérdida y recuperación del contexto alterna respaldo y render | ✓ | {"fallback":true,"rendered":true} |
| El encuadre compacto separa las cajas de texto y objeto sin desbordamiento | ✓ | {"textRight":177.09375,"objectLeft":187.1875,"height":244,"width":390} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 4.00 s |
| Vídeo WebM < 600 KB | ✓ | 538 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 423 KB |
| Póster WebP < 80 KB | ✓ | 35 KB |

Pesos: loop.webm 538 KB · loop.mp4 423 KB · poster.webp 35 KB
Calidad de compresión: CRF 44 (WebM) y 30 (MP4).


Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).

Avisos apartados (no salen de la demo): 1440 px: 4 avisos de rendimiento del driver de SwiftShader (GPU por software del entorno de pruebas).
