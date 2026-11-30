# Consulta de biblioteca · Obturador de diafragma

## 1. Encargo

Implementar una pieza adaptable para el constructor. Índice de conocimientos v0.32.0.

## 2. Necesidades y fichas

- knowledge/transitions/MASK-002-mascaras-svg-de-persianas-y-rejillas.md
- knowledge/transitions/PT-001-transiciones-de-pagina-paralelas.md
- knowledge/accessibility/A11Y-001-reduced-motion.md

## 3. Aplicación

MASK-002 recomienda una cobertura comprobable y solape. PT-001 sincroniza el cambio de escena en una fase protegida. A11Y-001 sustituye el giro por un fundido completo. Se escribió código propio, con recursos de muestra y parámetros independientes de un sector.

## 4. Alternativas descartadas

Se mantiene una versión sin librerías nuevas. La demo funciona con CSS y Web Animations en vez de añadir un motor de render.

## 5. Verificaciones

Se contrastaron las fichas con el contrato de Kinetic para modos de reproducción y mensajes. Los valores se validan y se aplican a la demo sin recargar.

## 6. Pruebas propuestas

- Congela en la mitad del cierre y mide las cuatro esquinas cubiertas.
- Verifica que la apertura gira en sentido inverso al cambiar la dirección.
- Lanza dos replays y recibe una señal kp:covered por ciclo sin duplicar el reloj.

Las comprobaciones de `validar.mjs` se han escrito para Claude sin ejecutar el validador.

## 7. Propuestas para la biblioteca

Ninguna en esta tanda.
