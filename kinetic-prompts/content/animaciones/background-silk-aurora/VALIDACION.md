# Validación de Aurora de seda (background-silk-aurora)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color de fondo» | ✓ | base = "#00ff00" |
| kp:params cambia «Luz principal» | ✓ | color = "#00ff00" |
| kp:params cambia «Luz secundaria» | ✓ | secondary = "#00ff00" |
| kp:params cambia «Duración del ciclo» | ✓ | duration = 24 |
| kp:params cambia «Intensidad» | ✓ | intensity = 0.9 |
| kp:params cambia «Amplitud» | ✓ | spread = 1.4 |
| Las cuatro cintas cambian de posición sin filtros animados | ✓ | {"a":[{"transform":"matrix(0.913545, -0.406737, 0.406737, 0.913545, 0, 64)","opacity":"0.403","filter":"none"},{"transform":"matrix(1.09732, -0.0767321, 0.0767321, 1.09732, 128, 3.91887e-15)","opacity":"0.325","filter":"none"},{"transform":"matrix(0.999391, 0.0348995, -0.0348995, 0.999391, 1.56755e-14, -64)","opacity":"0.247","filter":"none"},{"transform":"matrix(0.891241, 0.125256, -0.125256, 0.891241, -128, -1.17566e-14)","opacity":"0.325","filter":"none"}],"b":[{"transform":"matrix(1.05194, -0.321609, 0.321609, 1.05194, 128, 3.91887e-15)","opacity":"0.325","filter":"none"},{"transform":"matrix(0.981627, -0.190809, 0.190809, 0.981627, 1.56755e-14, -64)","opacity":"0.247","filter":"none"},{"transform":"matrix(0.896575, -0.0784402, 0.0784402, 0.896575, -128, -1.17566e-14)","opacity":"0.325","filter":"none"},{"transform":"matrix(0.965926, 0.258819, -0.258819, 0.965926, -3.1351e-14, 64)","opacity":"0.403","filter":"none"}]} |
| El ciclo vuelve a las mismas transformaciones y opacidades | ✓ | {"a":[{"transform":"matrix(0.913545, -0.406737, 0.406737, 0.913545, 0, 64)","opacity":"0.403","filter":"none"},{"transform":"matrix(1.09732, -0.0767321, 0.0767321, 1.09732, 128, 3.91887e-15)","opacity":"0.325","filter":"none"},{"transform":"matrix(0.999391, 0.0348995, -0.0348995, 0.999391, 1.56755e-14, -64)","opacity":"0.247","filter":"none"},{"transform":"matrix(0.891241, 0.125256, -0.125256, 0.891241, -128, -1.17566e-14)","opacity":"0.325","filter":"none"}],"b":[{"transform":"matrix(0.913545, -0.406737, 0.406737, 0.913545, 0, 64)","opacity":"0.403","filter":"none"},{"transform":"matrix(1.09732, -0.0767321, 0.0767321, 1.09732, 128, 3.91887e-15)","opacity":"0.325","filter":"none"},{"transform":"matrix(0.999391, 0.0348995, -0.0348995, 0.999391, 1.56755e-14, -64)","opacity":"0.247","filter":"none"},{"transform":"matrix(0.891241, 0.125256, -0.125256, 0.891241, -128, -1.17566e-14)","opacity":"0.325","filter":"none"}]} |
| El modo capa oculta texto y conserva la base elegida | ✓ | {"text":"none","base":"rgb(22, 37, 52)","opacity":0.186} |
| Movimiento reducido: quieto antes del clic y solo fundido después | ✓ | {"idle":0,"opacity":0.2,"a":[{"transform":"matrix(0.913545, -0.406737, 0.406737, 0.913545, 0, 64)","opacity":"0.403","filter":"none"},{"transform":"matrix(1.09732, -0.0767321, 0.0767321, 1.09732, 128, 3.91887e-15)","opacity":"0.325","filter":"none"},{"transform":"matrix(0.999391, 0.0348995, -0.0348995, 0.999391, 1.56755e-14, -64)","opacity":"0.247","filter":"none"},{"transform":"matrix(0.891241, 0.125256, -0.125256, 0.891241, -128, -1.17566e-14)","opacity":"0.325","filter":"none"}],"b":[{"transform":"matrix(0.913545, -0.406737, 0.406737, 0.913545, 0, 64)","opacity":"0.403","filter":"none"},{"transform":"matrix(1.09732, -0.0767321, 0.0767321, 1.09732, 128, 3.91887e-15)","opacity":"0.325","filter":"none"},{"transform":"matrix(0.999391, 0.0348995, -0.0348995, 0.999391, 1.56755e-14, -64)","opacity":"0.247","filter":"none"},{"transform":"matrix(0.891241, 0.125256, -0.125256, 0.891241, -128, -1.17566e-14)","opacity":"0.325","filter":"none"}]} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 7.00 s |
| Vídeo WebM < 600 KB | ✓ | 84 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 260 KB |
| Póster WebP < 80 KB | ✓ | 20 KB |

Pesos: loop.webm 84 KB · loop.mp4 260 KB · poster.webp 20 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
