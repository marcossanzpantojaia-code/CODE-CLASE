# {{title}}

## 1. Objetivo visual

Láminas de cantos suaves que se ordenan en una espiral. Su torsión y separación dibujan una escultura en movimiento. Conserva un titular HTML y un objeto protagonista; usa el texto real del negocio, sin imponer el ejemplo ni un sector. Se incorpora solo si la persona elige 3D.

## 2. Stack

Revisa y reutiliza el proyecto. La demo usa WebGL 1 y JavaScript local, sin dependencias nuevas ni modelos descargados.
<!-- solo: nextjs -->
En Next.js App Router, aísla renderer y controles en un componente cliente; mantén el texto en HTML semántico y libera recursos al desmontar.
<!-- fin -->
<!-- solo: astro -->
En Astro, conserva el contenido HTML y monta un controlador local con limpieza en cada navegación.
<!-- fin -->
<!-- solo: html -->
En HTML, inicializa la escena con scripts locales y cancela listeners, observadores y render al salir.
<!-- fin -->

## 3. Estructura

Mira la estructura existente antes de integrar. Usa un contenedor aislado con texto HTML, canvas decorativo y respaldo SVG propio. Separa el titular del objeto; el texto no se pinta dentro del canvas. En modo capa, muestra solo el efecto sobre transparencia; en tarjeta, oculta el texto y centra la geometría.

## 4. Comportamiento paso a paso

Genera una sola caja redondeada de 2 304 vértices, 7 floats por vértice y 64 512 bytes. Reutilízala en {{count}} láminas de anchura {{width}}, altura total {{height}} y torsión {{twist}} grados. Distribuye sus centros en vertical, conservando separación incluso con 40 láminas y altura mínima. La desviación lateral periódica tiene amplitud {{amplitude}}. Usa una transformación por instancia y ANGLE_instanced_arrays si existe; si falta, dibuja cada lámina por separado dentro del mismo presupuesto. La luz y el acabado {{finish}} con rugosidad {{roughness}} son estilizados, sin afirmar que implementan PBR completo.

Alimenta toda la escena desde un solo reloj de opacity 0 → 1, animado con Web Animations durante {{duration}} s. La orientación inicial es {{pose}} grados; el encuadre es {{zoom}} ×. El ciclo vuelve exactamente a su fase inicial. Acepta kp:params y kp:replay; ?loop=0 espera. Ofrece Reproducir y Pausar/Continuar, pausa fuera de pantalla y con la pestaña oculta. No robes foco desde mensajes o el bucle.

## 5. Parámetros configurables

- Fondo de la escena: {{base}}.
- Color principal: {{color}}.
- Color secundario: {{secondary}}.
- Duración del ciclo: {{duration}} s.
- Encuadre: {{zoom}} ×.
- Orientación inicial: {{pose}} grados.
- Rugosidad: {{roughness}} (0 a 1).
- Acabado: {{finish}}.
- Número de láminas: {{count}} láminas.
- Anchura de las láminas: {{width}} unidades.
- Altura de la torre: {{height}} unidades.
- Torsión de la torre: {{twist}} grados.
- Separación lateral: {{amplitude}} unidades.
- Titular de ejemplo: {{name}}.

Valida tipos, números finitos, rangos, colores hexadecimales y opciones cerradas. Redondea la cantidad al entero. Actualiza texto mediante textContent, limitado a 64 caracteres; reduce su escala si supera 32. Modifica uniformes en cambios de color y forma; reasigna búferes solo cuando cambia la geometría o cantidad correspondiente.

## 6. Responsive

En escritorio, titular a la izquierda y objeto a la derecha. A 390 px, reserva la parte superior al texto y la inferior al volumen. Mantén las proporciones, adapta el tamaño a la dimensión menor y revisa parámetros extremos, titulares largos y zoom 200 %. El objeto no debe cubrir texto ni controles.

## 7. Accesibilidad

Con prefers-reduced-motion deja la fase quieta; solo un clic real en Reproducir permite un fundido de 320 ms sin giro. Botones de al menos 44 px, etiquetas y foco visible. Canvas decorativo, contenido y controles en HTML. Sin WebGL, explica que el respaldo es estático y deshabilita la reproducción que requiere GPU.

## 8. Rendimiento

Limita el canvas a 280 000 píxeles y al 85 % del tamaño CSS, sin multiplicarlo por DPR. Reutiliza programa y búferes. No recompiles shaders ni generes geometría por frame. Atiende pérdida y recuperación de contexto; al salir elimina shaders, programa y búferes, desconecta observadores y cancela reloj y RAF. Carga tarjetas solo cerca de pantalla y déjalas quietas hasta una petición explícita. No prometas 60 FPS sin medición en el dispositivo objetivo.

## 9. Criterios de validación

Mide el búfer y render reales, cambio de forma, cantidad dibujada, cierre del ciclo, presupuesto de píxeles, actualización de controles, texto literal y alternativa reducida. Las comprobaciones propias quedan escritas sin ejecutar. No se declara esta pieza validada; Claude debe revisar también móvil, Safari/Firefox, GPU real y parámetros extremos.
