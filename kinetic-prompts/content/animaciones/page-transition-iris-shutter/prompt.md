# Obturador de diafragma

> Hojas sesgadas giran y cierran la pantalla antes de abrir la página de destino.

## 1. Objetivo visual

Hojas sesgadas giran y cierran la pantalla antes de abrir la página de destino. Conserva el movimiento y usa el contenido propio del proyecto.

## 2. Stack

Usa HTML semántico, CSS, JavaScript y Web Animations API. Aprovecha la versión de cada dependencia que ya tenga el proyecto.

## 3. Estructura

Inspecciona el proyecto antes de integrar esta pieza. Crea una capa absoluta sobre una página contenedora. Centra un diafragma cuadrado de 225vmax, con hojas planas sesgadas que se distribuyen radialmente. Mantén un sello rectangular bajo las hojas para cubrir holguras.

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

Separa las {{blades}} de forma equidistante y orienta el giro en sentido {{direction}}. En un recorrido de {{duration}} s, cada hoja pasa de una traslación lateral de 48 % a −4,2 %, con un desfase máximo del 6,5 % del recorrido. Gira a la vez de −16° a 18°, invirtiendo el signo en sentido antihorario. Entre 48,5 % y 59,5 %, mantén el sello a opacidad 1. Pinta la fase del 50 % antes de enviar kp:covered y cambia el contenido ahí una sola vez. Deja salir cada hoja de 58 % a 100 %.

## 5. Parámetros configurables

- Color de las hojas: {{color}}.
- Duración de la transición: {{duration}} s.
- Número de hojas: {{blades}}.
- Sentido del giro: {{direction}}.

## 6. Responsive

Conserva el origen en el centro de la pantalla. Mide que el sello ocupe todo el rectángulo visible en 390×844 y 1440×900.

## 7. Accesibilidad

Con movimiento reducido, usa una única capa que llega a opacidad 1 y regresa a 0 en unos 360 ms. Deshabilita la página oculta y mueve el foco al encabezado únicamente tras una navegación real en la demo.

## 8. Rendimiento

Calcula posiciones a partir de un reloj WAAPI; la geometría de la máscara es fija. Anima solo transform y opacity, permite pausar la demo y cancela el reloj al salir.

## 9. Criterios de validación

- Congela en la mitad del cierre y mide las cuatro esquinas cubiertas.
- Verifica que la apertura gira en sentido inverso al cambiar la dirección.
- Lanza dos replays y recibe una señal kp:covered por ciclo sin duplicar el reloj.
- Verifica 390 y 1440 px, sin desbordes y con los controles accesibles.
- Comprueba la actualización de los parámetros, la repetición y el modo reducido.
