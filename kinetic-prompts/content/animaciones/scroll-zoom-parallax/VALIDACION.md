# Validación de Zoom parallax de collage (scroll-zoom-parallax)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color del fondo» | ✓ | background = "#00ff00" |
| kp:params cambia «Color de las fotos de apoyo y del sello» | ✓ | accent = "#00ff00" |
| kp:params cambia «Tamaño inicial de la foto central» | ✓ | centerSize = 32 |
| kp:params cambia «Intensidad de la dispersión» | ✓ | depth = 1.4 |
| kp:params cambia «Nombre en el collage» | ✓ | name = "brota café prueba" |
| Las siete capas siguen las escalas lineales de ZOOM-001 y dispersan las fotos desde el centro común | ✓ | Error máximo de escala 0.00000; centros 0.000 px |
| La central cubre la escena y las seis fotos exteriores salen, con tres anchos y tamaños configurables | ✓ | 27 combinaciones; borde central: error máximo 0.068 px |
| El sticky permanece arriba con scroll real y las escalas siguen el desplazamiento en ambos sentidos | ✓ | sticky sticky; altura 3.000 pantallas; top 0.00 px; error escala 0.0050; relojes 0 |
| Ida y vuelta reconstruyen la misma geometría y el bucle cierra sin salto visible | ✓ | Desviación máxima 0.0000 px; capturas de inicio y cierre idénticas |
| loop=0 espera; los mensajes malformados se ignoran y los números fuera de rango se limitan | ✓ | Reloj ausente en reposo: true; escalas tras limitar: 3.125, 3.400, 4.000, 3.400, 4.000, 5.200, 5.800 |
| Movimiento reducido: sin recorrido largo ni zoom; solo el clic produce un fundido de opacidad | ✓ | Altura 1.000 pantallas; animaciones en reposo 0; fundido: opacity, opacity; opacidad final 1 |
| Modo capa: fondo transparente, rótulos ocultos y siete fotos presentes | ✓ | Fondos rgba(0, 0, 0, 0) / rgba(0, 0, 0, 0); fotos 7; imágenes cargadas true |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 6.03 s |
| Vídeo WebM < 600 KB | ✓ | 576 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 570 KB |
| Póster WebP < 80 KB | ✓ | 43 KB |

Pesos: loop.webm 576 KB · loop.mp4 570 KB · poster.webp 43 KB
Calidad de compresión: CRF 44 (WebM) y 30 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
