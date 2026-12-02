# {{title}}

## 1. Brief

Web de lanzamiento de un gran turismo eléctrico de la marca {{businessName}}, con concesionario en {{city}}. Nivel cinematográfico premium.
- **Estructura:** una historia de producto en tres actos (revelar, dibujar y cortar el aire), dos capítulos de foto a sangre (carretera e interior) y, después, la parte comercial: cifras, configurador y reserva de prueba.
- **Objetivo:** que la persona termine configurando el coche o pidiendo una prueba. Cada pantalla tiene un solo protagonista.
- **Idioma:** {{language}}.

## 2. Identidad visual

- **Paleta {{palette}}:**
  - fondo negro carbón (primer color);
  - texto blanco cálido (segundo);
  - acento ámbar, la luz de los faros (tercero), solo en rótulos, líneas de luz y estados activos.
  - El texto secundario en un gris con 7:1 sobre el fondo.
- **Tipografías ({{fonts}}):**
  - Unbounded 300 para los titulares (`clamp(2.2rem, 1rem + 4.6vw, 5.5rem)`, interletraje −0,03 em);
  - Manrope 400 y 600 para el texto;
  - rótulos en versalitas de 0,72 rem con interletraje 0,18 em.
  - Fuentes OFL servidas desde el propio proyecto, con `font-display: swap` y `preload` del titular.
- **Fotografía:** el coche recortado sobre negro en estudio (luz principal arriba a la izquierda y de contorno a la derecha), la misma luz en todas las vistas. Nada de degradados genéricos de interfaz: la luz sale de las escenas.

## 3. Stack y estructura del proyecto

Mira primero el proyecto y respeta su estructura.
- **Sin librerías de animación:** scroll nativo con escenarios `position: sticky` dentro de secciones altas. El progreso de cada acto se calcula con `getBoundingClientRect` en un único `requestAnimationFrame` que solo corre mientras hay scroll o una escena activa.
- **Dibujo:** cada escena dibuja en su propio `<canvas>` 2D, solo cuando está a la vista (`IntersectionObserver`).
- **Transición entre páginas:** View Transitions entre documentos (`@view-transition { navigation: auto }`), con una barra que descubre la página nueva.

<!-- solo: nextjs -->
En Next.js App Router, cada página es una ruta (`/`, `/configura`, `/reserva`). Las escenas van como componentes cliente con su lienzo y su limpieza al desmontar. Las imágenes y fuentes, en `public/`. Las View Transitions entre rutas se hacen con la API `startViewTransition` alrededor de la navegación.
<!-- fin -->
<!-- solo: astro -->
En Astro, una página `.astro` por ruta y las escenas en `<script>` de componente. Activa `<ClientRouter />` para las transiciones de vista, con limpieza en `astro:before-swap`.
<!-- fin -->
<!-- solo: html -->
En HTML, tres documentos con una hoja de estilos y un script comunes. La transición entre páginas sale sola con la regla `@view-transition`.
<!-- fin -->

## 4. Mapa del sitio

- `index`: historia y producto.
- `configura`: pintura, versión y precio.
- `reserva`: formulario de prueba de conducción.

La cabecera es fija y fina, con la marca, cuatro enlaces (Diseño, Aire, Carretera, Configura) y el botón «Reservar prueba».

## 5. Home, sección por sección

1. **Héroe (Revelar):**
   - **Composición:** sección de 200 vh con escenario fijado. El nombre del modelo, gigante (19 vw) y casi negro, va **detrás** del coche, como capa decorativa (`aria-hidden`). Delante, el coche en 3/4 a la derecha. A la izquierda, el titular «El silencio también corre.» y dos botones.
   - **Barrido de luz:** con el scroll, una barra de luz inclinada recorre la carrocería de cola a morro. Se dibuja sumando (`lighter`) una máscara de brillos sacada de la luminancia de la propia foto (`l^1,6`) recortada a una banda con degradado. La sala pasa del 30 % de luz al 100 % al final.
   - **Sombra de contacto:** radial, bajo el coche.
2. **Diseño:** la costura de luz (`object-light-seam`) entre el plano técnico del perfil y la foto del perfil, con el mismo encuadre al píxel. La costura avanza con el scroll y su halo crece con la velocidad.
3. **Aire:** túnel de viento.
   - **Flujo:** 900 líneas de flujo alrededor de la silueta real (un campo de ocupación suavizado, sacado del alfa del recorte). Se quita la componente del viento que entra en la carrocería y se acelera cerca de ella, así que el flujo se pega al techo y se suelta en la cola.
   - **Estela:** el lienzo se apaga un 18 % en cada fotograma. Las líneas rápidas van en el color de acento.
   - **Velocidad:** la del viento sigue al scroll.
   - **Cifras:** en HTML.
4. **Carretera:** foto a sangre con velo lateral. La foto se aleja un 8 % con el scroll, y unas líneas de velocidad aparecen solo cuando se desplaza deprisa.
5. **Interior:** foto a sangre con velo y el mismo alejamiento.
6. **Cifras:** cuatro cifras grandes (autonomía, 0–100, carga y arquitectura eléctrica) con la nota «cifras de ejemplo».
7. **Configurador (adelanto):** el coche y dos muestras de pintura. Al cambiar de color, un frente curvo con borde brillante recorre la carrocería de morro a cola en 900 ms.
8. **Reserva:** «Siéntelo en {{city}}.» y el botón.
9. **Pie:** marca, ciudad y aviso de imágenes generadas con IA.

## 6. Páginas internas

- **Configura:** el configurador completo, con:
  - pintura, con el frente de pintura;
  - versión, con el precio que cambia en `aria-live`;
  - el botón de reservar.
- **Reserva:** formulario con nombre, teléfono, correo, versión, día y consentimiento.
  - **Validación:** propia, con `aria-invalid` y foco en el primer error.
  - **Mensaje:** en `role="status"`.
  - **Envío:** a un servicio real o a una acción del servidor, nunca guardado en el navegador.

## 7. Animaciones

- **Costura de luz:** `object-light-seam` (sección Diseño).
- **Transición entre páginas:** inspirada en `page-transition-diagonal` (barrido).
- **Escenas propias de esta web,** descritas en el punto 5: barrido de luz, túnel de viento, frente de pintura y estela de velocidad.

## 8. Responsive, accesibilidad y rendimiento

- **Responsive:** 375, 768, 1280 y 1440 px. En vertical, el coche va bajo el texto y las cifras del aire pasan abajo.
- **Movimiento reducido:**
  - las secciones pierden la altura extra;
  - el coche aparece ya iluminado;
  - la costura queda a la mitad;
  - el túnel muestra un solo fotograma sin estela;
  - el cambio de pintura es instantáneo;
  - sin transición entre páginas.
- **Texto real:** todos los textos son HTML; los lienzos son decorativos (`aria-hidden`); las fotos a sangre llevan `role="img"` con descripción.
- **Contraste:** AA, medido sobre las fotos con el velo.
- **Rendimiento:**
  - lienzos al tamaño CSS por `devicePixelRatio` (hasta 2), con tope de píxeles;
  - sin dibujo fuera de pantalla;
  - imágenes WebP con la variante de 900 px para móvil;
  - `preload` del coche del héroe y de la fuente de titulares.

## 9. SEO

- **Cabecera de cada página:** título y descripción propios.
- **Datos estructurados:** `Product` con su marca y su oferta en la portada; si hay concesionario en {{city}}, `AutoDealer` en la página de reserva.
- **Estructura:** un `h1` por página y encabezados en orden.

## 10. Criterios de validación

- Sin errores de consola ni desborde horizontal a 375, 768, 1280 y 1440 px.
- Las escenas solo dibujan a la vista.
- El barrido cruza el coche entero y termina con la sala encendida.
- La costura coincide al píxel.
- Las líneas de flujo rodean la silueta sin atravesarla.
- El frente de pintura termina en el color elegido.
- El formulario valida y anuncia.
- Movimiento reducido según el punto 8.
- Contraste AA del texto sobre las fotos.
