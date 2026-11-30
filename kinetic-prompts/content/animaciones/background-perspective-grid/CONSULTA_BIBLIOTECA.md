# Consulta de biblioteca · Horizonte infinito

Fecha: 2026-11-30. Estado IMPLEMENTADO, pendiente de Claude.

Se consultó primero knowledge/KNOWLEDGE_INDEX.md. Fichas leídas para esta pieza:

- knowledge/css/CSS-005-tarjeta-futurista-hud.md
- knowledge/threejs/CAM-003-camara-virtual-cinematografica.md
- knowledge/accessibility/A11Y-001-reduced-motion.md

CSS-005 recomienda trasladar la capa de líneas en lugar de repintar background-position. CAM-003 ayuda a distinguir un plano con perspectiva CSS de una escena 3D con órbita real. La composición de horizonte y el periodo de una celda son adaptación propia, no una demo ya medida por la biblioteca.

Las decisiones se aplican en preview/index.html, preview/reloj.js, item.json y prompt.md. A11Y-001 orienta el estado quieto y el fundido reducido tras clic real. El controlador propio usa reloj de opacidad, pausa fuera de pantalla y limpieza. No se copia código de las fuentes ni de piezas validadas, y no se alteran las fichas existentes.

No hay imágenes, modelos, fuentes o librerías descargadas. Los degradados, geometría, shaders y respaldo se generan con código propio. Las medidas de validar.mjs están propuestas y sin ejecutar. Las evidencias previas de las fichas no validan estas adaptaciones.
