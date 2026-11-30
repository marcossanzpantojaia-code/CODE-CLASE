# Consulta de biblioteca · Tipografías con carácter

Fecha: 2026-11-30. Estado IMPLEMENTADO; revisión de Claude pendiente.

Se consultó knowledge/KNOWLEDGE_INDEX.md antes de las fichas. No se alteraron las fichas ni la pieza typography-pairs ya validada. Se aplica la skill kp-crear-animacion y la disciplina de tokens a la integración en el editor.

| Necesidad | Ficha | Decisión | Archivos |
|---|---|---|---|
| Más voces tipográficas con un papel fijo | TYPE-003 · knowledge/frontend/TYPE-003-parejas-tipograficas.md | Cuatro estilos nuevos; títulos expresivos con Manrope sobria, y Manrope sola como opción sin mezcla. Las parejas nuevas son una propuesta propia, no las cuatro ya medidas en la ficha. | item.json, prompt.md, preview/fuentes/fuentes.css |
| Carga y escala legibles | TYPE-001 · knowledge/frontend/TYPE-001-tipografia-web.md | WOFF2 local, pesos limitados, swap, rem más unidades del contenedor y texto español. | preview/index.html, preview/fuentes/ |
| Alternativa al movimiento | A11Y-001 · knowledge/accessibility/A11Y-001-reduced-motion.md | Estado estático con preferencia reducida y botón real con fundido, reloj pausado y limpieza. | preview/index.html, validar.mjs |

Las fichas recogen documentación o evidencia previa; las combinaciones nuevas no heredan la validación de la pieza original. Los tips trasladan sus criterios en lenguaje llano. No se copió código de demos o fuentes. Las fuentes binarias se redistribuyen sin modificar y con OFL-1.1, como se documenta en preview/fuentes/RECURSOS.md y ORIGEN.json.

Las fichas de las cuatro familias en Fontsource se leyeron el 2026-11-30. Sus metadatos npm y licencias de la versión 5.3.0 se consultaron antes de descargar los cinco WOFF2. No se instaló ningún paquete ni se añadieron dependencias. Las medidas de validar.mjs quedan propuestas, sin ejecutar. Revisar glifos, contraste dinámico, móvil real y zoom antes de publicar.
