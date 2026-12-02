# Héroe · Revelar

**Objetivo.** Presentar el coche como un objeto de estudio que se ilumina: el primer gesto de la marca {{businessName}}.

**Contenido.** Nombre del modelo gigante (decorativo, `aria-hidden`), el coche recortado en 3/4, el titular en `h1`, una línea de rótulo y dos botones: «Configurar» y «Reservar prueba».

**Escritorio.** Sección de 200 vh con escenario `sticky` a pantalla completa. El nombre a 19 vw, detrás del coche y casi del color del fondo. El coche ocupa del 34 al 96 % del ancho, apoyado abajo. El texto, abajo a la izquierda, con un ancho máximo de 27 rem.

**Móvil.** Sin altura extra; el nombre a 4,5 rem arriba, el coche en el centro a todo el ancho y el texto debajo.

**Animación.** Barrido de luz ligado al scroll: una banda inclinada recorre la carrocería de cola a morro. Se dibuja sumando (`lighter`) una máscara de brillos hecha con la luminancia de la propia foto, recortada a una banda con degradado. La sala pasa del 30 % de luz al 100 % entre el 50 y el 90 % del recorrido. Lleva sombra de contacto radial bajo el coche. Con movimiento reducido, el coche aparece ya encendido.

Usa la paleta {{palette}} (fondo, texto, acento) y las tipografías del proyecto. Todo texto en HTML. Con `prefers-reduced-motion`, el estado final sin movimiento.
