# Aire · Cortar el aire

**Objetivo.** Hacer visible la aerodinámica sin un gráfico: el viento rodea la silueta real.

**Contenido.** Rótulo, titular «Corta el aire sin hacer ruido.», un párrafo y dos cifras en HTML (coeficiente Cx y autonomía).

**Escritorio.** Sección de 220 vh fijada. El texto arriba a la izquierda, las cifras arriba a la derecha y el perfil en el centro, bajo el texto.

**Móvil.** Las cifras pasan abajo, en fila.

**Animación.** Túnel de viento en canvas 2D: 900 líneas de flujo. Un campo de ocupación suavizado, sacado del alfa del recorte, desvía el viento: se quita la componente que entra en la carrocería y se acelera cerca de ella. La estela se apaga un 18 % en cada fotograma, las líneas rápidas van en ámbar y la velocidad del viento sigue al scroll. Con movimiento reducido, un solo fotograma sin estela.

Usa la paleta {{palette}} (fondo, texto, acento) y las tipografías del proyecto. Todo texto en HTML. Con `prefers-reduced-motion`, el estado final sin movimiento.
