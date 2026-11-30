# Consulta de biblioteca · Órbitas de satélites

Fecha: 2026-11-30. Estado IMPLEMENTADO; revisión de Claude pendiente.

Índice consultado antes de las fichas. Fichas leídas:
- knowledge/threejs/INST-001-instancedmesh.md
- knowledge/threejs/CAM-003-camara-virtual-cinematografica.md
- knowledge/threejs/GL-006-webgl-gsap-scroll-una-sola-timeline.md
- knowledge/threejs/CFG-001-configurador-producto-r3f.md
- knowledge/fondos/FONDO-003-olas-de-luz-shader-webgl.md
- knowledge/accessibility/A11Y-001-reduced-motion.md

Decisiones: CAM-003 distingue una superficie o volumen real de una imagen que se gira; GL-006 se adapta al reloj único WAAPI, sin GSAP. CFG-001 orienta el estado compartido entre controles y renderer. FONDO-003 aporta presupuesto, respaldo y contexto perdido. A11Y-001 orienta el estado quieto y el fundido reducido. PBR-001/LIGHT-001, cuando están citadas, orientan el papel de luces y acabado, sin heredar una simulación física o un render probado.

Una esfera de 32 por 20 segmentos se reutiliza para el núcleo y los satélites. Los satélites se reparten entre tres planos inclinados. Su posición se calcula desde la fase del reloj, sin tiempo acumulado. El núcleo y cada esfera se proyectan en perspectiva y el depth buffer resuelve qué queda delante. Usa ANGLE_instanced_arrays para dibujar todas las instancias en una llamada cuando exista la extensión; si no existe, conserva la misma geometría y dibuja cada instancia por separado.

En las escenas con instancias, INST-001 fundamenta reutilizar geometría y reducir llamadas. Se adapta a WebGL 1 y ANGLE_instanced_arrays, no se usa THREE.InstancedMesh. Documentación primaria adicional leída el 2026-11-30: https://developer.mozilla.org/en-US/docs/Web/API/ANGLE_instanced_arrays y https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/drawArrays . Se conserva una ruta de llamadas individuales si no hay extensión.

Archivos: item.json y prompt.md describen los controles; preview/index.html compone la escena y define su configuración; preview/escena.js implementa malla, shaders, instancias y limpieza; preview/reloj.js implementa el reloj y pausa. Las copias del motor y reloj son código propio reutilizado entre las nuevas demos, para que cada carpeta siga siendo autocontenida. El respaldo SVG es propio; no hay recursos externos ni librerías descargadas. No se copió código de las fuentes ni se alteraron fichas o piezas validadas. Las comprobaciones propias siguen sin ejecutar.
