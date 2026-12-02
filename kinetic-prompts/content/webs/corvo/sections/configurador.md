# Configurador

**Objetivo.** Que la persona se apropie del coche eligiendo su color.

**Contenido.** Lienzo con el coche, muestras de pintura (radios accesibles), versión con precio en `aria-live` y botón de reservar.

**Escritorio.** Dos columnas: el coche (1,6 fr) y las opciones.

**Móvil.** Una columna: el coche arriba y las opciones debajo.

**Animación.** Frente de pintura: el color nuevo entra desde el morro con un borde curvo brillante (trazo claro con sombra ámbar), en 900 ms con `smoothstep`, entre dos imágenes del mismo coche recoloreado. Con movimiento reducido, el cambio es instantáneo.

Usa la paleta {{palette}} (fondo, texto, acento) y las tipografías del proyecto. Todo texto en HTML. Con `prefers-reduced-motion`, el estado final sin movimiento.
