# Validación de Logotipo que se abre (hero-logo-mask)

Fecha: 2026-11-28 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Color alrededor del logotipo» | ✓ | background = "#00ff00" |
| kp:params cambia «Color de acento (marca y titular)» | ✓ | accent = "#00ff00" |
| kp:params cambia «Tamaño inicial del logotipo» | ✓ | startScale = 60 |
| kp:params cambia «Recorrido de scroll» | ✓ | distance = 500 |
| Es reversible: al volver, el mismo punto del recorrido se ve igual (≤ 0,5 % de píxeles) | ✓ | peor caso 0.000 % (p = 0,3, 0,55 y 0,8) |
| Al principio la foto llena la pantalla y al final se ve el logotipo: foto dentro del grano y color fuera | ✓ | color de la capa al principio 0.20 % · al final, fuera color y dentro foto |
| Solo se escala la capa: el dibujo de la máscara no cambia durante el recorrido | ✓ | escala 15.37 → 1.31 · máscara igual |
| Con scroll real, el estado sigue al scroll (a mitad, el logotipo está a medio encoger) | ✓ | escala 2.52 |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 5.83 s |
| Vídeo WebM < 600 KB | ✓ | 460 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 504 KB |
| Póster WebP < 80 KB | ✓ | 23 KB |

Pesos: loop.webm 460 KB · loop.mp4 504 KB · poster.webp 23 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
