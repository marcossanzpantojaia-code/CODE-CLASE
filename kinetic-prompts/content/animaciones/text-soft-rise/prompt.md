# Entrada suave del titular

> El titular entero aparece con un ascenso corto y un fundido.

## 1. Objetivo visual

El titular entero aparece con un ascenso corto y un fundido. Aplica el movimiento al contenido real de la web.

## 2. Stack

Usa HTML semántico, CSS y Web Animations API. Mantén el contenido legible antes de cargar JavaScript.

## 3. Estructura

Inspecciona el proyecto, encuentra el lugar previsto y reutiliza su estructura y tipografía. Mantén un solo h1 con el texto literal. Anima su caja completa; deja las líneas al flujo normal del idioma y del contenedor.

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

Entra el titular completo desde {{distance}} px por debajo y opacidad 0 hasta reposo y opacidad 1 en {{duration}} s. Usa cubic-bezier(0.33, 1, 0.68, 1). En la web montada termina ahí. En la muestra crea una meseta de lectura y funde a cero antes de reiniciar.

## 5. Parámetros configurables

- Color del titular: {{color}}.
- Fondo de la muestra: {{background}}.
- Titular: {{name}}.
- Duración de entrada: {{duration}} s.
- Altura del ascenso: {{distance}} px.
- Usa el fondo de muestra en la demo. En modo capa conserva el fondo de la web.

## 6. Responsive

Usa un tamaño fluido y permite saltos de línea naturales. En 390 px, ajusta el tamaño de titulares largos y deja partir palabras que excedan el ancho disponible.

## 7. Accesibilidad

Conserva el titular completo como encabezado semántico y usa el texto literal del cliente. Respeta prefers-reduced-motion con una composición fija. Ofrece «Reproducir» como fundido breve al pulsar. Conserva el foco en el control.

## 8. Rendimiento

Anima solo transform y opacity. Usa un tiempo común para congelar y repetir la composición. Suspende el movimiento fuera del viewport o con el documento oculto. Cancela pistas y listeners al liberar la vista.

## 9. Criterios de validación

- Congela el movimiento a mitad de la entrada y comprueba que el titular ha ascendido parcialmente. En capa, comprueba que sigue visible al terminar.
- Repite el mismo fotograma tras kp:replay y cambia parámetros sin recargar.
- Verifica el reposo reduced-motion, el fundido voluntario y la legibilidad a 390 y 1440 px.
