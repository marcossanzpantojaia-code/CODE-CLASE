# {{title}}

## 1. Objetivo visual

Un foco acompaña al puntero sobre una tarjeta e ilumina su borde. El contenido y la acción se pueden sustituir por los de cualquier proyecto. Aplica el efecto elegido a botones, enlaces o tarjetas que correspondan a la idea real del cliente. Sustituye la maqueta, los textos y la paleta por los del proyecto; no añadas una sección ni una temática por haber elegido la animación.

## 2. Stack

Revisa y reutiliza el proyecto. La demo usa CSS y Web Animations con JavaScript local, sin dependencias.
<!-- solo: nextjs -->
En Next.js App Router, aísla los eventos y Web Animations en un componente cliente; recibe textos y colores como props y limpia al desmontar.
<!-- fin -->
<!-- solo: astro -->
En Astro, conserva el HTML semántico y monta un controlador local que se limpie al navegar.
<!-- fin -->
<!-- solo: html -->
En HTML, inicializa cada instancia por su contenedor, sin IDs globales compartidos entre controles, y limpia listeners al salir.
<!-- fin -->

## 3. Estructura

Mira la estructura, los tokens y el comportamiento existente antes de integrar. Para navegación usa un a con href real; para acciones, un button de tipo adecuado. Conserva formularios, navegación y validación existentes. La demo usa un botón que solo anuncia que se ha activado una muestra: no envía, compra, reserva ni confirma nada. El titular de ejemplo es {{name}} y el texto de acción {{label}}; reemplázalos por el contenido real cuando se conozca. Nunca dibujes el texto dentro de una imagen ni lo insertes como HTML.

## 4. Comportamiento paso a paso

Adapta HOV-004 a una tarjeta autónoma. Usa una superficie inset de 1 px y dos discos radiales predefinidos de radio {{radius}} px: uno detrás para el borde y otro debajo del texto para el interior. Ambos siguen la posición local del puntero mediante transform y su opacity depende del estado; la intensidad interior es {{intensity}}. Agrupa pointermove en un único requestAnimationFrame y mide la caja actual después de scroll/resize. El texto va encima de la luz y su contraste se comprueba en la posición más luminosa. El título es {{cardTitle}} y la descripción {{description}}. La demo de una tarjeta no afirma haber medido una rejilla de 24 tarjetas.

Reduce la intensidad efectiva de la luz cuando sea necesario para mantener al menos 4,5:1 en los fondos compuestos medidos bajo el texto. La respuesta visual dura {{duration}} s con ease-out y sin desplazar el layout. Un único RAF agrupa las escrituras del puntero. La entrada real interrumpe la demostración automática; pointerleave devuelve a neutral salvo que el control conserve foco. El seguimiento se limita a hover:hover y pointer:fine, omitiéndose para touch. El foco de teclado muestra un estado central y un outline visible; Enter/Espacio conservan la acción nativa. No captures el puntero ni interceptes enlaces reales para mantener una animación.

La demostración tiene un reloj de opacity de 0 a 1 con Web Animations durante 6 s, sin simular clics ni cambiar foco. Acepta kp:params y kp:replay; ?loop=0 espera. Reproducir lanza una muestra repetible y Pausar/Continuar conserva fase. El reloj se pausa fuera de pantalla o en pestaña oculta. Modo capa muestra solo el control sobre transparencia.

## 5. Parámetros configurables

- Fondo de la muestra: {{base}}.
- Superficie del elemento: {{surface}}.
- Color del efecto: {{color}}.
- Texto de la muestra: {{ink}}.
- Titular de la muestra: {{name}}.
- Texto de la acción: {{label}}.
- Tiempo de respuesta: {{duration}} s.
- Título de la tarjeta: {{cardTitle}}.
- Descripción de la tarjeta: {{description}}.
- Radio del foco: {{radius}} px CSS.
- Intensidad de la luz: {{intensity}} (0 a 1).

Valida colores hexadecimales, números finitos, rangos y opciones cerradas. Limita titular y título de tarjeta a 64 caracteres, acción a 40 y descripción a 140. Usa textContent. Elige automáticamente tinta clara u oscura para la superficie y el relleno según su contraste; comprueba además los colores de texto/fondo del cliente. No impongas el ejemplo si la IA ya dispone de contenidos concretos.

## 6. Responsive

Adapta el control al ancho disponible, permite envolver etiquetas largas y conserva objetivo de al menos 44 px. En móvil no dependas de hover y no captures scroll. La demo tiene encuadre compacto a poca altura, sin el titular decorativo. Revisa 390/1440 px, zoom 200 %, textos largos y extremos de parámetros sin recortes.

## 7. Accesibilidad

El efecto es decorativo y la acción sigue siendo nativa. No dupliques nombres accesibles ni dependas del color o del brillo para comunicar foco/estado. Con prefers-reduced-motion queda quieto: teclado y tacto conservan la acción, y Reproducir solo permite un fundido de 320 ms. No anuncies las vueltas automáticas; anuncia resultados de acciones solo tras la respuesta real y sin afirmar éxito antes de tiempo. No uses aria-pressed para una acción que no sea conmutador.

## 8. Rendimiento

Anima solo transform y opacity. Calcula geometría al entrar o redimensionar, no cambies tamaños por frame. Reutiliza y cancela animaciones antes de sustituirlas; usa un RAF como máximo para cada lote de puntero. Pausa la muestra fuera de pantalla y limpia reloj, RAF, observadores y listeners al desmontar. Revisa el coste si se repite en muchas tarjetas; esta demo no garantiza FPS.

## 9. Criterios de validación

Mide transformaciones, opacidades, cobertura o límites geométricos, estabilidad de la caja pulsable, nombres accesibles, activación por teclado, contraste, salida/reentrada, tamaños y movimiento reducido. Las comprobaciones propias quedan escritas sin ejecutar; la pieza sigue IMPLEMENTADO y pendiente de Claude. El efecto no debe alterar el resultado real de ninguna acción del cliente.

