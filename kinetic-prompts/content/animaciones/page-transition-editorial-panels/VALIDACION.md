# Validación de Relevo editorial (page-transition-editorial-panels)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color principal» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración completa» | ✓ | duration = 2 |
| kp:params cambia «Inclinación» | ✓ | tilt = 12 |
| kp:params cambia «Orden del relevo» | ✓ | order = "derecha a izquierda" |
| kp:params cambia «Rótulo breve» | ✓ | name = "Seguimos. prueba" |
| Cobertura de las esquinas reales de cada ventana, sesgo extremo y salida total | ✓ | [{"width":390,"tilt":-12,"margin":2,"overlap":1,"edges":true,"outside":true,"panels":3},{"width":390,"tilt":0,"margin":2,"overlap":1,"edges":true,"outside":true,"panels":3},{"width":390,"tilt":12,"margin":2,"overlap":1,"edges":true,"outside":true,"panels":3},{"width":1366,"tilt":-12,"margin":1.8359375,"overlap":1,"edges":true,"outside":true,"panels":3},{"width":1366,"tilt":0,"margin":1.8359375,"overlap":1,"edges":true,"outside":true,"panels":3},{"width":1366,"tilt":12,"margin":1.8359375,"overlap":1,"edges":true,"outside":true,"panels":3},{"width":1440,"tilt":-12,"margin":2,"overlap":1,"edges":true,"outside":true,"panels":3},{"width":1440,"tilt":0,"margin":2,"overlap":1,"edges":true,"outside":true,"panels":3},{"width":1440,"tilt":12,"margin":2,"overlap":1,"edges":true,"outside":true,"panels":3}] |
| El desfase cambia de orden sin cambiar el número de paneles | ✓ | Desplazamientos verticales reales en px: [[105.359,578.685,864.682],[864.682,578.685,105.359]] |
| El rótulo es literal, acotado y con contraste real sobre su panel | ✓ | [{"text":"<img src=x> Áéñ & texto muy larg","children":0,"ratio":21},{"text":"<img src=x> Áéñ & texto muy larg","children":0,"ratio":21},{"text":"<img src=x> Áéñ & texto muy larg","children":0,"ratio":12.506841859225434},{"text":"<img src=x> Áéñ & texto muy larg","children":0,"ratio":5.980697711167099}] |
| Un aviso de cobertura por replay y un solo reloj al repetir | ✓ | Primer replay 1; total 2; relojes 1 |
| Movimiento reducido sin autoplay ni paneles, reproducción por opacidad | ✓ | Sin autoplay true; ventanas ocultas true; claves opacity, opacity |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 6.43 s |
| Vídeo WebM < 600 KB | ✓ | 98 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 108 KB |
| Póster WebP < 80 KB | ✓ | 5 KB |

Pesos: loop.webm 98 KB · loop.mp4 108 KB · poster.webp 5 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
