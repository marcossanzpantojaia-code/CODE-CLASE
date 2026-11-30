# Consulta de biblioteca · Torre helicoidal

2026-11-30. IMPLEMENTADO; pendiente de Claude.

Se consulta KNOWLEDGE_INDEX antes de estas fichas:

- knowledge/threejs/INST-001-instancedmesh.md
- knowledge/threejs/CAM-003-camara-virtual-cinematografica.md
- knowledge/threejs/GL-006-webgl-gsap-scroll-una-sola-timeline.md
- knowledge/threejs/CFG-001-configurador-producto-r3f.md
- knowledge/threejs/PBR-001-materiales-pbr-color-y-tono.md
- knowledge/threejs/LIGHT-001-sombras-e-iluminacion-threejs.md
- knowledge/fondos/FONDO-003-olas-de-luz-shader-webgl.md
- knowledge/accessibility/A11Y-001-reduced-motion.md

INST-001 fundamenta una geometría compartida y el coste de vértices × instancias; se adapta a ANGLE_instanced_arrays, sin Three.js. La torre y sus transformaciones son diseño matemático propio. LIGHT-001 y PBR-001 orientan separación de volumen, luz y material; el shader es una aproximación estilizada sin sombras calculadas ni HDRI.

CAM-003 orienta el volumen real con cámara fija. GL-006 fundamenta un solo reloj, adaptado aquí a WAAPI. CFG-001 orienta el estado compartido entre formulario y renderer. FONDO-003 aporta presupuesto de píxeles, respaldo sin WebGL y limpieza de recursos. A11Y-001 determina estado quieto y fundido reducido tras clic.

Los shaders, geometría y SVG son propios. Se reutilizan por copia el HTML y reloj propios de la colección, manteniendo cada demo autocontenida. No se copió código de fuentes externas, no hay recursos remotos, modelos ni nuevas dependencias. No se modifican fichas técnicas ni piezas validadas. Las comprobaciones están propuestas, sin ejecutar.
