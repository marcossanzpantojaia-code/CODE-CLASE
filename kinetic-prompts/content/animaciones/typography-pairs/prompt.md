# {{title}}

Tipografía de nivel básico para toda la web. Pégalo en tu IA (Claude Code, Cursor…) dentro de tu proyecto.

## 1. Objetivo visual

Toda la web usa la pareja «{{pair}}»: la primera fuente es para los títulos y la segunda para el texto. Si la pareja es «Fuentes del sistema», se usa una sola familia del sistema y la jerarquía sale del peso y del tamaño. El texto es de color {{textColor}} sobre {{background}}, los detalles (antetítulos, filetes y enlaces) van en {{accent}} y el titular principal mide {{scale}} veces el texto. Tiene que verse como una web editorial cuidada: dos voces claras, cada una con su papel, sin mezclar más fuentes.

## 2. Stack

- Fuentes gratuitas de Google Fonts con licencia SIL Open Font License 1.1, servidas desde la propia web (sin peticiones a Google desde el navegador), en WOFF2 y solo con el subconjunto latino, que ya incluye la ñ, los acentos y ¿ ¡.
- Sin librerías de animación: la pareja es CSS. La entrada del espécimen de la demo es un extra opcional.

## 3. Estructura

Antes de escribir código, mira el proyecto: qué fuentes carga ya, dónde están los estilos globales y si usa Tailwind. Quita las fuentes que la pareja sustituye. Después:

1. Dos variables CSS en la raíz: `--fuente-titulos` y `--fuente-texto`, cada una con su familia y una pila de reserva del mismo tipo (`ui-serif, Georgia, serif` para las serifas; `ui-sans-serif, system-ui, sans-serif` para las sans).
2. `body` con `font-family: var(--fuente-texto)`; `h1`–`h3` y los titulares de las secciones con `var(--fuente-titulos)`. Botones, formularios y navegación, con la del texto.
3. Archivos que hacen falta, y ninguno más: el peso del titular (700 para Libre Franklin y Alegreya; 400 para DM Serif Display, que solo tiene ese) y la fuente del texto en normal y cursiva (400).
<!-- solo: nextjs -->
4. **Next.js:** `next/font/google` en el layout raíz. Importa cada familia con guiones bajos en el nombre (por ejemplo `Libre_Franklin` y `Libre_Baskerville`), con `subsets: ["latin"]`, `variable: "--fuente-titulos"` o `variable: "--fuente-texto"` y `weight` si la familia no es variable (DM Serif Display: `weight: "400"`). Para la cursiva, `style: ["normal", "italic"]`. Pon las dos clases `.variable` en `<html>`. `display` ya es `swap` y `adjustFontFallback` ya está activado por defecto: crea una fuente de reserva ajustada que evita el salto de diseño. Precarga solo la fuente del titular (`preload: false` en la del texto si no se ve arriba del todo). Con Tailwind 4, en el CSS global: `@theme inline { --font-display: var(--fuente-titulos); --font-sans: var(--fuente-texto); }`.
<!-- fin -->
<!-- solo: astro -->
4. **Astro:** la API de fuentes de Astro. En `astro.config.mjs`, `fonts: [{ provider: fontProviders.fontsource(), name: "<familia>", cssVariable: "--fuente-titulos" }, …]` para las dos familias, con sus `weights` y `styles`. En el `<head>` del layout, `<Font cssVariable="--fuente-titulos" preload />` y `<Font cssVariable="--fuente-texto" />`: precarga solo la del titular. Astro descarga las fuentes y las sirve desde tu web. Si tu versión de Astro no tiene esta API, instala los paquetes `@fontsource/<familia>` e importa solo los pesos que uses.
<!-- fin -->
<!-- solo: html -->
4. **HTML:** descarga los WOFF2 latinos (por ejemplo de los paquetes de Fontsource) a `/fuentes/` y declara un `@font-face` por archivo con `font-display: swap`. Precarga solo la fuente del titular con `<link rel="preload" href="/fuentes/…woff2" as="font" type="font/woff2" crossorigin>` (sin `crossorigin` la precarga no se usa). Guarda la licencia OFL de cada familia junto a sus archivos.
<!-- fin -->
5. Si la pareja es «Fuentes del sistema», no descargues nada: las dos variables valen `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`, y los titulares van en peso 800.

## 4. Comportamiento paso a paso

1. Cada fuente tiene siempre el mismo papel: la de títulos solo en titulares (y, como mucho, en cifras destacadas); la de texto en todo lo demás. No mezcles las dos dentro de un mismo párrafo.
2. Tamaños con una escala fluida en `rem` y `vw` dentro de `clamp()`, nunca solo en `vw` (así funciona el zoom). El texto entre 1 y 1,2 rem; el titular principal, {{scale}} veces el texto en escritorio y un poco menos en móvil.
3. Interlineado sin unidades: 1,5–1,65 en el texto y alrededor de 1,05 en los titulares grandes. Medida de línea de 45 a 75 caracteres (`max-inline-size: 66ch` en los párrafos).
4. Titulares con `text-wrap: balance` y un `letter-spacing` ligeramente negativo (−0,02 em) solo en tamaños grandes.
5. Antetítulos en mayúsculas, con la fuente del texto, en {{accent}} y con `letter-spacing: 0.14em`.

## 5. Parámetros configurables

- Pareja: «{{pair}}» (títulos + texto).
- Color del texto: {{textColor}}; color de fondo: {{background}}.
- Color de acento, para antetítulos, filetes y enlaces: {{accent}}.
- Tamaño del titular principal: {{scale}} veces el texto.

Guárdalos como variables CSS (`--fuente-titulos`, `--fuente-texto`, `--color-texto`, `--color-fondo`, `--color-acento`) para cambiarlos en un solo sitio.

## 6. Responsive

- En móvil, el titular baja hasta unos 2 rem como mínimo y sigue usando la fuente de títulos; el texto no baja de 1 rem.
- Revisa a 320 y a 375 px que ninguna palabra larga del titular se salga: si pasa, baja el mínimo del `clamp()` o permite `hyphens: auto` con `lang="es"`.

## 7. Accesibilidad

- Contraste de al menos 4,5:1 entre {{textColor}} y {{background}}, y entre {{accent}} y {{background}} para el texto pequeño del acento.
- El zoom al 200 % agranda todo el texto (por eso `rem` en la escala).
- Comprueba con un texto en español (ñ, acentos, ¿ ¡ y comillas « ») que ningún carácter sale con la fuente de reserva.
- Si añades la entrada animada del espécimen: con `prefers-reduced-motion: reduce`, sin movimiento.

## 8. Rendimiento

- Solo WOFF2, solo el subconjunto latino y solo los archivos del paso 3 (unos 50–70 KB en total). Las fuentes del sistema no descargan nada.
- Precarga solo la fuente del titular, que es la que se ve primero; las demás llegan con `swap`.
- Nada de `@import` de Google Fonts en el CSS: retrasa la carga y envía la IP de cada visita a Google.

## 9. Criterios de validación

- Los titulares usan la primera fuente de «{{pair}}» y el texto la segunda, en toda la web.
- En la pestaña de red solo se descargan los archivos de la pareja (y ninguno de Google), y no hay salto de diseño visible al cargar.
- La ñ, los acentos y ¿ ¡ salen con la fuente de la pareja.
- Contraste de 4,5:1 o más; a 375 y a 1440 px no hay desbordes, y la consola no muestra errores.
