# Foto con velo

> Una foto a sangre detrás del contenido (un leopardo o un águila), quieta, con un velo de color que asegura que el texto se lee.

## 1. Objetivo visual

Una fotografía a pantalla completa detrás del contenido (en la demo, el ejemplo «{{photo}}», con el sujeto a la derecha) con un velo de color {{base}} al {{strength}} % que entra «{{direction}}» y oscurece solo la zona del texto. Es un fondo **quieto**: no tiene animación ni transiciones.

## 2. Stack

HTML y CSS. Una imagen en WebP; sin JavaScript ni dependencias.

## 3. Estructura

Mira primero el proyecto: dónde está la sección o la portada que lleva este fondo y qué imagen tiene el cliente. Usa **la foto del cliente**: la del ejemplo ({{photo}}) solo enseña cómo funciona. Crea una capa decorativa de fondo (`position: absolute` en la sección o `fixed` en la página; `inset: 0`, por debajo del contenido, `aria-hidden="true"`) con la imagen y un pseudoelemento encima para el velo. La imagen es decorativa: `alt=""`.

<!-- solo: nextjs -->
En Next.js (App Router), usa `next/image` con `fill`, `sizes="100vw"`, `priority` si es la portada y `className` con `object-cover`; el velo, en un elemento hermano por encima. Sin componente de cliente.
<!-- fin -->
<!-- solo: astro -->
En Astro, usa `<Image>` de `astro:assets` (o `<Picture>` con WebP y AVIF), `loading="eager"` si es la portada, y el velo en un elemento por encima.
<!-- fin -->
<!-- solo: html -->
En HTML, usa `<img>` con `srcset` (por ejemplo 768, 1536 y 2304 px de ancho), `sizes="100vw"`, `width` y `height` para evitar saltos, y `fetchpriority="high"` si es la portada.
<!-- fin -->

## 4. Comportamiento paso a paso

1. La imagen cubre la capa con `object-fit: cover` y un encuadre `object-position` propio de cada foto que deje el sujeto a la vista en móvil (en la demo, 70 % 40 % el leopardo y 84 % 30 % el águila).
2. Encima, el velo con el color {{base}}:
   - «Desde la izquierda»: `linear-gradient(90deg, {{base}} al {{strength}} % en 0 %, al 90 % de esa fuerza en 38 %, transparente en 78 %)`.
   - «Desde abajo»: lo mismo en vertical (0 %, 40 %, 85 %), con el texto abajo.
   - «Por igual»: una capa uniforme al 80 % de la fuerza.
3. Añade siempre una sombra arriba para la cabecera de la web (a toda la fuerza en el borde, al 80 % en el 12 % y transparente en el 32 %): un cielo o una pared claros la necesitan.
4. En pantallas verticales (`@media (max-aspect-ratio: 1/1)`) el velo siempre sube desde abajo, un poco más fuerte, y el texto va abajo.
5. Deja los textos pequeños (rótulos, menú) sobre la zona con velo, no sobre el sujeto.
6. No lo animes: ni zoom lento ni desplazamiento.

## 5. Parámetros configurables

- Foto de ejemplo: {{photo}} (en tu web, la foto del cliente, con el sujeto a un lado).
- Color del velo: {{base}}.
- Fuerza del velo: {{strength}} %.
- Dirección del velo: {{direction}}.
- La foto: la del cliente, en WebP de menos de 300 KB por tamaño.

## 6. Responsive

De 390 a 1440 px y más. En móvil la foto se recorta en vertical: comprueba que el sujeto sigue a la vista con el `object-position` y que el texto queda sobre el velo, no sobre el sujeto.

## 7. Accesibilidad

La imagen y el velo son decorativos (`alt=""`, `aria-hidden="true"`). Mide el contraste **sobre los píxeles reales** detrás de cada texto (foto + velo): percentil 10 de 4,5:1 o más para el texto normal y de 3:1 para titulares grandes. Si no llega, sube la fuerza del velo antes que cambiar la foto. Elige tinta clara u oscura según el color del velo. Al no moverse, ya respeta `prefers-reduced-motion`.

## 8. Rendimiento

Una sola imagen optimizada (WebP o AVIF, con `srcset`), cargada con prioridad si es la portada. El velo es un degradado: no pesa nada. Sin coste por fotograma.

## 9. Criterios de validación

- No hay ninguna animación en el fondo.
- La foto carga, cubre la pantalla y el sujeto se ve a 390 y 1440 px.
- El texto llega a 4,5:1 (p10) y el titular a 3:1 sobre la foto con el velo, en todas las direcciones del velo.
- Con un velo {{base}} claro, el texto pasa a tinta oscura.
