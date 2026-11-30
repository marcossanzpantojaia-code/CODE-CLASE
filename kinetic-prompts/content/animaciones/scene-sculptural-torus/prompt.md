# {{title}}

## 1. Objetivo visual

Un anillo con volumen real gira con reflejos metálicos estilizados; puedes cambiar color, grosor, deformación y rugosidad. La composición es configurable y su contenido de muestra no impone un sector al negocio. Adapta los textos al proyecto real.

## 2. Stack

Mira el framework y los recursos que ya utiliza el proyecto. No instales dependencias para este efecto.

<!-- solo: nextjs -->
En Next.js App Router, mantén el contenido semántico en su estructura normal y aísla el controlador de movimiento en un componente cliente con limpieza al desmontar.
<!-- fin -->
<!-- solo: astro -->
En Astro, conserva el contenido estático y añade un script local limitado a esta escena y sus controles. Limpia sus recursos al navegar.
<!-- fin -->
<!-- solo: html -->
En HTML, usa un módulo o un controlador local por escena, sin variables globales del negocio ni dependencias remotas.
<!-- fin -->

## 3. Estructura

Revisa primero el layout existente. El fondo o canvas es decorativo, con aria-hidden y sin capturar el puntero. El titular y los enlaces reales permanecen en HTML. Separa la escena, el contenido y los controles; no introduzcas textos, imágenes o secciones de ejemplo como contenido obligatorio de la web.

## 4. Comportamiento paso a paso

Genera un toro tridimensional deformado con 80 segmentos alrededor y 24 en su sección. Calcula posiciones y normales con la misma geometría, y dibuja 11 520 vértices mediante TRIANGLES. El shader de vértices rota el objeto con una fase periódica única y proyección en perspectiva; el shader de fragmentos combina luz difusa, reflejos especulares y borde. La rugosidad controla la amplitud de los brillos. Es un material metálico estilizado: no declares que es PBR físico ni que usa HDRI. Mantén el texto en HTML separado.

El tiempo sale de un reloj de opacidad con Web Animations, de 0 a 1 lineal en {{duration}} segundos. Un único requestAnimationFrame lee ese progreso y actualiza la escena. Reproducir lanza un ciclo; Pausar y Continuar controlan el reloj. Fuera de pantalla o con la pestaña oculta se pausa y conserva el progreso. No cambies el foco durante un ciclo o un mensaje externo.

## 5. Parámetros configurables

- Fondo de la escena: {{base}}.
- Color del anillo: {{color}}.
- Duración del giro: {{duration}} s.
- Grosor del anillo: {{thickness}} unidades.
- Rugosidad: {{roughness}} (0 a 1).
- Deformación: {{warp}} (0 a 1).
- Titular de ejemplo: {{name}}.

Valida tipos, colores hexadecimales y límites antes de aplicar cambios. Las opciones actualizan la escena sin recargar. Si existe un titular de muestra, se inserta como texto, nunca como HTML, y se limita a 64 caracteres.

## 6. Responsive

Usa contenedores fluidos y medidas en rem para los textos. Ajusta el encuadre a móvil sin tapar las palabras clave. Revisa 390 y 1280 px, y zoom al 200 %. Reserva espacio para el contenido y evita desborde horizontal de la página.

## 7. Accesibilidad

Con prefers-reduced-motion, muestra un encuadre estático. Solo un clic real en Reproducir permite un fundido de 320 ms en la escena, sin giro o barrido. Mantén pausa accesible, foco visible y contraste suficiente sobre el fondo real durante todo el ciclo. Sin JavaScript el texto y la composición de respaldo deben seguir visibles.

## 8. Rendimiento

No uses librerías, modelos ni imágenes externas. Limita el búfer a 260 000 píxeles y al 80 % del tamaño CSS. Compila y enlaza al preparar la escena; conserva programa y búfer entre fotogramas. Solo reconstruye la geometría al cambiar grosor o deformación. Atiende webglcontextlost y webglcontextrestored, conserva un respaldo SVG propio y elimina shaders, programa y búfer al abandonar la escena. Este presupuesto no equivale a medir rendimiento en GPU real.

Cancela reloj, fundidos y requestAnimationFrame al desmontar y elimina listeners y observadores. No ejecutes dos bucles de render para la misma escena. No uses tiempo acumulado por fotograma.

## 9. Criterios de validación

Mide el cambio real de transformaciones o del render entre estados, cierre del bucle, presupuesto de capas o búfer, parámetros inválidos, modo capa, pausa y alternativa reducida. Las comprobaciones de validar.mjs están escritas, sin ejecutar. No se declara validación visual ni de rendimiento. Claude debe revisarlas y completar móvil real, navegadores alternativos y contraste antes de publicar.
