# Validación de Foto con velo (background-photo-scrim)

Fecha: 2026-12-01 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Fondo quieto: ninguna animación y el mismo fotograma con el tiempo | ✓ | 0 animaciones; fotograma idéntico a los 1,5 s |
| kp:params cambia «Foto de ejemplo» | ✓ | photo = "Águila" |
| kp:params cambia «Color del velo» | ✓ | base = "#00ff00" |
| kp:params cambia «Fuerza del velo» | ✓ | strength = 90 |
| kp:params cambia «Dirección del velo» | ✓ | direction = "Desde abajo" |
| El texto se lee sobre las dos fotos con el velo (p10: titular ≥ 3:1; texto y rótulos ≥ 4,5:1) en las tres direcciones y en 390 y 1440 px | ✓ | 1440 px Leopardo «Desde la izquierda»: titular 13.78, texto 14.05, rótulos 14.05; 1440 px Leopardo «Desde abajo»: titular 13.62, texto 13.47, rótulos 10.78; 1440 px Leopardo «Por igual»: titular 12.50, texto 12.14, rótulos 12.11; 1440 px Águila «Desde la izquierda»: titular 11.61, texto 13.79, rótulos 14.43; 1440 px Águila «Desde abajo»: titular 12.12, texto 15.15, rótulos 6.05; 1440 px Águila «Por igual»: titular 9.93, texto 11.99, rótulos 8.58; 390 px Leopardo «Desde la izquierda»: titular 14.30, texto 16.04, rótulos 11.61; 390 px Leopardo «Desde abajo»: titular 14.30, texto 16.04, rótulos 11.61; 390 px Leopardo «Por igual»: titular 10.22, texto 12.45, rótulos 12.37; 390 px Águila «Desde la izquierda»: titular 15.36, texto 15.31, rótulos 6.92; 390 px Águila «Desde abajo»: titular 15.36, texto 15.31, rótulos 6.92; 390 px Águila «Por igual»: titular 11.88, texto 11.11, rótulos 7.74 |
| Con un velo claro el texto pasa a tinta oscura | ✓ | rgb(20, 22, 26) |
| Las fotos son decorativas, cargan enteras, pesan menos de 300 KB y se ve solo la elegida | ✓ | {"alt":true,"hidden":"true","loaded":true,"visible":["Águila"],"fit":"cover"}; leopardo.webp 162 KB, aguila.webp 92 KB |
| Modo capa: sin texto, página transparente y la foto con el velo en su capa | ✓ | {"html":"rgba(0, 0, 0, 0)","texto":"none","foto":true,"velo":true} |
| Con movimiento reducido no hay nada en marcha (fondo quieto) | ✓ | 0 animaciones en marcha tras 3 s |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Póster WebP < 80 KB (fondo quieto: sin vídeo) | ✓ | 80 KB |

Pesos: poster.webp 80 KB

Póster en WebP con calidad 72.

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
