# Validación de Botón con relleno radial (micro-radial-fill)

Fecha: 2026-11-30 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Fondo de la muestra» | ✓ | base = "#00ff00" |
| kp:params cambia «Superficie del elemento» | ✓ | surface = "#00ff00" |
| kp:params cambia «Color del efecto» | ✓ | color = "#00ff00" |
| kp:params cambia «Texto de la muestra» | ✓ | ink = "#00ff00" |
| kp:params cambia «Titular de la muestra» | ✓ | name = "Cada detalle cuenta. prueba" |
| kp:params cambia «Texto de la acción» | ✓ | label = "Descubrir prueba" |
| kp:params cambia «Tiempo de respuesta» | ✓ | duration = 0.4 |
| kp:params cambia «Forma del botón» | ✓ | shape = "Rectangular" |
| La muestra cambia el render y cierra sobre el estado inicial sin activar acciones | ✓ | {"idle":0,"changed":true,"closed":true,"announcement":""} |
| La geometría propia cumple cobertura, seguimiento o límites de profundidad | ✓ | {"r":260.953,"scale":1,"needed":258.95796728040636} |
| El teclado activa el botón nativo sin navegación ni confirmación ficticia | ✓ | {"role":"BUTTON","type":"button","first":"Muestra activada: «Descubrir». Sin acciones externas.","second":"Muestra activada: «Descubrir». Sin acciones externas.","url":"http://127.0.0.1:38397/index.html?loop=0"} |
| Los textos configurados son literales y el nombre accesible no se duplica | ✓ | {"title":"<Tu idea & tú>","children":0,"labels":["Ver <opción> & seguir","Ver <opción> & seguir"],"accessible":"Ver <opción> & seguir"} |
| A 390 px y en miniatura mantiene ancho y objetivo de al menos 44 px con etiqueta larga | ✓ | [{"width":390,"targetWidth":310,"targetHeight":120,"elementWidth":310},{"width":390,"targetWidth":310,"targetHeight":120,"elementWidth":310}] |
| El movimiento reducido no gira ni desplaza el control y solo ofrece fundido | ✓ | {"idle":0,"sameGeometry":true,"clock":0,"opacity":0.2} |
| Las tintas calculadas mantienen contraste en las superficies medidas | ✓ | {"rest":7.455177810447525,"active":21,"light":7.455177810447525} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 6.00 s |
| Vídeo WebM < 600 KB | ✓ | 62 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 52 KB |
| Póster WebP < 80 KB | ✓ | 17 KB |

Pesos: loop.webm 62 KB · loop.mp4 52 KB · poster.webp 17 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
