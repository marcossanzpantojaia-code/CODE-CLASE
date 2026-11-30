# Cascada de palabras

> Las palabras aparecen en secuencia con un ascenso corto y quedan alineadas al terminar.

## 1. Objetivo visual

Las palabras aparecen en secuencia con un ascenso corto y quedan alineadas al terminar. Aplica el movimiento al contenido real de la web.

## 2. Stack

Usa HTML semántico, CSS y Web Animations API. Mantén el contenido legible antes de cargar JavaScript.

## 3. Estructura

Inspecciona el proyecto, encuentra el lugar previsto y reutiliza su estructura y tipografía. Mantén un h1 con el nombre accesible de la frase completa. Construye pequeñas cajas por palabra con sus espacios originales y marca los fragmentos visuales como aria-hidden.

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

Cada palabra asciende desde 0,65 em hacia reposo mientras aparece en {{duration}} s. Separa comienzos {{stagger}} s y limita el índice de desfase a 11. En la web montada, realiza una sola entrada y deja el texto completo visible. En la muestra, añade meseta y una salida por opacidad compartida.

## 5. Parámetros configurables

- Color del titular: {{color}}.
- Fondo de la muestra: {{background}}.
- Titular: {{name}}.
- Duración por palabra: {{duration}} s.
- Desfase entre palabras: {{stagger}} s.
- Usa el fondo de muestra en la demo. En modo capa conserva el fondo de la web.

## 6. Responsive

Usa un tamaño fluido y permite saltos de línea naturales. En 390 px, ajusta el tamaño de titulares largos y deja partir palabras que excedan el ancho disponible.

## 7. Accesibilidad

Conserva el titular completo como encabezado semántico y usa el texto literal del cliente. Respeta prefers-reduced-motion con una composición fija. Ofrece «Reproducir» como fundido breve al pulsar. Conserva el foco en el control.

## 8. Rendimiento

Anima solo transform y opacity. Usa un tiempo común para congelar y repetir la composición. Suspende el movimiento fuera del viewport o con el documento oculto. Cancela pistas y listeners al liberar la vista.

## 9. Criterios de validación

- Congela la secuencia después del primer desfase y compara el avance de al menos dos palabras. Comprueba el nombre accesible y la adaptación al cambiar el ancho.
- Repite el mismo fotograma tras kp:replay y cambia parámetros sin recargar.
- Verifica el reposo reduced-motion, el fundido voluntario y la legibilidad a 390 y 1440 px.
