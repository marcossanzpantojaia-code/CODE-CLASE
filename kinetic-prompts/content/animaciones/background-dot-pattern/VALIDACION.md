# Validación de Trama de puntos (background-dot-pattern)

Fecha: 2026-12-01 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Fondo quieto: ninguna animación y el mismo fotograma con el tiempo | ✓ | 0 animaciones; fotograma idéntico a los 1,5 s |
| kp:params cambia «Color del fondo» | ✓ | base = "#00ff00" |
| kp:params cambia «Color de los puntos» | ✓ | color = "#00ff00" |
| kp:params cambia «Separación» | ✓ | spacing = 48 |
| kp:params cambia «Tamaño del punto» | ✓ | dot = 4 |
| El texto de muestra se lee a 4,5:1 en el peor punto y cambia de tinta con un fondo claro | ✓ | por defecto 15.65:1; con fondo claro 16.45:1 y tinta rgb(20, 22, 26) |
| Modo capa: sin texto, página transparente y el fondo pintado en su capa | ✓ | {"html":"rgba(0, 0, 0, 0)","texto":"none","fondo":"rgb(242, 238, 230)"} |
| La separación de la trama es la elegida | ✓ | 40px 40px |
| Con movimiento reducido no hay nada en marcha (fondo quieto) | ✓ | 0 animaciones en marcha tras 3 s |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Póster WebP < 80 KB (fondo quieto: sin vídeo) | ✓ | 49 KB |

Pesos: poster.webp 49 KB


Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
