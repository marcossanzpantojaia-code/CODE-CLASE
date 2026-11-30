# Consulta de biblioteca · Galería de planos

## 1. Encargo

Implementar una pieza adaptable para el constructor. Índice de conocimientos v0.32.0.

## 2. Necesidades y fichas

- knowledge/threejs/CAM-003-camara-virtual-cinematografica.md
- knowledge/animations/MOT-001-gramatica-de-escena-por-scroll.md
- knowledge/accessibility/A11Y-001-reduced-motion.md

## 3. Aplicación

CAM-003 orienta hacia un prototipo 2,5D con imágenes planas y desplazamiento de cámara limitado. MOT-001 define estados reversibles, mesetas y transición única. A11Y-001 da el recorrido en lista con las mismas tres imágenes. Se escribió código propio, con recursos de muestra y parámetros independientes de un sector.

## 4. Alternativas descartadas

Se mantiene una versión sin librerías nuevas. La demo funciona con CSS y Web Animations en vez de añadir un motor de render.

## 5. Verificaciones

Se contrastaron las fichas con el contrato de Kinetic para modos de reproducción y mensajes. Los valores se validan y se aplican a la demo sin recargar.

## 6. Pruebas propuestas

- Observa los tres encuadres a progreso 0, 0,5 y 1. Comprueba que volver a 0,5 recupera la misma geometría.
- Mide que el plano activo queda en Z=0 y que los laterales mantienen Z negativo.
- En modo lista confirma que las tres imágenes conservan el orden y el texto.

Las comprobaciones de `validar.mjs` se han escrito para Claude sin ejecutar el validador.

## 7. Propuestas para la biblioteca

Ninguna en esta tanda.
