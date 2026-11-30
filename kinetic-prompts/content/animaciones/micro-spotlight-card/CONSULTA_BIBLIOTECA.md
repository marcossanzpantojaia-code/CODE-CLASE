# Consulta de biblioteca · Tarjeta con foco de luz

2026-11-30. Estado IMPLEMENTADO; revisión de Claude pendiente.

Índice consultado antes de las fichas:

- knowledge/interactions/HOV-004-spotlight-tarjetas.md
- knowledge/ux/UX-001-duracion-y-easing.md
- knowledge/accessibility/A11Y-001-reduced-motion.md
- knowledge/accessibility/A11Y-003-contraste-y-tamano-de-objetivo.md

Una tarjeta con luz interior y borde que comparten coordenadas locales, conservando el texto por encima del efecto. Adapta HOV-004 a una tarjeta autónoma. Usa una superficie inset de 1 px y dos discos radiales predefinidos de radio [parámetro] px: uno detrás para el borde y otro debajo del texto para el interior. Ambos siguen la posición local del puntero mediante transform y su opacity depende del estado; la intensidad interior es [parámetro]. Agrupa pointermove en un único requestAnimationFrame y mide la caja actual después de scroll/resize. El texto va encima de la luz y su contraste se comprueba en la posición más luminosa. El título es [parámetro] y la descripción [parámetro]. La demo de una tarjeta no afirma haber medido una rejilla de 24 tarjetas.

UX-001 orienta respuesta corta y ease-out. A11Y-001 determina neutral y fundido reducido. A11Y-003 orienta contraste y objetivos táctiles. El texto, la acción real y el sector proceden del cliente, no de la demo. No se copió código de las fuentes; no se modifican fichas ni piezas validadas. Motor y reloj son propios, copiados dentro de cada preview para ser autocontenida. Sin imágenes ni recursos externos; las comprobaciones no se ejecutaron.
