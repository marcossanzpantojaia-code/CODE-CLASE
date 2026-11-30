# Validación de Tarjeta con foco de luz (micro-spotlight-card)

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
| kp:params cambia «Título de la tarjeta» | ✓ | cardTitle = "Tu siguiente paso prueba" |
| kp:params cambia «Descripción de la tarjeta» | ✓ | description = "Un espacio para presentar lo que haces. prueba" |
| kp:params cambia «Radio del foco» | ✓ | radius = 240 |
| kp:params cambia «Intensidad de la luz» | ✓ | intensity = 0.5 |
| La muestra cambia el render y cierra sobre el estado inicial sin activar acciones | ✓ | {"idle":0,"changed":true,"closed":true,"announcement":""} |
| La geometría propia cumple cobertura, seguimiento o límites de profundidad | ✓ | {"x":357,"y":208,"expectedX":357,"expectedY":208,"same":0,"opacity":0.3} |
| El teclado activa el botón nativo sin navegación ni confirmación ficticia | ✓ | {"role":"BUTTON","type":"button","first":"Muestra activada: «Descubrir». Sin acciones externas.","second":"Muestra activada: «Descubrir». Sin acciones externas.","url":"http://127.0.0.1:38155/index.html?loop=0"} |
| Los textos configurados son literales y el nombre accesible no se duplica | ✓ | {"title":"<Tu idea & tú>","children":0,"labels":["Ver <opción> & seguir"],"accessible":"Proyecto propio. Ver <opción> & seguir"} |
| A 390 px y en miniatura mantiene ancho y objetivo de al menos 44 px con etiqueta larga | ✓ | [{"width":390,"targetWidth":350,"targetHeight":253.390625,"elementWidth":350},{"width":390,"targetWidth":358,"targetHeight":120,"elementWidth":358}] |
| El movimiento reducido no gira ni desplaza el control y solo ofrece fundido | ✓ | {"idle":0,"sameGeometry":true,"clock":0,"opacity":0.2} |
| Las tintas calculadas mantienen contraste en las superficies medidas | ✓ | {"rest":7.455177810447525,"active":21,"light":4.603718235756566} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 6.00 s |
| Vídeo WebM < 600 KB | ✓ | 76 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 69 KB |
| Póster WebP < 80 KB | ✓ | 21 KB |

Pesos: loop.webm 76 KB · loop.mp4 69 KB · poster.webp 21 KB
Calidad de compresión: CRF 38 (WebM) y 27 (MP4).

Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).
