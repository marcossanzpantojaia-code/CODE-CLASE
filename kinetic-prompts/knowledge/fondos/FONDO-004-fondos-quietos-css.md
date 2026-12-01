---
id: FONDO-004
titulo: Fondos quietos con CSS — color liso, degradado lineal en oklab, halo radial, trama de puntos con degradados repetidos y grano de papel con ruido SVG (feTurbulence), sin animación
categoria: fondos
estado: IMPLEMENTADO
evidencia: DOCUMENTACION_OFICIAL_ANALIZADA (MDN linear-gradient(), radial-gradient(), <color-interpolation-method>, «Using CSS gradients», <feTurbulence> y sus atributos; leídos el 2026-12-01) + DEMO_INSPECCIONADA propia (Kinetic Prompts: seis fondos quietos validados con Playwright en Chromium el 2026-12-01)
versiones: CSS Images (gradientes), CSS Color 4 (interpolación `in oklab`), SVG 1.1 (feTurbulence)
perfil: ambos
ultima_revision: 2026-12-01
---

# FONDO-004 · Fondos quietos con CSS

*Ficha añadida desde Kinetic Prompts con permiso del usuario (2026-11-26). Pedido del dueño (2026-12-01): «fondos básicos sin transiciones, una opción de poner fondos simples».*

1. **Nombre y finalidad.** Fondos que no se mueven, para la web entera o una sección. Sirven cuando el protagonista es el contenido, cuando la web ya tiene otros movimientos o cuando hace falta lo más ligero posible. Cinco variantes: color liso, degradado lineal, halo radial, trama de puntos y papel con grano.
2. **Fuente original y URL** (todas leídas el 2026-12-01).
   - MDN, `linear-gradient()`: https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/linear-gradient (modificada el 10-11-2026).
   - MDN, `radial-gradient()`: https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/radial-gradient.
   - MDN, `<color-interpolation-method>`: https://developer.mozilla.org/en-US/docs/Web/CSS/color-interpolation-method (modificada el 25-11-2026).
   - MDN, «Using CSS gradients»: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_images/Using_CSS_gradients (modificada el 28-09-2026).
   - MDN, `<feTurbulence>`: https://developer.mozilla.org/en-US/docs/Web/SVG/Element/feTurbulence (modificada el 27-10-2025), y sus atributos `type`, `baseFrequency`, `numOctaves`, `seed` y `stitchTiles`.
3. **Ubicación.** Secciones Syntax y Description de cada página. En «Using CSS gradients», los apartados de paradas, franjas duras, capas y degradados repetidos.
4. **Resultado visual.** Un fondo fijo que no cambia con el tiempo: un color, una transición de dos colores, una luz suave en una zona, una retícula de puntos pequeños o una textura de papel.
5. **Explicación técnica.**
   - **Los degradados son imágenes.** MDN: «a special kind of `<image>`» y «`linear-gradient()` won't work on `background-color`». Por eso van en `background-image` (o en el atajo `background`) y se pueden apilar: «you can stack multiple backgrounds… with the first specified being on top».
   - **Sin archivos.** MDN: «Because gradients are dynamically generated, they can negate the need for the raster image files», y «they look better than raster images when zoomed in».
   - **Degradado lineal.** Dirección por ángulo o palabra clave («`0deg` is equivalent to `to top`; increasing values rotate clockwise»). Por defecto «`to bottom`». Las paradas sin posición se reparten a partes iguales.
   - **Interpolación en oklab.** La sintaxis `linear-gradient(90deg in oklab, blue, red)` fija el espacio de color de la mezcla. MDN dice que la interpolación «defaults to `Oklab`», pero no explica por escrito por qué. **Adaptación propuesta:** declararla siempre (`in oklab`) para no depender del navegador.
   - **Halo radial.** `radial-gradient()` tiene forma `circle` o `ellipse` (por defecto `ellipse`), posición `at <position>` (por defecto `center`) y tamaño por palabra clave (`closest-side`, `farthest-corner`…, por defecto `farthest-corner`) o explícito. Un círculo admite una sola longitud y una elipse dos valores; «A single `<percentage>` value is not valid». Para un halo proporcional a la caja se usa una elipse con dos porcentajes.
   - **Trama de puntos** (adaptación propia; MDN no trae este patrón). Un `radial-gradient()` de un punto, repetido con `background-size`. MDN documenta el patrón general de tamaños por capa: «if you include different background-sizes… for each gradient image». El punto acaba en una parada dura con un margen de menos de un píxel: así se suaviza el borde. MDN no documenta el alias de las paradas duras; esto es adaptación propia y se verifica con capturas.
   - **Grano de papel.** `feTurbulence` «creates an image using the Perlin turbulence function. It allows the synthesis of artificial textures like clouds or marble». Atributos:
     - `type`: `fractalNoise` o `turbulence`.
     - `baseFrequency`: frecuencia del ruido; con dos números, horizontal y vertical.
     - `numOctaves`: «The higher the number of octaves, the more natural the noise looks. Though more octaves also require more calculations».
     - `stitchTiles="stitch"`: ajusta la frecuencia para que la tesela encaje en sus bordes; con `noStitch` «the result will show clear discontinuities at the tile borders».
     - Como textura repetida (**adaptación propia**): un SVG pequeño en una `data:` URI, con el filtro aplicado a un rectángulo, usado como `background-image` en mosaico. El ruido se calcula una vez por tesela, no sobre toda la pantalla.
6. **Tecnologías y dependencias.** CSS y SVG en línea. Ninguna dependencia ni archivo de imagen.
7. **Procedimiento de implementación.**
   1. Una capa decorativa `position: fixed` (o `absolute` en una sección), con `inset: 0`, `z-index` por debajo del contenido, `pointer-events: none` y `aria-hidden="true"`.
   2. El color base va también en `background-color`: es lo que se ve si la imagen no carga.
   3. Degradado: `linear-gradient(<ángulo> in oklab, <base>, <color>)`.
   4. Halo: `radial-gradient(ellipse <tamaño> <tamaño> at <posición> in oklab, <color>, transparent 70%)` sobre el color base.
   5. Puntos: `radial-gradient(circle, <color> <radio>, transparent <radio + 0,75 px>)` con `background-size: <paso> <paso>`.
   6. Grano: tesela SVG de 160–240 px con `feTurbulence type="fractalNoise"`, `numOctaves` 2–3 y `stitchTiles="stitch"`, más una matriz de color que deja solo el canal alfa. Opacidad baja (0,04–0,2). Tinta oscura sobre papel claro y clara sobre fondos oscuros.
   7. **Detalle práctico (adaptación propia):** con colores en variables CSS, el truco de repetir la declaración como respaldo no funciona. Una declaración con `var()` que el navegador no entiende pasa a no valer nada en el momento de calcularse; no recupera la anterior. El respaldo para navegadores sin `in oklab` va con `@supports (background: linear-gradient(in oklab, red, blue))`.
8. **Parámetros configurables.**
   - Color base y color secundario.
   - Ángulo del degradado (0–360°).
   - Posición y tamaño del halo.
   - Paso (12–48 px) y radio (1–4 px) de los puntos.
   - Intensidad (0,04–0,2) y tamaño del grano.
9. **Código / pseudocódigo.** Ver el procedimiento: es una adaptación propuesta escrita para esta ficha, no código copiado. Las demos de Kinetic Prompts lo implementan desde cero.
10. **Problemas habituales.**
    - Bandas visibles en degradados largos y oscuros: se suavizan con un grano muy leve encima.
    - Texto ilegible en un extremo del degradado o sobre el centro del halo. Se mide en el peor punto (TEST-003), no solo sobre el color base.
    - Un grano demasiado fuerte ensucia la lectura: por encima de 0,2 de opacidad deja de ser textura.
    - Un `background-attachment: fixed` en móvil puede provocar repintados al hacer scroll. Una capa `position: fixed` aparte es más fiable.
11. **Rendimiento y accesibilidad.**
    - Sin animación: el fondo se pinta una vez y no cuesta nada en cada fotograma. Encaja con `prefers-reduced-motion` sin hacer nada más.
    - El texto encima tiene que llegar a 4,5:1 en el peor punto del fondo (A11Y-003, TEST-003).
    - La capa es decorativa: `aria-hidden="true"` y sin contenido.
12. **Compatibilidad de navegadores.** MDN: los degradados lineales y radiales y `feTurbulence` están disponibles en todos los navegadores desde julio de 2015 («available across browsers since July 2015»). `numOctaves` y `stitchTiles`, desde enero de 2020. La interpolación con `in <espacio>` es más reciente («Not all browsers may have implemented every part»); MDN no mostró la tabla de compatibilidad en la lectura. Por eso va el respaldo con `@supports`.
13. **Aplicaciones comerciales.**
    - Webs corporativas o de servicios donde el movimiento distrae.
    - Landing pages ligeras.
    - Secciones de texto largo.
    - Fondos de marca con su color.
    - Fondos editoriales con textura de papel.
14. **Pruebas necesarias.**
    - Que no haya ninguna animación (`document.getAnimations()` vacío) y que dos capturas separadas en el tiempo sean idénticas.
    - Cobertura sin costuras a 390 y 1440 px.
    - Cada parámetro cambia el fondo.
    - El texto de muestra llega a 4,5:1 sobre los dos extremos y cambia de tinta con un fondo claro.
    - La tesela del grano no deja costuras visibles.
15. **Estado de evidencia.** Leídas las páginas de MDN citadas. **No encontrado en ellas:** patrones de puntos, alias de paradas duras, una explicación escrita de por qué oklab evita los grises del centro y tablas de compatibilidad. Esos puntos son adaptación propia y se verifican con las demos. **Implementado (2026-12-01)** en seis demos propias de Kinetic Prompts, validadas con `scripts/validar-animacion.mjs` en modo «fondo quieto»: `background-solid`, `background-soft-gradient`, `background-radial-halo`, `background-dot-pattern`, `background-paper-grain` y `background-light-beams`. Medido: ninguna animación y el mismo fotograma a los 1,5 s; texto a 4,5:1 o más en el peor color del fondo, con cambio de tinta sobre un fondo claro; `in oklab` en el degradado y el halo; tesela de grano con `stitchTiles='stitch'`; modo capa transparente. **No comprobado:** Safari y Firefox, ni que la tesela no deje costuras en pantallas de alta densidad (solo se miró a 1×).
