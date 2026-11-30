# Validación de Barrido diagonal (page-transition-diagonal)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color del barrido» | ✓ | color = "#00ff00" |
| kp:params cambia «Duración de la transición» | ✓ | duration = 2 |
| kp:params cambia «Inclinación del borde» | ✓ | angle = 25 |
| kp:params cambia «Dirección» | ✓ | direction = "hacia la izquierda" |
| El panel real cubre las cuatro esquinas en los ángulos extremos, ambas direcciones y dos tamaños | ✓ | 390px, -25°, hacia la derecha: margen 2.13px; 390px, -25°, hacia la izquierda: margen 2.13px; 390px, 0°, hacia la derecha: margen 45.00px; 390px, 0°, hacia la izquierda: margen 45.00px; 390px, 25°, hacia la derecha: margen 2.13px; 390px, 25°, hacia la izquierda: margen 2.13px; 1440px, -25°, hacia la derecha: margen 8.28px; 1440px, -25°, hacia la izquierda: margen 8.28px; 1440px, 0°, hacia la derecha: margen 131.00px; 1440px, 0°, hacia la izquierda: margen 131.00px; 1440px, 25°, hacia la derecha: margen 8.28px; 1440px, 25°, hacia la izquierda: margen 8.28px |
| El sentido cambia de verdad y el panel sale completamente en ambos extremos | ✓ | [{"direction":"hacia la derecha","positions":[{"x":-1541.512939453125,"outside":true},{"x":-825.7689208984375,"outside":false},{"x":1541.5130004882812,"outside":true}]},{"direction":"hacia la izquierda","positions":[{"x":1541.5130004882812,"outside":true},{"x":825.7689208984375,"outside":false},{"x":-1541.512939453125,"outside":true}]}] |
| Un aviso de cobertura por replay y un solo reloj al repetir | ✓ | Primer replay 1; total 2; relojes 1 |
| Movimiento reducido: espera estática y reproducción solo con opacidad | ✓ | Sin autoplay true; panel none; propiedades opacity, opacity |
| loop=0 espera y el ciclo cierra con el mismo contenido y foco | ✓ | Sin autoplay true; foco BODY→BODY; cierre idéntico true |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 5.60 s |
| Vídeo WebM < 600 KB | ✓ | 73 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 91 KB |
| Póster WebP < 80 KB | ✓ | 6 KB |

Pesos: loop.webm 73 KB · loop.mp4 91 KB · poster.webp 6 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
