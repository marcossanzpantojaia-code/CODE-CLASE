# Validación de Vuelta al mundo en avión (scene-flight-globe)

Fecha: 2026-12-02 · Herramienta: scripts/validar-animacion.mjs (Playwright + Chromium) · Estado: **VALIDADO**

| Comprobación | Resultado | Detalle |
|---|---|---|
| Consola sin errores ni avisos a 1440 px | ✓ |  |
| Sin desborde horizontal a 1440 px | ✓ | 0 px |
| Consola sin errores ni avisos a 390 px | ✓ |  |
| Sin desborde horizontal a 390 px | ✓ | 0 px |
| Solo se animan transform y opacity | ✓ | propiedades: offset, easing, composite, opacity, computedOffset |
| kp:replay reinicia la animación | ✓ | mismo fotograma tras reiniciar |
| kp:params cambia «Fondo (océano y cielo)» | ✓ | base = "#00ff00" |
| kp:params cambia «Color de las rutas» | ✓ | color = "#00ff00" |
| kp:params cambia «Color de la tierra» | ✓ | land = "#00ff00" |
| kp:params cambia «Duración del viaje» | ✓ | duration = 60 |
| kp:params cambia «Ruta» | ✓ | route = "Atlántico" |
| kp:params cambia «Altura de la cámara» | ✓ | tilt = 35 |
| kp:params cambia «Titular de ejemplo» | ✓ | name = "El mundo, a una noche de distancia. prueba" |
| El bucle cierra en Madrid: el fotograma 0 y el último no se distinguen | ✓ | diferencia media 0.165 niveles |
| Cada tramo despega y aterriza en su ciudad: altura 0 en tierra, máxima a mitad de vuelo y avance 1 al llegar | ✓ | [{"k":0,"tierra":true,"pico":0.48,"llega":0.997},{"k":1,"tierra":true,"pico":0.48,"llega":0.997},{"k":2,"tierra":true,"pico":0.48,"llega":0.997},{"k":3,"tierra":true,"pico":0.48,"llega":0.997},{"k":4,"tierra":true,"pico":0.48,"llega":0.997}] |
| Cámara desfasada: se aleja hasta su punto más lejano antes de la mitad del vuelo y vuelve antes de aterrizar | ✓ | más lejos con el avión al 33 % del vuelo (5.878 frente a 4.453); al aterrizar 4.454 |
| El nombre de la ciudad es texto HTML y solo aparece mientras el avión está en tierra | ✓ | visible en 10 de 101 pasos; ciudades: Madrid, Nueva York, Ciudad de México, Tokio, Ciudad del Cabo |
| Seis llamadas por fotograma, sin texturas y tope de píxeles | ✓ | [{"width":390,"perFrame":6,"textures":0,"pixels":220616},{"width":1440,"perFrame":6,"textures":0,"pixels":769500}] |
| Cambiar de ruta reconstruye solo las rutas y conserva la tierra | ✓ | subidas nuevas: 1 (77760 bytes); ruta en el texto: Madrid · Nueva York · Ciudad de México |
| El titular es texto literal y los valores inválidos se ignoran | ✓ | {"text":"<Vuela & vuelve>","children":0,"ruta":"Madrid · Nueva York · Ciudad de México · Tokio · Ciudad del Cabo"} |
| Pérdida de contexto: respaldo estático y recuperación con dibujo | ✓ | {"lost":{"canvas":false,"fallback":true},"restored":true,"moving":true} |
| Al salir se liberan los cinco búferes y los cinco programas, y el dibujo se detiene | ✓ | {"buffer":5,"program":5,"draws":54,"drawsAfter":0} |
| Con movimiento reducido queda en pausa | ✓ | 0 animaciones en marcha tras 3 s |
| Con movimiento reducido ofrece «Reproducir» | ✓ |  |
| Con movimiento reducido, «Reproducir» usa un fundido | ✓ | offset, easing, composite, opacity, computedOffset |
| El prompt tiene las 9 secciones de la plantilla en orden | ✓ |  |
| Cada {{variable}} existe en params y cada parámetro sale en el prompt | ✓ |  |
| Vídeo WebM de 4–8 s | ✓ | 7.53 s |
| Vídeo WebM < 600 KB | ✓ | 542 KB |
| Vídeo MP4 (Safari) < 600 KB | ✓ | 555 KB |
| Póster WebP < 80 KB | ✓ | 63 KB |

Pesos: loop.webm 542 KB · loop.mp4 555 KB · poster.webp 63 KB
Calidad de compresión: dos pasadas a 589 kb/s (WebM) y CRF 33 (MP4).


Comprobado ejecutando la demo en Chromium. No comprobado aquí: Safari y Firefox (pendiente de prueba manual).

Avisos apartados (no salen de la demo): 1440 px: 4 avisos de rendimiento del driver de SwiftShader (GPU por software del entorno de pruebas).
