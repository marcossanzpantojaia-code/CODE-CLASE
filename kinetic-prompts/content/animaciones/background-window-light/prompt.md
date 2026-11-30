# Luz de ventana

> Tres franjas de luz inclinadas cruzan lentamente una superficie cálida.

## 1. Objetivo visual

Tres franjas de luz inclinadas cruzan lentamente una superficie cálida. Aplica el movimiento al contenido real de la web.

## 2. Stack

Usa HTML semántico, CSS y Web Animations API. Mantén el contenido legible antes de cargar JavaScript.

## 3. Estructura

Inspecciona el proyecto, encuentra el lugar previsto y reutiliza su estructura y tipografía. Sobre el color de la superficie, coloca un plano sobredimensionado con un degradado lineal diagonal y tres franjas de bordes suaves. El texto vive por encima en su propia capa.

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

En {{duration}} s, traslada el plano en horizontal de 0 a {{distance}} px y de vuelta a 0, con aceleración suave por tramo. Las tres franjas conservan su separación y su intensidad relativa.

## 5. Parámetros configurables

- Color de la superficie: {{base}}.
- Color de la luz: {{color}}.
- Recorrido de la luz: {{distance}} px.
- Duración del ciclo: {{duration}} s.
- Trata el papel o la superficie como fondo de la sección, con el contenido de la página por delante.

## 6. Responsive

Recorta el desborde dentro del fondo y conserva la cobertura en 390 y 1440 px. Deja margen suficiente para las capas durante la fase más desplazada.

## 7. Accesibilidad

Marca las capas decorativas con aria-hidden y comprueba el contraste de texto incluso en el punto de mayor intensidad. Respeta prefers-reduced-motion con una composición fija. Ofrece «Reproducir» como fundido breve al pulsar. Conserva el foco en el control.

## 8. Rendimiento

Anima solo transform y opacity. Usa un tiempo común para congelar y repetir la composición. Suspende el movimiento fuera del viewport o con el documento oculto. Cancela pistas y listeners al liberar la vista.

## 9. Criterios de validación

- Mide el desplazamiento horizontal a mitad de ciclo y compara con el recorrido elegido. Revisa que el plano cubra el área del fondo incluso en el extremo.
- Repite el mismo fotograma tras kp:replay y cambia parámetros sin recargar.
- Verifica el reposo reduced-motion, el fundido voluntario y la legibilidad a 390 y 1440 px.
