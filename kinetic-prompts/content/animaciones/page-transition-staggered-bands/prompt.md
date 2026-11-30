# {{title}}

## 1. Objetivo visual

Cubre el cambio de página con {{bands}} bandas horizontales de color {{color}}. Hazlas entrar {{direction}}, con un pequeño desfase de arriba abajo; cuando todas tapen la pantalla, cambia el contenido y continúa cada recorrido hasta el lado opuesto. La transición completa dura {{duration}} s. Es una adaptación propia de la cobertura por tiras de MASK-002, usando traslación en lugar de máscaras que crecen desde el centro.

## 2. Stack

Usa HTML, CSS y JavaScript nativo con Web Animations, sin dependencias nuevas. Anima solo transform y opacity. Deriva el progreso de la opacidad de un elemento reloj con Web Animations; RAF lee ese progreso, sin sumar tiempos ni usar Date.now. Con movimiento reducido, usa solo un fundido.

## 3. Estructura

Primero inspecciona el layout, las rutas y el sistema de navegación existente. Reutiliza su coordinación de carga y una sola capa de transición.

1. Crea una cobertura fija con inset 0, overflow hidden, pointer-events none y aria-hidden. Dentro coloca {{bands}} rectángulos horizontales.
2. Con ancho W y alto H reales de la capa, cada banda mide W + 4 px de ancho y H / {{bands}} + 2 px de alto; su left es −2 px y su top es índice × H / {{bands}} − 1 px. Son dimensiones estáticas, recalculadas al redimensionar. El solape evita huecos en alturas fraccionarias.
3. Mantén ambas páginas disponibles en la maqueta de demostración y la oculta con hidden e inert.
<!-- solo: nextjs -->
4. **Next.js App Router:** coloca el controlador en un componente cliente del layout. Coordina cobertura, navegación y contenido listo con el mecanismo del proyecto. Limpia reloj, RAF y listeners al desmontar.
<!-- fin -->
<!-- solo: astro -->
4. **Astro:** integra la cobertura en el layout, conserva los enlaces y enlaza inicio y limpieza con los eventos del sistema de navegación existente. No acumules controladores al navegar.
<!-- fin -->
<!-- solo: html -->
4. **HTML:** conserva los href funcionales sin JavaScript. Si navegas entre documentos, mantén el destino tapado hasta que esté listo y evita descubrir una página todavía vacía.
<!-- fin -->

## 4. Comportamiento paso a paso

1. Reparte {{duration}} s en un progreso q de 0 a 1. Usa una interpolación suave limitada al intervalo 0–1.
2. Reserva el primer 42 % para entrar. El retraso de la banda i es 0,28 × i / ({{bands}} − 1) del tramo de entrada; su avance usa el 72 % restante. Así la última llega como máximo en q = 0,42.
3. Parte de una traslación horizontal de W + 6 px fuera de la pantalla. En el centro su traslación es cero. Para «alternadas», los índices pares entran desde la izquierda y los impares desde la derecha. Para las otras opciones, todas parten del lado elegido.
4. Mantén todas las bandas centradas entre q = 0,42 y q = 0,58. Cambia la página en esa meseta y espera al destino antes de continuar.
5. Usa el último 42 % para salir, con el mismo escalonado. Cada banda continúa hasta el lado opuesto, sin invertir el recorrido. Un replay cancela el anterior y deja un solo reloj.
6. La demo alterna Inicio → Proyectos → Inicio: 0,8 s iniciales, una transición, 1 s de reposo, otra transición y 1,8 s finales. El ciclo vuelve al estado de inicio sin salto. Ofrece Pausar y Continuar.
7. Valida tipos y rangos en kp:params y acepta kp:replay. Con ?loop=0 espera a replay. En ?modo=capa oculta maqueta y controles, deja el fondo transparente y reproduce una sola transición por replay. Emite kp:covered una vez, con todas las bandas cubriendo; si un fotograma lento salta la meseta, pinta explícitamente ese estado antes de avisar.

## 5. Parámetros configurables

- Color de las bandas: {{color}}, hexadecimal de seis dígitos y color principal de marca.
- Duración completa: {{duration}} s, entre 0,6 y 2 s.
- Número de bandas: {{bands}}, entero entre 3 y 8.
- Entrada: {{direction}}, desde la izquierda, desde la derecha o alternadas.

## 6. Responsive

Recalcula dimensiones y recorrido con la ventana real, también al cambiar la orientación o el número de bandas. Revisa 390 × 844, 1366 × 768 y 1440 × 900 px: algunas alturas no son divisibles por el número de bandas. Conserva la cobertura de bordes y uniones y evita desbordamiento horizontal. En móvil usa pocas bandas, sin alterar la duración total.

## 7. Accesibilidad

Con prefers-reduced-motion, deja la demo quieta y ofrece Reproducir. Ese botón hace un fundido de color de 320 ms; no desplaza las bandas. En modo capa conserva el aviso de cobertura durante el fundido. Reacciona a cambios de preferencia cancelando el reloj anterior. El contenido saliente queda inerte. Solo tras una acción real mueve el foco al nuevo titular y anuncia el destino; un bucle o mensaje de replay no roba el foco.

## 8. Rendimiento

Usa como máximo ocho nodos de banda, un reloj y un RAF. Mide y cambia tamaños solo al montar, al redimensionar o al modificar la cantidad; por fotograma escribe únicamente transform u opacity. No uses filtros, máscaras animadas ni will-change permanente. Limpia listeners y animaciones al terminar o desmontar. Las bandas comparten un único color opaco para evitar costuras de mezcla.

## 9. Criterios de validación

Mide los rectángulos reales en la meseta: cada uno debe alcanzar ambos lados y sus intervalos verticales deben cubrir toda la ventana con solape. Comprueba desplazamientos distintos en un instante intermedio, cambio de dirección, cantidad exacta de nodos y salida total en ambos extremos. Revisa un aviso por replay, un solo reloj, foco, parámetros, resize y movimiento reducido. Estas comprobaciones están pendientes de ejecución; conserva IMPLEMENTADO hasta la revisión correspondiente.
