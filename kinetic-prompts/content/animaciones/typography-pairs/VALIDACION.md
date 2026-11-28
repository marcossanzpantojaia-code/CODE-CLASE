# Validación de Pareja de tipografías (typography-pairs)

Fecha: 2026-11-28 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, transform, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Pareja» | ✓ | pair = "Alegreya + Alegreya Sans" |
| kp:params cambia «Color del texto» | ✓ | textColor = "#00ff00" |
| kp:params cambia «Color de fondo» | ✓ | background = "#00ff00" |
| kp:params cambia «Color de acento» | ✓ | accent = "#00ff00" |
| kp:params cambia «Tamaño del titular» | ✓ | scale = 4.5 |
| Cada pareja carga sus dos fuentes, y estas tienen la ñ, los acentos y ¿ ¡ | ✓ | Libre Franklin ✓, Libre Baskerville ✓ · Alegreya ✓, Alegreya Sans ✓ · DM Serif Display ✓, DM Sans ✓ |
| Solo se descargan los archivos de la pareja elegida (3 a 1280 px, 2 en móvil sin cursiva) | ✓ | 1280 px: libre-franklin-latin-700-normal.woff2, libre-baskerville-latin-400-normal.woff2, libre-baskerville-latin-400-italic.woff2 · 390 px: libre-franklin-latin-700-normal.woff2, libre-baskerville-latin-400-normal.woff2 |
| Con «Fuentes del sistema» no se descarga ninguna fuente | ✓ | 0 descargas nuevas (antes, 3 de la pareja por defecto) · titular en system-ui |
| El bucle cierra sin salto: el primer fotograma y el del final son iguales | ✓ | fotograma 0 frente a fotograma 5 000 ms |
| El titular respeta el zoom: con el texto del navegador al 200 %, crece | ✓ | 56.9 px → 84.3 px |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 5.00 s |
| Vídeo WebM < 600 KB | ✓ | 234 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 193 KB |
| Póster WebP < 80 KB | ✓ | 33 KB |

Pesos: loop.webm 234 KB · loop.mp4 193 KB · poster.webp 33 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
