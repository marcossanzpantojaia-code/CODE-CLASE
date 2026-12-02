# Diseño · Dibujar

**Objetivo.** Contar que el coche nace de un trazo: el plano y la carrocería son la misma línea.

**Contenido.** Rótulo «Diseño», titular «Dibujado en una sola línea.», un párrafo y dos rótulos («Plano» y «Carrocería»).

**Escritorio.** Sección de 220 vh con escenario fijado. El texto arriba a la izquierda y el perfil del coche a lo ancho, en la mitad inferior.

**Móvil.** El perfil a todo el ancho, bajo el texto.

**Animación.** Costura de luz (`object-light-seam`): el plano técnico (bordes de la foto en tinta clara sobre papel oscuro con retícula) y la foto del perfil, con el mismo encuadre al píxel. La costura inclinada avanza con el scroll y su halo ámbar crece con la velocidad del desplazamiento. Los rótulos se encienden y apagan según el lado visible.

Usa la paleta {{palette}} (fondo, texto, acento) y las tipografías del proyecto. Todo texto en HTML. Con `prefers-reduced-motion`, el estado final sin movimiento.
