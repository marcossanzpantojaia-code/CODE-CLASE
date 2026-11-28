# Validación de Producto fijo, entorno que cambia (object-transition-fixed-product)

Fecha: 2026-11-28 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color de la primera sección» | ✓ | background = "#00ff00" |
| kp:params cambia «Velo sobre la foto» | ✓ | veilColor = "#00ff00" |
| kp:params cambia «Color de marca (etiqueta y última sección)» | ✓ | panelColor = "#00ff00" |
| kp:params cambia «Acercamiento del producto» | ✓ | dolly = 12 |
| kp:params cambia «Recorrido de scroll» | ✓ | distance = 600 |
| Es reversible: al volver, el mismo punto del recorrido se ve igual (≤ 0,5 % de píxeles) | ✓ | peor caso 0.000 % de píxeles distintos (p = 0,27, 0,5 y 0,7) |
| El producto no se mueve: su centro queda en el mismo sitio (±1 px) en todo el recorrido | ✓ | deriva máxima 0.00 px en 5 puntos del recorrido |
| El titular enhebrado se lee: la parte delantera tapa ≤ 15 % de la tinta de cada línea (1280 y 390 px) | ✓ | tinta tapada por línea · 1280 px: 0.0 % y 11.9 % · 390 px: 0.0 % y 0.0 % |
| La copia clara coincide al píxel con el titular (±0,5 px), también con el acercamiento máximo | ✓ | desajuste máximo 0.203 px |
| El primer plano no tapa más del 10 % del producto en ningún momento | ✓ | peor caso 2.7 % del producto (por cajas, cota superior) |
| Con scroll real, el estado sigue al scroll (a mitad, la foto del acto 2 cubre la pantalla) | ✓ | panel a 0.0 px · círculo a escala 0.000 |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 6.53 s |
| Vídeo WebM < 600 KB | ✓ | 478 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 445 KB |
| Póster WebP < 80 KB | ✓ | 63 KB |

Pesos: loop.webm 478 KB · loop.mp4 445 KB · poster.webp 63 KB
Calidad de compresión: CRF 38 (WebM) y 30 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
