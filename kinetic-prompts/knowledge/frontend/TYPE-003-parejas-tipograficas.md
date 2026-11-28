---
id: TYPE-003
titulo: Parejas tipográficas para la web — cómo elegir dos familias (contraste, superfamilia, display + texto), cuatro parejas gratuitas OFL y cómo cargarlas en Next.js, Astro y HTML
categoria: frontend
estado: IMPLEMENTADO
evidencia: ARTICULO_AUTOR_ANALIZADO (Butterick, «Mixing fonts»; Google Design, «Choosing Web Fonts: A Beginner's Guide», leídos el 2026-11-28) + DOCUMENTACION_OFICIAL_ANALIZADA (Next.js 16.4.6 `next/font`, leída en node_modules/next/dist/docs; Astro «Using custom fonts», leída el 2026-11-28) + DEMO_INSPECCIONADA propia (Kinetic Prompts, content/animaciones/typography-pairs: validada con Playwright en Chromium)
versiones: Fontsource 5.3.0 (WOFF2, subconjunto latino); Next.js 16.4.6; Astro (la página no indica versión); Chromium 153 en la prueba
perfil: ambos
ultima_revision: 2026-11-28
---

# TYPE-003 · Parejas tipográficas

1. **Nombre y finalidad.** Elegir dos familias que funcionen juntas (una para los títulos y otra para el texto), y cargarlas bien. Completa TYPE-001 (tamaños, medida, carga de fuentes) y TYPE-002 (escala fluida).

2. **Fuentes.**
   - Matthew Butterick, *Practical Typography*, «Mixing fonts»: https://practicaltypography.com/mixing-fonts.html (sin fecha).
   - Google Design, «Choosing Web Fonts: A Beginner's Guide»: https://design.google/library/choosing-web-fonts-beginners-guide (sin autor ni fecha en la página; cita a varios diseñadores de tipos).
   - Next.js 16.4.6, «Font Module» y «Font Optimization»: `node_modules/next/dist/docs/01-app/03-api-reference/02-components/font.md` y `01-getting-started/13-fonts.md`.
   - Astro, «Using custom fonts»: https://docs.astro.build/en/guides/fonts/.
   - **No leída:** la lección «Pairing typefaces» de Google Fonts Knowledge (https://fonts.google.com/knowledge/choosing_type/pairing_typefaces). Pinta su texto con JavaScript y la herramienta de lectura solo obtuvo el título. No se cita.

3. **Ubicación.** Butterick: todo el capítulo. Google Design: apartados sobre parejas, longitud del texto y tamaños. Next.js: tabla de opciones (`variable`, `display`, `preload`, `adjustFontFallback`) y «Using Multiple Fonts». Astro: configuración `fonts`, componente `<Font />` y precarga.

4. **Resultado.** Una web con dos voces claras: una fuente se ve de lejos (titulares) y otra se lee sin esfuerzo (texto). Cada una tiene siempre el mismo papel.

5. **Principios (de las fuentes).**
   - **Mezclar es opcional** [Butterick]: «Mixing fonts is never a requirement—it's an option». Una sola familia, con tamaños, negrita y cursiva, llega muy lejos.
   - **Rendimientos decrecientes** [Butterick]: casi todos los documentos admiten una segunda fuente, pocos una tercera y casi ninguno cuatro.
   - **Contraste o parecido** [Google Design]: «Some pairings work well due to their contrast, while other pairings thrive on similarity». Las diferencias marcadas dan dinamismo; los estilos de una superfamilia, cohesión.
   - **La regla «serifa con sans» no es obligatoria** [Butterick]: dos fuentes distintas y reconocibles pueden mezclarse, y a veces «lower contrast between fonts can be more effective than higher contrast» (los periódicos usan dos serifas).
   - **Un papel fijo para cada fuente** [Butterick]: una para el texto y los titulares; otra para los márgenes, o para las cifras de una lista.
   - **Nunca dos fuentes en un mismo párrafo** [Butterick]: «It rarely works to have multiple fonts in a single paragraph». Se cambia entre bloques.
   - **Display para titular, sobria para el texto** [Google Design]: si el titular usa una fuente singular, el texto necesita algo «toned-down and familiar». Las fuentes decorativas «can be difficult to read at length».
   - **Texto largo** [Google Design]: a partir de unos cinco párrafos, recomienda una serifa («easy on the eyes for longer reading»). Las sans, por su ojo medio alto, se leen bien a tamaños pequeños.
   - **Cobertura de caracteres** [Google Design]: comprobar el latín extendido y otras escrituras. Si faltan, la traducción automática provoca el «ransom note effect» (letras de otra fuente mezcladas).
   - **Misma diseñadora o diseñador** [Butterick]: emparejar fuentes del mismo autor es el método «de receta» que recomienda (sus ejemplos son de pago).

6. **Tecnologías y dependencias.** Fuentes de Google Fonts con licencia SIL OFL 1.1, servidas desde la propia web en WOFF2: con `next/font/google`, con la API `fonts` de Astro o con archivos de los paquetes de Fontsource (5.3.0). No hace falta ninguna librería de animación.

7. **Procedimiento.**
   1. Elegir el criterio: contraste (sans + serifa), superfamilia o display + texto sobrio. Y la opción sin descargas (fuentes del sistema), si la marca lo permite.
   2. Definir dos variables (`--fuente-titulos`, `--fuente-texto`) con su pila de reserva y usarlas en todo el CSS.
   3. Cargar solo los archivos que se usan: el peso del titular y el texto en normal y cursiva. Subconjunto latino.
   4. Precargar solo la fuente del titular.
   5. Probar con texto real en español: ñ, acentos, ¿ ¡ y « ».

8. **Parejas probadas** (demo `typography-pairs`).

   | Pareja | Criterio | Fuente del criterio | Archivos (WOFF2 latino) |
   |---|---|---|---|
   | Libre Franklin 700 + Libre Baskerville 400 | Contraste: sans para títulos, serifa para el texto | Google Design (ejemplo de contraste) | 56 KB |
   | Alegreya 700 + Alegreya Sans 400 | Superfamilia: misma estructura, con y sin serifa | Google Design (ejemplo de parecido) | 70 KB |
   | DM Serif Display 400 + DM Sans 400 | Display para titular, sans sobria para el texto | Google Design (principio display + texto) | 52 KB |
   | Fuentes del sistema (800 + 400) | Una sola familia; la jerarquía sale del peso | Butterick («mezclar es opcional»); TYPE-001 (`system-ui` no descarga) | 0 KB |

   - **Licencias:** las seis familias tienen licencia OFL-1.1 según los paquetes de Fontsource 5.3.0 (`package.json` y `LICENSE`).
   - **Autoría:** la licencia de DM Serif Display cita a Adobe (Source, con nombre reservado) y a Google, y la de DM Sans al proyecto DM Fonts. **No** se afirma que la pareja DM sea del mismo diseñador.

9. **Código.**
   - **Next.js** (de la documentación oficial; los nombres de la pareja son una adaptación): `const titulos = Libre_Franklin({ subsets: ["latin"], variable: "--fuente-titulos" })`. Las clases `.variable` van en `<html>`. Opciones: `display` vale `'swap'` por defecto. `adjustFontFallback` está activado por defecto en `next/font/google` y crea una fuente de reserva ajustada que reduce el CLS. `preload` está activado por defecto. Hay que indicar `weight` si la familia no es variable. La documentación recomienda «Use multiple fonts conservatively».
   - **Astro** (de la documentación oficial): en `astro.config`, `fonts: [{ provider: fontProviders.fontsource(), name: "Roboto", cssVariable: "--font-roboto" }]`. En el `<head>`, `<Font cssVariable="--font-roboto" preload />`. Astro descarga las fuentes y las sirve desde la web. La página pide precargar con moderación, solo lo que se ve arriba del todo. Genera fuentes de reserva optimizadas (`optimizedFallbacks`).
   - **HTML** (adaptación propia, según TYPE-001): un `@font-face` por archivo con `font-display: swap` y `<link rel="preload" as="font" type="font/woff2" crossorigin>` solo para la fuente del titular.

10. **Problemas habituales.**
    - Tres o más familias.
    - Mezclar dos fuentes dentro de un párrafo.
    - Usar una display en el texto largo.
    - Elegir una fuente sin ñ ni acentos.
    - Cargar seis pesos que no se usan.
    - Hacer `@import` de Google Fonts en el CSS: retrasa la carga y envía la IP de cada visita a Google (LEGAL-001, TYPE-001 lote 15).
    - **Iframes con `sandbox`** [observado en la demo]: las fuentes se piden con CORS. En un iframe sin `allow-same-origin` (origen opaco), los WOFF2 de la misma web no cargan si el servidor no envía `Access-Control-Allow-Origin`. Kinetic Prompts lo resuelve con `headers()` en `next.config.ts` para `/contenido/`.
    - **Límites en px en el `clamp()`** [observado en la demo]: con límites en px, el titular apenas crece con el zoom del texto (56,9 → 60,8 px al 200 %). En `rem` crece (56,9 → 84,3 px).

11. **Rendimiento y accesibilidad.**
    - Unos 50–70 KB por pareja en WOFF2 latino, o 0 KB con las fuentes del sistema.
    - Precargar solo la fuente del titular; las demás llegan con `swap`.
    - Contraste de 4,5:1 en el texto y en el acento pequeño.
    - Tamaños en `rem` (WCAG 1.4.4).

12. **Compatibilidad.** WOFF2, `font-display` y las variables CSS funcionan en los navegadores actuales. `text-wrap: balance` no está en todos los navegadores: es una mejora progresiva (no verificado aquí en MDN).

13. **Aplicaciones.** La base tipográfica de cualquier web del constructor, que se monta la primera (BUILD_ORDER de Kinetic Prompts).

14. **Pruebas.** Las de la demo, en `validar.mjs`:
    - Cada pareja carga sus dos fuentes y estas cubren «Ññ Áé Íó Úü ¿? ¡!» (`document.fonts.check`).
    - Solo se descargan los archivos de la pareja: 3 a 1280 px y 2 en móvil, donde no hay cursiva.
    - Las fuentes del sistema no descargan nada.
    - El bucle cierra al fotograma.
    - El titular crece con el zoom del texto.

    Pendiente: CLS medido en una web real, Safari y Firefox.

15. **Estado de evidencia.**
    - Leído: los dos artículos completos, la documentación de Next.js en el proyecto y la de Astro.
    - No leído: la lección de Google Fonts Knowledge.
    - Demo propia validada en Chromium (25/25).
    - El código de Next.js y Astro del prompt **no se ha ejecutado** en un proyecto de esos frameworks: se basa en la documentación.
