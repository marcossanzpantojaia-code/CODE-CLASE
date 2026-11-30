# Revelado editorial

> Una imagen se descubre bajo dos velos mientras la cámara se asienta y entra el titular.

## 1. Objetivo visual

Una imagen se descubre bajo dos velos mientras la cámara se asienta y entra el titular. Conserva el movimiento y usa el contenido propio del proyecto.

## 2. Stack

Usa HTML semántico, CSS, JavaScript y Web Animations API. Aprovecha la versión de cada dependencia que ya tenga el proyecto.

## 3. Estructura

Inspecciona el proyecto antes de integrar esta pieza. Integra la fotografía aportada por el cliente en un marco con overflow: clip y proporción 1,35. Encima coloca dos velos iguales al marco, un mate del color del fondo y una lámina de acento. El texto permanece en su propia caja semántica.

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

Con dirección {{direction}}, traslada los dos planos del 0 al −103 % en ese eje. El mate arranca a los 60 ms y termina al 86 % de {{duration}} s. La lámina de acento sale un poco después y termina al 100 %. La foto vuelve de escala {{zoom}} a 1. El titular entra a partir del 30 % con un ascenso breve y opacidad. Mantén al menos dos segundos de lectura en la demo. Para el proyecto real, ejecuta la entrada una vez y conserva el último fotograma.

## 5. Parámetros configurables

- Color del fondo: {{base}}.
- Color del borde: {{color}}.
- Duración del revelado: {{duration}} s.
- Escala inicial de la imagen: {{zoom}} ×.
- Punto de interés horizontal: {{focusX}} %.
- Dirección del revelado: {{direction}}.
- Titular de portada: {{name}}.

## 6. Responsive

En escritorio sitúa imagen y texto en dos columnas con la foto como elemento dominante. En móvil apílalos. Usa object-fit: cover con foco horizontal {{focusX}} % y texto legible sobre el fondo.

## 7. Accesibilidad

Mantén el encabezado como texto literal, descripción alternativa de la imagen y foco visible. Con movimiento reducido, presenta la foto completa y el titular quieto. Reproducir produce solo un fundido.

## 8. Rendimiento

Sincroniza las pistas de los velos, la cámara y el titular con un reloj WAAPI. Anima transform y opacity y detén la reproducción fuera de pantalla. Evita escalar imágenes por encima de su resolución efectiva.

## 9. Criterios de validación

- Congela a medio recorrido y compara las dos posiciones de velo y la escala de la imagen.
- Verifica que la dirección Horizontal cambia el eje de traslación.
- Al finalizar la reproducción única, la foto y el texto quedan visibles.
- Verifica 390 y 1440 px, sin desbordes y con los controles accesibles.
- Comprueba la actualización de los parámetros, la repetición y el modo reducido.
