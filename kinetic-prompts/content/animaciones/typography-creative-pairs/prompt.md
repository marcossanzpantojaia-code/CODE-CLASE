# {{title}}

## 1. Objetivo visual

Usa la pareja {{pair}} como dirección tipográfica de la web. La primera familia se reserva para los titulares y la segunda para los párrafos. Si ambas son Manrope, diferencia los papeles por peso y tamaño. El espécimen usa el titular «{{name}}», color de texto {{textColor}}, fondo {{background}} y acento {{accent}}. El texto real del negocio sustituye cualquier ejemplo.

## 2. Stack

Revisa el proyecto antes de añadir fuentes. Reutiliza su sistema de estilos y no instales una librería de animación para esta pieza.

<!-- solo: nextjs -->
En Next.js App Router, usa next/font o archivos WOFF2 locales con variables de familia en el layout. Carga solo la pareja elegida y limita la precarga a la fuente del titular visible al abrir. Aísla la reproducción interactiva en un componente cliente con limpieza.
<!-- fin -->
<!-- solo: astro -->
En Astro, integra archivos WOFF2 locales en sus estilos compartidos y define las variables en el layout. Hidrata únicamente los controles si necesitan JavaScript.
<!-- fin -->
<!-- solo: html -->
En HTML, usa declaraciones @font-face locales con font-display: swap y conserva las licencias OFL. Comparte las variables entre las páginas.
<!-- fin -->

## 3. Estructura

Mira primero el layout y los estilos existentes. Define --fuente-titulos, --fuente-texto y --peso-titulos, aplicados por función semántica. Usa Space Grotesk 700, Manrope 700 o Cormorant Garamond 600 o IBM Plex Mono 500 para los títulos según {{pair}}, y Manrope 400 para los párrafos. Conserva sus archivos de licencia. Integra una etiqueta corta, titular {{name}}, texto de apoyo y una muestra de números y signos, sin añadir secciones ajenas al negocio.

## 4. Comportamiento paso a paso

El contenido empieza completo. La muestra puede cerrar un ciclo de {{duration}} segundos: reposo hasta el 55 %, salida por opacity entre 55 y 68 %, entrada por opacity y translateY entre 68 y 90 %, y reposo hasta terminar. El fotograma inicial y final son iguales. Anima solo transform y opacity; no animes font-family, tamaño ni espaciado. Un reloj de opacidad con Web Animations proporciona el progreso. Reproducir reinicia una vez; Pausar y Continuar controlan el reloj. En una web real, evita el bucle decorativo si distrae de la lectura.

## 5. Parámetros configurables

- Pareja: {{pair}}.
- Titular de muestra: {{name}}.
- Texto: {{textColor}}; fondo: {{background}}; acento: {{accent}}.
- Escala del titular: {{scale}} veces el cuerpo.
- Duración del ciclo: {{duration}} segundos.

Valida las parejas con una lista cerrada, colores con formato hexadecimal y números dentro de sus límites. Limita el titular de muestra a 80 caracteres. Si se incrusta en un constructor, el texto personalizado del usuario tiene prioridad sobre esta muestra.

## 6. Responsive

Usa rem combinados con unidades del contenedor y límites accesibles; la escala {{scale}} determina el tamaño máximo. No recortes el texto para encajarlo. Permite saltos en palabras largas y limita la medida de los párrafos. Revisa 390 y 1280 px y zoom al 200 % con contenido real en español.

## 7. Accesibilidad

Con prefers-reduced-motion, deja la muestra quieta; un clic real en Reproducir permite solo un fundido de 320 ms, sin traslación. No desplaces el foco durante ciclos ni mensajes externos. Mantén texto semántico, controles accesibles y contraste de al menos 4,5:1 para el texto normal sobre el fondo real. No insertes texto mediante innerHTML.

## 8. Rendimiento

Sirve WOFF2 locales con font-display: swap y descarga únicamente las familias y pesos usados. Los cinco archivos de todas las opciones suman 79 444 bytes, pero una sola pareja utiliza uno o dos archivos de esos pesos. No precargues todas las variantes. Cancela reloj y requestAnimationFrame al desmontar; elimina los listeners. No cambies estado de React por fotograma.

## 9. Criterios de validación

Comprueba la familia y peso calculados, carga efectiva de archivos, texto español, carga por pareja, ausencia de desborde, cierre del bucle, pausa, parámetros en caliente, modo capa y el fundido reducido. Las comprobaciones de validar.mjs están escritas y sin ejecutar: no se declara esta pieza validada. Revisa además la calidad visual, los glifos reales y el zoom en navegadores y dispositivos reales antes de publicarla.
