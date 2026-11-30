# Consulta de biblioteca · Revelado editorial

## 1. Encargo

Implementar una pieza adaptable para el constructor. Índice de conocimientos v0.32.0.

## 2. Necesidades y fichas

- knowledge/animations/EDIT-001-edicion-de-transiciones-de-motion-design-a-la-web.md
- knowledge/threejs/CAM-003-camara-virtual-cinematografica.md
- knowledge/accessibility/A11Y-001-reduced-motion.md

## 3. Aplicación

EDIT-001 aporta la idea de elemento guía y secundarios desfasados. CAM-003 distingue un zoom pequeño de una cámara que muestra más caras. A11Y-001 mantiene el encuadre final en reducido. Se escribió código propio, con recursos de muestra y parámetros independientes de un sector.

## 4. Alternativas descartadas

Se mantiene una versión sin librerías nuevas. La demo funciona con CSS y Web Animations en vez de añadir un motor de render.

## 5. Verificaciones

Se contrastaron las fichas con el contrato de Kinetic para modos de reproducción y mensajes. Los valores se validan y se aplican a la demo sin recargar.

## 6. Pruebas propuestas

- Congela a medio recorrido y compara las dos posiciones de velo y la escala de la imagen.
- Verifica que la dirección Horizontal cambia el eje de traslación.
- Al finalizar la reproducción única, la foto y el texto quedan visibles.

Las comprobaciones de `validar.mjs` se han escrito para Claude sin ejecutar el validador.

## 7. Propuestas para la biblioteca

Ninguna en esta tanda.
