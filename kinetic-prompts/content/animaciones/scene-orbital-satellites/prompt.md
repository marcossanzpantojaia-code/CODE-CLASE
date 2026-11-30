# {{title}}

## 1. Objetivo visual

Un núcleo y pequeñas esferas que lo rodean en tres planos. Profundidad real y una cadencia tranquila. Usa los colores y el encuadre configurados. El titular de muestra se sustituye por el contenido real del negocio; no impongas una escultura o un sector a la web si no se elige expresamente.

## 2. Stack

Revisa el proyecto y reutiliza su estructura y controles. La demo usa WebGL 1, geometría local y JavaScript propio, sin modelos ni dependencias externas.
<!-- solo: nextjs -->
En Next.js App Router, aísla el canvas y sus controles en un componente cliente. Mantén el contenido semántico en HTML y libera el renderer al desmontar.
<!-- fin -->
<!-- solo: astro -->
En Astro, conserva el contenido en HTML y añade un controlador local a esta escena. Limpia reloj, listeners y recursos al navegar.
<!-- fin -->
<!-- solo: html -->
En HTML, inicializa la escena con un script local, sin variables globales compartidas con otras escenas. El canvas es decorativo.
<!-- fin -->

## 3. Estructura

Un contenedor aislado, contenido HTML, canvas con fondo transparente y respaldo SVG propio. El texto y los enlaces no se dibujan en el canvas. La cámara es fija; la geometría y sus instancias se mueven dentro de la escena. Mantén un espacio claro para el titular y el CTA, con los controles fuera del objeto.

## 4. Comportamiento paso a paso

Una esfera de 32 por 20 segmentos se reutiliza para el núcleo y los satélites. Los satélites se reparten entre tres planos inclinados. Su posición se calcula desde la fase del reloj, sin tiempo acumulado. El núcleo y cada esfera se proyectan en perspectiva y el depth buffer resuelve qué queda delante. Usa ANGLE_instanced_arrays para dibujar todas las instancias en una llamada cuando exista la extensión; si no existe, conserva la misma geometría y dibuja cada instancia por separado.

Un reloj de opacity de 0 a 1 durante {{duration}} segundos alimenta una única fase. La orientación inicial es {{pose}} grados y el encuadre {{zoom}} veces. La geometría cierra su movimiento con senos, cosenos y vueltas completas. El acabado {{finish}} y rugosidad {{roughness}} controlan la iluminación estilizada; no declares una simulación física completa. Reproducir ejecuta un ciclo y Pausar/Continuar conservan el progreso. Pausa fuera de pantalla y cuando la pestaña esté oculta.

## 5. Parámetros configurables

- Fondo de la escena: {{base}}.
- Color principal: {{color}}.
- Color secundario: {{secondary}}.
- Duración del ciclo: {{duration}} s.
- Encuadre: {{zoom}} ×.
- Orientación inicial: {{pose}} grados.
- Rugosidad: {{roughness}} (0 a 1).
- Acabado: {{finish}}.
- Número de satélites: {{count}} satélites.
- Radio de las órbitas: {{radius}} unidades.
- Tamaño de los satélites: {{size}} unidades.
- Inclinación de las órbitas: {{inclination}} grados.
- Titular de ejemplo: {{name}}.

Valida colores hexadecimales, números finitos, rangos y opciones cerradas. Limita el titular a 64 caracteres y redúcelo si necesita más espacio. Los cambios de forma reconstruyen solo la malla necesaria; el color y la luz actualizan uniformes. No descargues nuevos modelos al mover un control.

## 6. Responsive

Reserva una zona superior para texto y otra inferior para la escultura en móvil. En escritorio, separa texto a la izquierda y volumen a la derecha. Ajusta el objeto a la dimensión menor de su canvas y conserva sus proporciones. Revisa 390 y 1280 px, zoom al 200 % y parámetros extremos. No tapes palabras clave.

## 7. Accesibilidad

El contenido esencial está en HTML. Con prefers-reduced-motion, deja el encuadre quieto; un clic real en Reproducir permite un fundido de 320 ms, sin giro. No muevas el foco desde el reloj o desde mensajes de parámetros. Controles etiquetados, foco visible y contraste suficiente en todos los estados. Sin WebGL muestra el respaldo y explica que es una vista estática.

## 8. Rendimiento

Limita el canvas a 280 000 píxeles y al 85 % del tamaño CSS, sin multiplicar por DPR. Reutiliza el programa y los búferes; no recompiles shaders por fotograma ni al cambiar colores. Atiende pérdida y recuperación de contexto, cancela el reloj y requestAnimationFrame y elimina listeners, observadores, shaders y búferes al salir. Las instancias reutilizan la misma geometría; si no hay soporte de instancing, el máximo de piezas sigue acotado. En tarjetas carga solo las vistas cercanas y no reproduzcas todas automáticamente.

## 9. Criterios de validación

Mide render real, geometría, número de instancias y llamadas de dibujo, presupuesto de píxeles, cambio de imagen, cierre del ciclo, modo tarjeta/capa, actualización de controles y alternativa reducida. El validar.mjs propio queda escrito y sin ejecutar. No se declara calidad visual validada ni rendimiento garantizado en GPU real. Revisar móvil, Safari/Firefox, teclado y extremos antes de publicar.
