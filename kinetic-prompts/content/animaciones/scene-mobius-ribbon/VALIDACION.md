# Validación de Cinta de Möbius (scene-mobius-ribbon)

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
| kp:params cambia «Rugosidad» | ✓ | roughness = 0.8 |
| kp:params cambia «Acabado» | ✓ | finish = "Cerámico" |
| kp:params cambia «Anchura de la cinta» | ✓ | width = 0.5 |
| kp:params cambia «Giro de la cinta» | ✓ | twists = "Giro y medio" |
| kp:params cambia «Titular de ejemplo» | ✓ | name = "Una idea sin final. prueba" |
| La malla real y el búfer de imagen respetan sus presupuestos | ✓ | [{"rendered":true,"pixels":168480,"sizes":[258048,258048,258048]},{"rendered":true,"pixels":279560,"sizes":[258048,258048,258048]}] |
| El ciclo cambia la imagen y cierra sobre el encuadre inicial | ✓ | Inicial/cuarto idénticos: false; inicial/final: true |
| Los controles de forma modifican el render, conservando el titular literal | ✓ | {"changed":true,"text":"<Ideas & formas>","injected":0} |
| Las llamadas reales dibujan el número solicitado de piezas | ✓ | {"pieces":1,"total":1,"calls":[{"count":1,"vertices":9216}]} |
| Movimiento reducido conserva la geometría quieta y ofrece un fundido | ✓ | {"idle":0,"clock":0,"opacity":0.2} |
| El respaldo aparece tras perder WebGL y se recupera el render | ✓ | {"fallback":true,"rendered":true} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 6.00 s |
| Vídeo WebM < 600 KB | ✓ | 101 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 144 KB |
| Póster WebP < 80 KB | ✓ | 17 KB |

Pesos: loop.webm 101 KB · loop.mp4 144 KB · poster.webp 17 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).


Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).

Avisos apartados (no salen de la demo): 1440 px: 4 avisos de rendimiento del driver de SwiftShader (GPU por software del entorno de pruebas).
