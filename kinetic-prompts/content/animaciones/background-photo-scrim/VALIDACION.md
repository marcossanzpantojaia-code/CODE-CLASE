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
| El texto se lee sobre las dos fotos con el velo (p10: titular ≥ 3:1; texto y rótulos ≥ 4,5:1) en las tres direcciones y en 390 y 1440 px | ✓ | 1440 px Leopardo «Desde la izquierda»: titular 13.78, texto 14.05, rótulos 14.05; 1440 px Leopardo «Desde abajo»: titular 13.62, texto 13.47, rótulos 14.15; 1440 px Leopardo «Por igual»: titular 12.50, texto 12.14, rótulos 12.11; 1440 px Águila «Desde la izquierda»: titular 11.61, texto 14.18, rótulos 15.79; 1440 px Águila «Desde abajo»: titular 12.25, texto 15.13, rótulos 10.02; 1440 px Águila «Por igual»: titular 9.93, texto 12.40, rótulos 8.57; 1440 px Montaña «Desde la izquierda»: titular 8.29, texto 12.41, rótulos 15.37; 1440 px Montaña «Desde abajo»: titular 11.08, texto 19.10, rótulos 7.73; 1440 px Montaña «Por igual»: titular 7.39, texto 10.66, rótulos 6.15; 1440 px Playa «Desde la izquierda»: titular 8.69, texto 14.17, rótulos 14.37; 1440 px Playa «Desde abajo»: titular 13.74, texto 14.30, rótulos 10.03; 1440 px Playa «Por igual»: titular 6.61, texto 12.30, rótulos 8.70; 1440 px Salón «Desde la izquierda»: titular 9.15, texto 12.37, rótulos 14.05; 1440 px Salón «Desde abajo»: titular 12.11, texto 13.50, rótulos 8.05; 1440 px Salón «Por igual»: titular 7.68, texto 10.38, rótulos 6.67; 1440 px Ciudad «Desde la izquierda»: titular 8.27, texto 8.88, rótulos 9.20; 1440 px Ciudad «Desde abajo»: titular 7.91, texto 9.36, rótulos 7.23; 1440 px Ciudad «Por igual»: titular 6.36, texto 6.17, rótulos 5.82; 1440 px Cocina «Desde la izquierda»: titular 19.38, texto 19.37, rótulos 19.41; 1440 px Cocina «Desde abajo»: titular 19.33, texto 19.37, rótulos 19.44; 1440 px Cocina «Por igual»: titular 19.38, texto 19.44, rótulos 19.48; 1440 px Spa «Desde la izquierda»: titular 8.52, texto 10.42, rótulos 12.77; 1440 px Spa «Desde abajo»: titular 10.12, texto 12.40, rótulos 12.02; 1440 px Spa «Por igual»: titular 7.76, texto 8.59, rótulos 10.18; 390 px Leopardo «Desde la izquierda»: titular 14.30, texto 16.04, rótulos 14.72; 390 px Leopardo «Desde abajo»: titular 14.30, texto 16.04, rótulos 14.72; 390 px Leopardo «Por igual»: titular 10.22, texto 12.45, rótulos 12.37; 390 px Águila «Desde la izquierda»: titular 14.76, texto 14.94, rótulos 10.92; 390 px Águila «Desde abajo»: titular 14.76, texto 14.94, rótulos 10.92; 390 px Águila «Por igual»: titular 10.91, texto 10.48, rótulos 7.65; 390 px Montaña «Desde la izquierda»: titular 16.31, texto 19.00, rótulos 10.45; 390 px Montaña «Desde abajo»: titular 16.31, texto 19.00, rótulos 10.45; 390 px Montaña «Por igual»: titular 13.45, texto 18.65, rótulos 6.53; 390 px Playa «Desde la izquierda»: titular 16.33, texto 18.86, rótulos 14.10; 390 px Playa «Desde abajo»: titular 16.33, texto 18.86, rótulos 14.10; 390 px Playa «Por igual»: titular 13.69, texto 18.49, rótulos 10.90; 390 px Salón «Desde la izquierda»: titular 15.44, texto 16.31, rótulos 10.81; 390 px Salón «Desde abajo»: titular 15.44, texto 16.31, rótulos 10.81; 390 px Salón «Por igual»: titular 12.09, texto 12.96, rótulos 7.32; 390 px Ciudad «Desde la izquierda»: titular 11.11, texto 11.99, rótulos 8.25; 390 px Ciudad «Desde abajo»: titular 11.11, texto 11.99, rótulos 8.25; 390 px Ciudad «Por igual»: titular 6.27, texto 6.43, rótulos 5.47; 390 px Cocina «Desde la izquierda»: titular 10.87, texto 11.56, rótulos 12.23; 390 px Cocina «Desde abajo»: titular 10.87, texto 11.56, rótulos 12.23; 390 px Cocina «Por igual»: titular 5.99, texto 5.99, rótulos 5.81; 390 px Spa «Desde la izquierda»: titular 19.35, texto 17.76, rótulos 10.79; 390 px Spa «Desde abajo»: titular 19.35, texto 17.76, rótulos 10.79; 390 px Spa «Por igual»: titular 19.45, texto 15.73, rótulos 7.04 |
| Con un velo claro el texto pasa a tinta oscura | ✓ | rgb(20, 22, 26) |
| Las fotos son decorativas, cargan enteras, pesan menos de 300 KB y se ve solo la elegida | ✓ | {"alt":true,"hidden":"true","loaded":true,"visible":["Spa"],"fit":"cover"}; leopardo.webp 162 KB, aguila.webp 92 KB, montana.webp 157 KB, playa.webp 147 KB, salon.webp 96 KB, ciudad.webp 82 KB, cocina.webp 78 KB, spa.webp 124 KB |
| Modo capa: sin texto, página transparente y la foto con el velo en su capa | ✓ | {"html":"rgba(0, 0, 0, 0)","texto":"none","foto":true,"velo":true} |
| Con movimiento reducido no hay nada en marcha (fondo quieto) | ✓ | 0 animaciones en marcha tras 3 s |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Póster WebP < 80 KB (fondo quieto: sin vídeo) | ✓ | 77 KB |

Pesos: poster.webp 77 KB

Póster en WebP con calidad 72.

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
