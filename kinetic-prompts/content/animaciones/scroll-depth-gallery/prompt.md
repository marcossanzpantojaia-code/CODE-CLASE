# Galería de planos

> Tres imágenes avanzan hacia un foco central con perspectiva, pausas de lectura y luz ambiental.

## 1. Objetivo visual

Tres imágenes avanzan hacia un foco central con perspectiva, pausas de lectura y luz ambiental. Conserva el movimiento y usa el contenido propio del proyecto.

## 2. Stack

Usa HTML semántico, CSS, JavaScript y Web Animations API. Aprovecha la versión de cada dependencia que ya tenga el proyecto.

## 3. Estructura

Inspecciona el proyecto antes de integrar esta pieza. Reutiliza tres imágenes y sus descripciones reales, aportadas por el cliente. Cada figura tiene imagen, título y pie. Usa un tramo de desplazamiento natural de 340svh, equivalente a 3,4 alturas de ventana, y una escena sticky. Deja la perspectiva en el contenedor y tres figuras en su mismo centro. Reserva la proporción de cada foto y permite editar el punto focal de cada recurso en el proyecto.

<!-- solo: nextjs -->
En Next.js App Router, renderiza el marcado y los recursos desde sus componentes existentes. Encapsula la animación interactiva en un componente cliente y limpia listeners y animaciones al desmontar.
<!-- fin -->
<!-- solo: astro -->
En Astro, reutiliza los componentes de contenido existentes y limita el script a la escena. Al navegar, reinicia las pistas sin acumular listeners.
<!-- fin -->
<!-- solo: html -->
En HTML, mantén el contenido en las páginas y conecta un módulo de animación. Verifica que la navegación nativa siga disponible cuando falte JavaScript.
<!-- fin -->

## 4. Comportamiento paso a paso

Normaliza el desplazamiento a p de 0 a 1. Mantén el primer plano hasta 13 %, avanza al segundo de 13 % a 38 %, mantén la meseta hasta 61 % y avanza al tercero de 61 % a 86 %. Al invertir el scroll, recorre las mismas posiciones. Para una distancia d al centro, usa Z = −180 × {{depth}} × |d| px y giro lateral −d × {{tilt}}°. Atenúa los otros planos y funde capas ambientales con opacidad. En demostración automática, ve del primer plano al tercero y vuelve en {{duration}} s. En la web real, sigue el desplazamiento y permite elegir un plano desde botones.

## 5. Parámetros configurables

- Fondo de la galería: {{base}}.
- Color de las líneas: {{color}}.
- Duración de la demo: {{duration}} s.
- Separación en profundidad: {{depth}} ×.
- Giro lateral: {{tilt}} °.
- Punto de interés horizontal: {{focusX}} %.
- Título de la galería: {{name}}.

## 6. Responsive

Prioriza el plano frontal en pantallas estrechas. Escala todo dentro del escenario y respeta el punto de interés sin deformar proporciones. Da a cada imagen alt descriptivo y un foco ajustable. En la demo, el punto de interés común es {{focusX}} %.

## 7. Accesibilidad

En movimiento reducido, quita el sticky, muestra las tres figuras en su orden natural y permite reproducir solo un fundido. Ofrece Vista en lista también con movimiento normal. Los accesos de teclado saltan a los tres encuadres.

## 8. Rendimiento

Transform y opacity para las figuras y luces. Un requestAnimationFrame agrupa los cambios de scroll. Solo tres imágenes, con tamaño adecuado. En la demo, carga los archivos elegidos localmente y libera sus URL al sustituirlos o salir.

## 9. Criterios de validación

- Observa los tres encuadres a progreso 0, 0,5 y 1. Comprueba que volver a 0,5 recupera la misma geometría.
- Mide que el plano activo queda en Z=0 y que los laterales mantienen Z negativo.
- En modo lista confirma que las tres imágenes conservan el orden y el texto.
- Verifica 390 y 1440 px, sin desbordes y con los controles accesibles.
- Comprueba la actualización de los parámetros, la repetición y el modo reducido.
