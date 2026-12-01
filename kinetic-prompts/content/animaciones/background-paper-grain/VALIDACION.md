# Validación de Papel con grano (background-paper-grain)

Fecha: 2026-12-01 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Fondo quieto: ninguna animación y el mismo fotograma con el tiempo | ✓ | 0 animaciones; fotograma idéntico a los 1,5 s |
| kp:params cambia «Color del papel» | ✓ | base = "#00ff00" |
| kp:params cambia «Intensidad del grano» | ✓ | grain = 20 |
| kp:params cambia «Tamaño del grano» | ✓ | texture = "Fino" |
| El texto de muestra se lee a 4,5:1 en el peor punto y cambia de tinta con un fondo claro | ✓ | por defecto 14.46:1; con fondo claro 16.45:1 y tinta rgb(20, 22, 26) |
| Modo capa: sin texto, página transparente y el fondo pintado en su capa | ✓ | {"html":"rgba(0, 0, 0, 0)","texto":"none","fondo":"rgb(236, 229, 216)"} |
| El grano es una tesela de ruido que encaja (stitch) con la intensidad elegida | ✓ | {"opacity":"0.18","stitch":true,"noise":true,"size":"200px 200px"} |
| Con movimiento reducido no hay nada en marcha (fondo quieto) | ✓ | 0 animaciones en marcha tras 3 s |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Póster WebP < 80 KB (fondo quieto: sin vídeo) | ✓ | 56 KB |

Pesos: poster.webp 56 KB


Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
