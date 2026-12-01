# Validación de Foto con velo (background-photo-scrim)

Fecha: 2026-12-01 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Fondo quieto: ninguna animación y el mismo fotograma con el tiempo | ✓ | 0 animaciones; fotograma idéntico a los 1,5 s |
| kp:params cambia «Color del velo» | ✓ | base = "#00ff00" |
| kp:params cambia «Fuerza del velo» | ✓ | strength = 90 |
| kp:params cambia «Dirección del velo» | ✓ | direction = "Desde abajo" |
| El texto se lee sobre la foto con el velo (p10: titular ≥ 3:1; texto y rótulos ≥ 4,5:1) en las tres direcciones y en 390 y 1440 px | ✓ | 1440 px «Desde la izquierda»: titular 13.78, texto 14.05, rótulos 14.05; 1440 px «Desde abajo»: titular 13.62, texto 13.47, rótulos 8.96; 1440 px «Por igual»: titular 12.50, texto 12.14, rótulos 12.11; 390 px «Desde la izquierda»: titular 14.30, texto 16.04, rótulos 9.59; 390 px «Desde abajo»: titular 14.30, texto 16.04, rótulos 9.59; 390 px «Por igual»: titular 10.22, texto 12.45, rótulos 12.37 |
| Con un velo claro el texto pasa a tinta oscura | ✓ | rgb(20, 22, 26) |
| La foto es decorativa, carga entera y pesa menos de 300 KB | ✓ | {"alt":"","hidden":"true","loaded":true,"fit":"cover"}; 162 KB |
| Modo capa: sin texto, página transparente y la foto con el velo en su capa | ✓ | {"html":"rgba(0, 0, 0, 0)","texto":"none","foto":true,"velo":true} |
| Con movimiento reducido no hay nada en marcha (fondo quieto) | ✓ | 0 animaciones en marcha tras 3 s |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Póster WebP < 80 KB (fondo quieto: sin vídeo) | ✓ | 73 KB |

Pesos: poster.webp 73 KB

Póster en WebP con calidad 64.

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
