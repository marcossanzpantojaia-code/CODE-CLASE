# Validación de Anillo escultórico 3D (scene-sculptural-torus)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Fondo de la escena» | ✓ | base = "#00ff00" |
| kp:params cambia «Color del anillo» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración del giro» | ✓ | duration = 20 |
| kp:params cambia «Grosor del anillo» | ✓ | thickness = 0.34 |
| kp:params cambia «Rugosidad» | ✓ | roughness = 0.8 |
| kp:params cambia «Deformación» | ✓ | warp = 1 |
| kp:params cambia «Titular de ejemplo» | ✓ | name = "Ideas con volumen. prueba" |
| El render usa una malla y un búfer de imagen dentro de presupuesto | ✓ | [{"rendered":true,"pixels":154224,"bytes":276480},{"rendered":true,"pixels":259576,"bytes":276480}] |
| El objeto cambia su render al girar y vuelve al inicio al cerrar | ✓ | PNG inicial/fase: false; inicial/final: true |
| Cambiar el grosor reconstruye la geometría y cambia la imagen | ✓ | Imagen idéntica: false |
| La pérdida de contexto muestra el respaldo y la recuperación vuelve al canvas | ✓ | {"lost":true,"restored":true} |
| Movimiento reducido: canvas quieto y fundido al pulsar Reproducir | ✓ | {"idle":0,"opacity":0.2} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 6.03 s |
| Vídeo WebM < 600 KB | ✓ | 125 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 156 KB |
| Póster WebP < 80 KB | ✓ | 19 KB |

Pesos: loop.webm 125 KB · loop.mp4 156 KB · poster.webp 19 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).

Avisos apartados (no salen de la demo): 1440 px: 4 avisos de rendimiento del driver de SwiftShader (GPU por software del entorno de pruebas).
