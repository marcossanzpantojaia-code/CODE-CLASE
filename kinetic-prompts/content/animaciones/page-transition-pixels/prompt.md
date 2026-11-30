# {{title}}

## 1. Objetivo visual

Cubre la pantalla con un mosaico de bloques de color {{color}}, cambia la página bajo la cobertura y retira los bloques para mostrar el destino. Usa {{columns}} columnas y un orden {{order}}. Toda la transición, incluida una pequeña meseta completamente tapada, dura {{duration}} s. La demo es una adaptación propia de PIX-001 con opacidades graduales, no una reproducción de sus cambios instantáneos.

## 2. Stack

Usa HTML, CSS Grid y JavaScript nativo con Web Animations. No instales librerías. Mantén un solo reloj de opacidad y calcula con él el estado de los bloques; el RAF refleja ese reloj, sin usar Date.now ni sumar tiempo por fotograma. Anima únicamente opacity.

## 3. Estructura

Antes de escribir código, revisa el proyecto, sus rutas, layout y transición actual. Integra una sola capa global de navegación, en vez de acumular transiciones.

1. Crea una capa fija con inset 0, recorte interior, pointer-events none y aria-hidden. Su color es {{color}}.
2. Genera {{columns}} columnas y las filas necesarias para celdas aproximadamente cuadradas, con un máximo de 480 celdas. Recalcula filas en resize y mantén las escrituras de layout fuera del RAF.
3. Da a cada bloque un solape de 1 px de su mismo color para evitar costuras fraccionarias. No añadas bordes decorativos ni sombras.
4. Conserva una única página activa y accesible; cambia el contenido cuando la cobertura sea completa.
<!-- solo: nextjs -->
5. **Next.js:** coloca el controlador en un componente cliente del layout existente. Coordina la navegación y el estado listo del destino mediante los mecanismos del proyecto; no añadas otro router ni dependas solo de un timeout para descubrir el contenido.
<!-- fin -->
<!-- solo: astro -->
5. **Astro:** usa el mecanismo de navegación que ya exista. Crea la capa en el layout y limpia sus listeners al cambiar de página; espera al destino antes de descubrirlo.
<!-- fin -->
<!-- solo: html -->
5. **HTML:** preserva los href reales como alternativa sin JavaScript. Entre documentos, conserva el estado de cobertura hasta que cargue el destino y limpia los listeners al salir.
<!-- fin -->

## 4. Comportamiento paso a paso

1. Asigna a cada bloque un rango entre 0 y 1. En orden disperso, usa una permutación determinista que no cambie durante la transición; en diagonal, normaliza fila más columna.
2. Para un progreso global q entre 0 y 1, cada bloque empieza a cubrir en rango × 0,16 y termina 0,26 después. Interpola opacity con una curva suave. Todos están opacos desde q = 0,42 hasta q = 0,58.
3. Retira cada bloque desde q = 0,58 + rango × 0,16 durante 0,26 del recorrido. Al terminar q = 1, ninguno queda visible.
4. Notifica la cobertura una sola vez, mostrando antes un fotograma con todos los bloques opacos incluso si un frame lento salta la meseta. Cambia la página mientras está tapada y espera a que el destino esté listo antes de descubrirla.
5. Si llegan varios replays, cancela el reloj anterior y conserva una sola instancia. Reconstruye la rejilla en resize sin cambiar el progreso que se está mostrando.
6. En la demo independiente, un ciclo hace Inicio → Proyectos → Inicio: reposo de 0,8 s, transición de {{duration}} s, reposo de 1 s, segunda transición y reposo final de 1,8 s. El cierre vuelve al estado inicial.
7. En la demo, respeta `?loop=0`: espera a kp:replay. En `?modo=capa`, muestra solo la cobertura sobre fondo transparente, sin autoplay; cada replay produce una transición y un mensaje `{type:"kp:covered"}`. Aplica `{type:"kp:params", params}` validando tipos, colores y rangos. La web receptora no debe navegar a una URL de la demo.

## 5. Parámetros configurables

- Color: {{color}}, hexadecimal de seis dígitos.
- Duración completa: {{duration}} s, entre 0,6 y 2 s.
- Columnas: {{columns}}, entero entre 6 y 16; limita las filas para no superar 480 nodos.
- Orden: {{order}}, disperso o diagonal.

## 6. Responsive

Prueba 390 × 844 y 1440 × 900, además de 1366 × 768 para detectar costuras en fracciones de píxel. Mantén celdas aproximadamente cuadradas sin superar el límite de nodos. El recorte pertenece a la capa de cobertura; no modifiques el scroll de toda la web ni provoques desbordamiento horizontal.

## 7. Accesibilidad

Con prefers-reduced-motion, elimina la rejilla animada y usa un fundido de color de 320 ms con un instante completamente cubierto. La demo queda quieta al cargar y ofrece «Reproducir». En modo capa, el replay de una navegación sí ejecuta ese fundido y avisa de la cobertura. Mantén inerte el contenido saliente y mueve el foco al titular nuevo solo después de una navegación real de la persona, nunca durante el bucle. Conserva los enlaces funcionales sin JavaScript y revisa el riesgo de destellos de contraste antes de publicar.

## 8. Rendimiento

Anima solo opacity. Construye las celdas al iniciar o cambiar la geometría, con un fragmento de documento, y calcula el orden una vez. No uses will-change permanente en cientos de bloques. Para el reloj y el RAF al completar, pausar o desmontar; cancela los listeners. Espera a que el contenido nuevo esté listo antes de retirar la cobertura.

## 9. Criterios de validación

Mide la cobertura real de la pantalla durante la meseta, el número de celdas, el escalonado de opacidades y la igualdad del orden tras repetir una misma configuración. Revisa los dos anchos, DPR alto, resize durante la transición, replays rápidos y entradas inválidas. Comprueba un único aviso de cobertura por replay, que el cambio de página ocurre tapado, el cierre sin salto y el fundido reducido. Estas son comprobaciones propuestas; esta implementación queda en IMPLEMENTADO hasta la revisión y ejecución correspondientes.
