# Cuadrícula de papel

> Una cuadrícula plana de papel con un resplandor suave que respira.

## 1. Objetivo visual

Una cuadrícula plana de papel con un resplandor suave que respira. Aplica el movimiento al contenido real de la web.

## 2. Stack

Usa HTML semántico, CSS y Web Animations API. Mantén el contenido legible antes de cargar JavaScript.

## 3. Estructura

Inspecciona el proyecto, encuentra el lugar previsto y reutiliza su estructura y tipografía. Una capa con dos degradados lineales cruzados dibuja el papel cuadriculado. Separa el halo radial de la cuadrícula para que respiren independientemente.

<!-- solo: nextjs -->
En Next.js con App Router, conserva el contenido en la página de servidor y aísla el controlador de la animación en un componente cliente. Cancela las animaciones al desmontar.
<!-- fin -->
<!-- solo: astro -->
En Astro, implementa el marcado en el componente y conecta un script con sus propios elementos. Limpia las animaciones al navegar si el proyecto usa routing cliente.
<!-- fin -->
<!-- solo: html -->
En HTML, conecta un script con defer o type="module" al elemento existente. Reutiliza el mismo módulo en las páginas que lo necesiten.
<!-- fin -->

## 4. Comportamiento paso a paso

Define un ciclo de {{duration}} s con los estados 0 %, 50 % y 100 %. En 0 y 100 %, el halo está a escala 1 y opacidad 0,45. En 50 %, alcanza escala 1,15 y opacidad 0,85. Mantén la trama inmóvil durante todo el ciclo.

## 5. Parámetros configurables

- Color del papel: {{base}}.
- Tinta de la cuadrícula: {{color}}.
- Tamaño de celda: {{cell}} px.
- Duración del ciclo: {{duration}} s.
- Trata el papel o la superficie como fondo de la sección, con el contenido de la página por delante.

## 6. Responsive

Recorta el desborde dentro del fondo y conserva la cobertura en 390 y 1440 px. Deja margen suficiente para las capas durante la fase más desplazada.

## 7. Accesibilidad

Marca las capas decorativas con aria-hidden y comprueba el contraste de texto incluso en el punto de mayor intensidad. Respeta prefers-reduced-motion con una composición fija. Ofrece «Reproducir» como fundido breve al pulsar. Conserva el foco en el control.

## 8. Rendimiento

Anima solo transform y opacity. Usa un tiempo común para congelar y repetir la composición. Suspende el movimiento fuera del viewport o con el documento oculto. Cancela pistas y listeners al liberar la vista.

## 9. Criterios de validación

- A mitad de ciclo, confirma que aumentan escala y opacidad del halo sin cambiar el tamaño ni la posición de la cuadrícula. Compara el primer y el último fotograma.
- Repite el mismo fotograma tras kp:replay y cambia parámetros sin recargar.
- Verifica el reposo reduced-motion, el fundido voluntario y la legibilidad a 390 y 1440 px.
