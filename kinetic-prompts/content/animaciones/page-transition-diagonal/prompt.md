# {{title}}

## 1. Objetivo visual

Haz atravesar la pantalla a un panel opaco de color {{color}}, con su borde inclinado {{angle}} grados y movimiento {{direction}}. El panel entra, tapa el cambio de página y continúa hasta salir. La transición completa dura {{duration}} s. Es una adaptación propia del principio de cobertura de MASK-002 a un único panel, no una reproducción de sus máscaras SVG o del motor de PT-001.

## 2. Stack

Usa HTML, CSS y JavaScript nativo con Web Animations, sin dependencias nuevas. La rotación queda fija durante cada transición y solo cambia la traslación mediante transform. Deriva el progreso de la opacidad de un reloj Web Animations; no uses el tiempo del sistema ni sumes tiempos en RAF. Para movimiento reducido, usa solo opacity.

## 3. Estructura

Antes de escribir código, revisa las rutas, el layout y las transiciones existentes. Integra una sola capa de navegación, reutilizando los mecanismos del proyecto.

1. Crea una cobertura fija con inset 0, recorte interior, pointer-events none y aria-hidden.
2. Coloca dentro un panel cuadrado centrado, de lado igual a la diagonal del viewport más 4 px. Su fondo es {{color}} y su rotación estática es {{angle}} grados.
3. Calcula el recorrido horizontal fuera de pantalla como la semianchura proyectada del panel rotado más medio viewport de ancho y 4 px de margen. Actualiza esta geometría al iniciar y en resize, sin animar width, height, top ni left.
<!-- solo: nextjs -->
4. **Next.js App Router:** coloca el controlador en un componente cliente del layout y coordina cobertura, navegación y contenido listo con el mecanismo que ya tenga el proyecto. Limpia los listeners y el reloj al desmontar.
<!-- fin -->
<!-- solo: astro -->
4. **Astro:** integra la capa en el layout y conserva los enlaces. Inicializa y limpia en los eventos del sistema de navegación existente, sin duplicar controladores.
<!-- fin -->
<!-- solo: html -->
4. **HTML:** conserva los href funcionales sin JavaScript. Entre documentos, mantén el destino cubierto hasta que esté listo antes de descubrirlo.
<!-- fin -->

## 4. Comportamiento paso a paso

1. Reparte {{duration}} s en un progreso q de 0 a 1. Durante el primer 42 %, mueve el panel desde fuera de pantalla hasta su centro, con interpolación suave. Invierte el signo de las distancias para cambiar la dirección.
2. Mantén la pantalla completamente cubierta entre q = 0,42 y q = 0,58. Cambia el contenido durante esa meseta y espera a que el destino esté listo.
3. Durante el último 42 %, continúa el movimiento hasta salir por el lado opuesto. No contraigas el panel ni inviertas su trayectoria.
4. Si se salta un fotograma, muestra explícitamente un estado cubierto antes de avisar del cambio. Un replay nuevo cancela el anterior y deja un solo reloj activo.
5. La demo alterna Inicio → Proyectos → Inicio con 0,8 s de reposo inicial, una transición, 1 s de reposo, otra transición y 1,8 s finales. Su ciclo completo vuelve al mismo estado inicial.
6. Aplica los mensajes kp:params y kp:replay validando tipos y rangos. `?loop=0` espera a replay. `?modo=capa` deja el fondo transparente, oculta la maqueta y no arranca solo; cada replay reproduce una transición y envía `{type:"kp:covered"}` exactamente una vez mientras está cubierta.

## 5. Parámetros configurables

- Color: {{color}}, hexadecimal de seis dígitos.
- Duración completa: {{duration}} s, entre 0,6 y 2 s.
- Inclinación: {{angle}} grados, entre −25 y 25 grados.
- Dirección: {{direction}}, derecha o izquierda.

## 6. Responsive

Recalcula lado y recorrido con el tamaño real de la capa, a 390, 768 y 1440 px y al cambiar la orientación. Comprueba las cuatro esquinas con los ángulos extremos. Mantén el recorte en la cobertura y evita modificar el scroll de la página o producir desbordes horizontales.

## 7. Accesibilidad

Con prefers-reduced-motion, reemplaza el barrido por un fundido de color de 320 ms y conserva un instante completamente opaco para cambiar la página. La demo independiente queda quieta al cargar y ofrece Reproducir. La capa responde a la navegación mediante el fundido. Cancela la animación si cambia la preferencia. El contenido saliente queda inerte y el foco solo pasa al nuevo titular después de un clic real; el bucle no anuncia ni mueve el foco.

## 8. Rendimiento

Usa un único nodo de panel y anima únicamente transform; en la rama reducida, opacity. Mide la geometría solo al iniciar o redimensionar. No uses filtros, sombras, máscaras animadas ni will-change permanente en una superficie grande. Detén el reloj y el RAF al terminar o desmontar y elimina los listeners.

## 9. Criterios de validación

Mide las cuatro esquinas respecto al cuadrado rotado durante la meseta y confirma que no queda ningún píxel sin cubrir. Comprueba que el panel está totalmente fuera al comienzo y al final y que las dos direcciones son opuestas. Revisa resize, extremos de ángulo, repetición rápida, un solo aviso de cobertura, foco y movimiento reducido. Son criterios pendientes de ejecución; conserva el estado IMPLEMENTADO hasta la revisión correspondiente.
