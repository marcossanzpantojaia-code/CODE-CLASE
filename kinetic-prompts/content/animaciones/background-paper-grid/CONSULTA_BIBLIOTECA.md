# Consulta de biblioteca · Cuadrícula de papel

## 1. Encargo

Añadir una pieza básica, sólida y adaptable a cualquier tema. Índice de conocimiento v0.32.0.

## 2. Necesidades y fichas

- knowledge/css/CSS-005-tarjeta-futurista-hud.md — procedimiento visual de partida.
- knowledge/accessibility/A11Y-001-reduced-motion.md — estado fijo y alternativa por fundido.

## 3. Aplicación

De CSS-005 se toma la separación entre planos decorativos y contenido. La cuadrícula de papel se construye con dos degradados lineales fijos y la luz se anima en un plano separado. La demo usa una composición y paleta propias, configurables. El efecto en modo capa se separa de la maqueta y de sus controles. A11Y-001 determina el reposo y el fundido voluntario.

## 4. Opciones descartadas

Canvas y WebGL añaden trabajo sin aportar una ventaja al efecto. Las muestras no requieren modelos ni medios descargados.

## 5. Verificaciones

HTML, CSS y Web Animations nativos. La pista `#reloj` comparte tiempo con las pistas visuales. Los colores se acotan a seis dígitos hexadecimales y las cifras al intervalo declarado.

## 6. Pruebas propias propuestas

A mitad de ciclo, confirma que aumentan escala y opacidad del halo sin cambiar el tamaño ni la posición de la cuadrícula. Compara el primer y el último fotograma. Comprobaciones escritas en `validar.mjs`, pendientes de Claude.

## 7. Propuestas para la biblioteca

Ninguna en este cambio.
