# Consulta de biblioteca · Botón con relleno radial

2026-11-30. Estado IMPLEMENTADO; revisión de Claude pendiente.

Índice consultado antes de las fichas:

- knowledge/interactions/BTN-001-botones-con-microinteraccion.md
- knowledge/ux/UX-001-duracion-y-easing.md
- knowledge/accessibility/A11Y-001-reduced-motion.md
- knowledge/accessibility/A11Y-003-contraste-y-tamano-de-objetivo.md

Un disco que nace en el punto de entrada y cubre las cuatro esquinas, con contraste calculado en la tinta activa. Adapta el principio de estados visuales de BTN-001 a un relleno propio: un disco estático cuyo radio es la distancia máxima desde el punto de entrada a las cuatro esquinas del botón, más 2 px. Colócalo bajo el contenido y anima su transform desde scale(0) hasta scale(1). No cambies width, height, background-position o clip-path por fotograma. Congela el origen durante cada entrada y mide el elemento real al entrar o redimensionar. Cruza las opacidades de dos copias visuales del texto sin mover su caja; mantén un único nombre accesible. La forma es [parámetro]. La geometría del relleno es desarrollo propio: BTN-001 no documenta este disco radial.

UX-001 orienta respuesta corta y ease-out. A11Y-001 determina neutral y fundido reducido. A11Y-003 orienta contraste y objetivos táctiles. El texto, la acción real y el sector proceden del cliente, no de la demo. No se copió código de las fuentes; no se modifican fichas ni piezas validadas. Motor y reloj son propios, copiados dentro de cada preview para ser autocontenida. Sin imágenes ni recursos externos; las comprobaciones no se ejecutaron.
