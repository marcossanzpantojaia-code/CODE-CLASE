# {{title}}

## 1. Objetivo visual

Haz crecer un círculo de color {{color}} desde el punto {{origin}} hasta tapar toda la pantalla. Cambia la página mientras está tapada y contrae el círculo para descubrir el destino. El recorrido completo dura {{duration}} s. Es una adaptación propia del principio de revelado de MASK-001 aplicada a una transición secuencial de páginas: no implementa el hero con logotipo ni copia código de su fuente.

## 2. Stack

Usa HTML, CSS y JavaScript nativo con Web Animations, sin dependencias nuevas. La forma circular y su posición son estáticas; anima solo transform. Una opacidad animada en `#reloj` permite derivar el progreso y congelar la demo. En movimiento reducido, usa solo opacity.

## 3. Estructura

Antes de escribir código, revisa el proyecto y su sistema de navegación. Integra esta capa en el layout común y utiliza una sola transición de página.

1. Crea una capa fija de pantalla completa, recortada por dentro, aria-hidden y sin capturar clics.
2. Dentro, coloca un disco con border-radius 50 %, fondo {{color}} y transform-origin central. Posiciónalo en {{origin}} y compensa su centro con translate(-50%, -50%).
3. Si nace en el centro, calcula el diámetro como la diagonal del viewport más 4 px de margen. Si nace en la esquina inferior izquierda, usa dos veces la diagonal más 4 px. Haz la medición al iniciar y en resize, sin animar width, height, top ni left.
<!-- solo: nextjs -->
4. **Next.js App Router:** aísla el controlador en un componente cliente del layout existente; coordina cobertura, navegación y destino listo con los mecanismos del proyecto. Limpia las animaciones y los listeners al desmontar.
<!-- fin -->
<!-- solo: astro -->
4. **Astro:** conserva los enlaces y el sistema de navegación del proyecto. La capa vive en el layout y se inicializa de nuevo solo cuando sea necesario, con limpieza antes del cambio de página.
<!-- fin -->
<!-- solo: html -->
4. **HTML:** conserva los href reales. Entre documentos, el destino debe empezar cubierto hasta estar listo; sin JavaScript la navegación sigue funcionando.
<!-- fin -->

## 4. Comportamiento paso a paso

1. Define un progreso q de 0 a 1 para la transición de {{duration}} s.
2. Amplía el disco desde scale(0) hasta scale(1) durante el primer 42 % del recorrido, con una interpolación suave.
3. Conserva scale(1) hasta q = 0,58. Dentro de esta meseta, muestra un fotograma cubierto y cambia la página. Si el destino tarda, mantén la cobertura hasta que esté listo.
4. Contrae el disco de scale(1) a scale(0) en el último 42 %. La forma mantiene su proporción, sin transformaciones distintas en cada eje.
5. Cancela la ejecución anterior al recibir otro replay. En resize, recalcula el diámetro conservando el progreso, sin acumular nodos.
6. La demo independiente alterna Inicio → Proyectos → Inicio: reposo de 0,8 s, transición de {{duration}} s, reposo de 1 s, segunda transición y reposo final de 1,8 s. El ciclo termina en el mismo estado en que empieza.
7. Respeta los mensajes kp:params y kp:replay y los tipos de sus valores. `?loop=0` espera sin autoplay. En `?modo=capa`, usa fondo transparente, oculta la maqueta y los controles y reproduce una sola transición por replay. Avisa a la página madre con `{type:"kp:covered"}` únicamente cuando el disco cubra toda el área, incluso si se ha saltado algún frame.

## 5. Parámetros configurables

- Color de la transición: {{color}}, hexadecimal de seis dígitos.
- Duración total: {{duration}} s, limitada entre 0,6 y 2 s.
- Punto de apertura: {{origin}}, centro o esquina inferior izquierda.

## 6. Responsive

Calcula la geometría con el tamaño real de la capa a 390 y 1440 px y tras cambiar la orientación. El círculo debe alcanzar las cuatro esquinas también en pantallas alargadas. Conserva el recorte dentro de la capa y evita desbordes horizontales. No sustituyas la geometría por una escala arbitraria enorme.

## 7. Accesibilidad

Con prefers-reduced-motion, evita la expansión circular y usa un fundido de color de 320 ms con una meseta opaca para el cambio. La demo independiente empieza quieta y ofrece «Reproducir»; el modo capa responde a la navegación con el mismo fundido. Cancela las animaciones al cambiar la preferencia del sistema. La capa es decorativa; el contenido saliente queda inerte. Solo mueve el foco al titular nuevo tras un clic real, nunca por el bucle ni por un replay automático. Mantén los enlaces funcionales sin JavaScript.

## 8. Rendimiento

Usa un único disco y no animes mask-size, clip-path, filtros, sombras ni propiedades de layout. No dejes will-change en una superficie ampliada de forma permanente. El RAF solo refleja la opacidad del reloj; detén el bucle y cancela la animación y los listeners al acabar o desmontar. Revisa rasterización y memoria en dispositivos reales.

## 9. Criterios de validación

Mide el radio efectivo frente a la distancia del origen a las cuatro esquinas, para ambos puntos de apertura y varios tamaños. Comprueba que el disco no se deforma, que desaparece al inicio y al final, que cada replay emite un único aviso mientras está cubierto y que el siguiente contenido no se descubre antes de estar listo. Revisa resize, orientación, repeticiones rápidas, tipos inválidos, teclado, reduced motion y cierre del ciclo. Son criterios pendientes de ejecución; conserva el estado IMPLEMENTADO hasta la revisión correspondiente.
