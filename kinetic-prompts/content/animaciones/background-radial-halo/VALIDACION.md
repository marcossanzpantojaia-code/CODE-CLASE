# Validación de Halo de luz (background-radial-halo)

Fecha: 2026-12-01 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Fondo quieto: ninguna animación y el mismo fotograma con el tiempo | ✓ | 0 animaciones; fotograma idéntico a los 1,5 s |
| kp:params cambia «Color del fondo» | ✓ | base = "#00ff00" |
| kp:params cambia «Color de la luz» | ✓ | color = "#00ff00" |
| kp:params cambia «Posición de la luz» | ✓ | position = "Arriba" |
| kp:params cambia «Tamaño de la luz» | ✓ | size = 120 |
| El texto de muestra se lee a 4,5:1 en el peor punto y cambia de tinta con un fondo claro | ✓ | por defecto 4.54:1; con fondo claro 14.13:1 y tinta rgb(20, 22, 26) |
| Modo capa: sin texto, página transparente y el fondo pintado en su capa | ✓ | {"html":"rgba(0, 0, 0, 0)","texto":"none","fondo":"rgb(14, 16, 20)"} |
| La luz va en la posición elegida | ✓ | radial-gradient(75% 75% at 80% 10% in oklab, rgb(109, 93, 25 → radial-gradient(75% 75% at 15% 90% in oklab, rgb(109, 93, 25 |
| Con movimiento reducido no hay nada en marcha (fondo quieto) | ✓ | 0 animaciones en marcha tras 3 s |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Póster WebP < 80 KB (fondo quieto: sin vídeo) | ✓ | 16 KB |

Pesos: poster.webp 16 KB


Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
