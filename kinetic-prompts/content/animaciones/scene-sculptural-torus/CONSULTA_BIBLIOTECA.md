# Consulta de biblioteca · Anillo escultórico 3D

Fecha: 2026-11-30. Estado IMPLEMENTADO, pendiente de Claude.

Se consultó primero knowledge/KNOWLEDGE_INDEX.md. Fichas leídas para esta pieza:

- knowledge/fondos/FONDO-003-olas-de-luz-shader-webgl.md
- knowledge/threejs/CAM-003-camara-virtual-cinematografica.md
- knowledge/threejs/GL-006-webgl-gsap-scroll-una-sola-timeline.md
- knowledge/threejs/PBR-001-materiales-pbr-color-y-tono.md
- knowledge/animations/DEPTH-001-capas-sandwich-tipografia-objeto.md
- knowledge/accessibility/A11Y-001-reduced-motion.md

FONDO-003 fundamenta el WebGL sin dependencias, presupuesto del búfer, respaldo y pérdida de contexto. CAM-003 exige distinguir volumen y órbita de una imagen 2,5D; aquí hay geometría real y cámara fija con giro del objeto. GL-006 se adapta a un único reloj WAAPI, sin GSAP. PBR-001 orienta los papeles de iluminación y rugosidad, pero el shader propio no implementa un material físico completo. DEPTH-001 orienta la separación entre texto y objeto; los solapes no se han medido. La matemática del toro y los shaders se escribieron desde cero.

Las decisiones se aplican en preview/index.html, preview/reloj.js, item.json y prompt.md. A11Y-001 orienta el estado quieto y el fundido reducido tras clic real. El controlador propio usa reloj de opacidad, pausa fuera de pantalla y limpieza. No se copia código de las fuentes ni de piezas validadas, y no se alteran las fichas existentes.

No hay imágenes, modelos, fuentes o librerías descargadas. Los degradados, geometría, shaders y respaldo se generan con código propio. Las medidas de validar.mjs están propuestas y sin ejecutar. Las evidencias previas de las fichas no validan estas adaptaciones.
Consulta adicional: MDN WebGL best practices, https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices, leída el 2026-11-30 para presupuesto, precisión y ciclo de vida. El intento de consultar el artículo de funciones de distancia de Iñigo Quílez no pudo leerse; no se usa ni se atribuye código a esa fuente. La implementación final es una malla de triángulos, no ray marching.

