# Consulta de biblioteca · Luz de ventana

## 1. Encargo

Añadir una pieza básica, sólida y adaptable a cualquier tema. Índice de conocimiento v0.32.0.

## 2. Necesidades y fichas

- knowledge/fondos/FONDO-001-manchas-de-color-en-movimiento-css.md — procedimiento visual de partida.
- knowledge/accessibility/A11Y-001-reduced-motion.md — estado fijo y alternativa por fundido.

## 3. Aplicación

Se aplica el principio de FONDO-001 de desplazar un degradado fijo sin animar filtros. Tres franjas diagonales viven en un único plano. La demo usa una composición y paleta propias, configurables. El efecto en modo capa se separa de la maqueta y de sus controles. A11Y-001 determina el reposo y el fundido voluntario.

## 4. Opciones descartadas

Canvas y WebGL añaden trabajo sin aportar una ventaja al efecto. Las muestras no requieren modelos ni medios descargados.

## 5. Verificaciones

HTML, CSS y Web Animations nativos. La pista `#reloj` comparte tiempo con las pistas visuales. Los colores se acotan a seis dígitos hexadecimales y las cifras al intervalo declarado.

## 6. Pruebas propias propuestas

Mide el desplazamiento horizontal a mitad de ciclo y compara con el recorrido elegido. Revisa que el plano cubra el área del fondo incluso en el extremo. Comprobaciones escritas en `validar.mjs`, pendientes de Claude.

## 7. Propuestas para la biblioteca

Ninguna en este cambio.
