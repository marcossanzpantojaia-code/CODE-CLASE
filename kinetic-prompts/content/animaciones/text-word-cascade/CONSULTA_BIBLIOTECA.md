# Consulta de biblioteca · Cascada de palabras

## 1. Encargo

Añadir una pieza intermedia, sólida y adaptable a cualquier tema. Índice de conocimiento v0.32.0.

## 2. Necesidades y fichas

- knowledge/animations/TXT-001-splittext.md — procedimiento visual de partida.
- knowledge/accessibility/A11Y-001-reduced-motion.md — estado fijo y alternativa por fundido.

## 3. Aplicación

De TXT-001 se usan segmentación mínima, titular accesible y fragmentos decorativos. La secuencia se resuelve con WAAPI y segmentos de palabras, sin SplitText. La demo usa una composición y paleta propias, configurables. El efecto en modo capa se separa de la maqueta y de sus controles. A11Y-001 determina el reposo y el fundido voluntario.

## 4. Opciones descartadas

Canvas y WebGL añaden trabajo sin aportar una ventaja al efecto. Las muestras no requieren modelos ni medios descargados.

## 5. Verificaciones

HTML, CSS y Web Animations nativos. La pista `#reloj` comparte tiempo con las pistas visuales. Los colores se acotan a seis dígitos hexadecimales y las cifras al intervalo declarado.

## 6. Pruebas propias propuestas

Congela la secuencia después del primer desfase y compara el avance de al menos dos palabras. Comprueba el nombre accesible y la adaptación al cambiar el ancho. Comprobaciones escritas en `validar.mjs`, pendientes de Claude.

## 7. Propuestas para la biblioteca

Ninguna en este cambio.
