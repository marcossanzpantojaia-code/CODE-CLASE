# Consulta de biblioteca · Botón con profundidad 3D

2026-11-30. Estado IMPLEMENTADO; revisión de Claude pendiente.

Índice consultado antes de las fichas:

- knowledge/interactions/BTN-001-botones-con-microinteraccion.md
- knowledge/ux/UX-001-duracion-y-easing.md
- knowledge/accessibility/A11Y-001-reduced-motion.md
- knowledge/accessibility/A11Y-003-contraste-y-tamano-de-objetivo.md

Una caja pulsable estable y capas visuales con inclinación acotada y retorno corto. Adapta la inclinación de BTN-001 con una zona pulsable inmóvil y una superficie visual en perspective(700px). Normaliza las coordenadas del puntero a −1…1 y acota rotateX/rotateY a [parámetro] grados. Eleva la capa frontal y la flecha con translateZ hasta [parámetro] px, sin alterar la caja pulsable ni desplazar otros elementos. Usa transform-style: preserve-3d dentro del visual. Mide el control sin transformar para evitar realimentación del puntero. Al salir, vuelve al estado neutral con ease-out, sin rebote prolongado. No implementes confeti ni simules confirmaciones de servidor.

UX-001 orienta respuesta corta y ease-out. A11Y-001 determina neutral y fundido reducido. A11Y-003 orienta contraste y objetivos táctiles. El texto, la acción real y el sector proceden del cliente, no de la demo. No se copió código de las fuentes; no se modifican fichas ni piezas validadas. Motor y reloj son propios, copiados dentro de cada preview para ser autocontenida. Sin imágenes ni recursos externos; las comprobaciones no se ejecutaron.
