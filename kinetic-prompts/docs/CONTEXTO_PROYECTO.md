# Kinetic Prompts · contexto del proyecto para cualquier IA

Este documento es para la IA que vaya a programar el proyecto (ChatGPT, Codex, Claude, Cursor…). Léelo entero antes de tocar nada. El plan detallado y su historia están en `docs/PLAN.md`; las reglas de cada tarea, en las skills de `.claude/skills/` (son archivos Markdown normales y sirven a cualquier IA).

Estado a 2026-11-29. Rama de trabajo: `claude/magical-bell-ojszpl` del repositorio `marcossanzpantojaia-code/CODE-CLASE`, carpeta `kinetic-prompts/`.

---

## 1. Qué es la app

Kinetic Prompts es una biblioteca de **prompts para crear webs y animaciones**. Quien la usa elige un efecto, ve la demo en vivo, ajusta sus opciones (colores, duraciones…) y **copia con un clic** un prompt que pega en su IA (Claude Code, Cursor, ChatGPT…) dentro de su proyecto. La IA lo implementa.

Lo que pide el dueño del proyecto, con sus palabras:

- **«Toda la aplicación tiene que tener como cimientos los botones»**: el botón de copiar es la base. Todo prompt se copia con un clic con `CopyButton` (`components/ui/copy-button.tsx`). No escribas otro código de portapapeles.
- **«Muy, muy fácil de usar»** y que facilite crear la web.
- **«Que nuestra app pueda programar webs solo con elegir las partes»**: el **constructor** (`/crear`) deja elegir una pieza por apartado (fondos, transiciones, letras…) y compone un solo prompt para la web entera.
- Efectos de **niveles** básico, intermedio y avanzado.
- Tarjetas grandes que son el propio botón, con el **concepto** de The Prompts Factory pero **con identidad visual propia** (nunca copiar su aspecto).
- App **amplia y nutrida de conocimientos**: cada pieza sale de la biblioteca (`knowledge/`) y enseña sus consejos.
- **Todo efecto se puede cambiar de color.**
- Imágenes reales (generadas por el dueño con ChatGPT) en lugar de dibujos.
- Letra estilo iOS 16 (SF Pro del sistema, Inter de respaldo). Interfaz en **español**.
- Estética (2026-11-30, a petición del dueño): estudio claro en tinta y **acento bronce `#87653E`**, portada con menú lateral; las demos se enseñan en marcos oscuros (`--stage`).

## 2. Qué hay hecho

**Páginas:** `/` (inicio con menú lateral), `/animaciones` (biblioteca con búsqueda y panel de cada efecto), `/crear` (constructor), `/crear/vista` (la web montada), `/design` (sistema de diseño). Solo en desarrollo: `/revision` y `/revision/vista`, que añaden las piezas en IMPLEMENTADO para revisarlas. Las direcciones que no existen dan una 404 en español con caminos de vuelta (`app/not-found.tsx`). En la biblioteca, una búsqueda sin resultados dice lo buscado y propone tres apartados.

**Constructor (`/crear`):**

- Tres espacios: **Constructor**, **Pizarra** (colocar textos, botones y animaciones en cajas) y **Arquitecto final** (adapta un recurso propio a un movimiento de la biblioteca; guía local sin clave, IA opcional apagada sin `OPENAI_API_KEY`).
- El Constructor abre en un índice de apartados (`#paso-<id>`), más «Dirección visual» y «Tu texto». Se abre un apartado cada vez.
- Base de partida fija y legible: Constelación, Cortina, Pareja de tipografías y Texto que se descifra. Heros, Scroll, Objetos, Microinteracciones y 3D empiezan en «Ninguna»: las demos enseñan movimientos, no imponen un negocio.
- Una pieza por apartado. Con todas las escenas elegidas, la web montada tiene **7 capas**.
- Nombre y sector del negocio; el nombre llega a los textos de las piezas (`nameParam`). Color de marca con botones (`brandParam`). «Tu proyecto»: Next.js, Astro o HTML.
- Miniatura en vivo, «Ver en grande» y «Copiar el prompt de mi web». Aviso si el titular no llega a 4,5:1 sobre el fondo, con arreglo de un clic.
- «Ver en grande» enseña la web como en escritorio, tablet (768 px) o móvil (390 px): el marco toma el ancho del aparato, sin recargarse.
- La miniatura y «Ver en grande» cargan `/crear/vista?marco=1&espera=1` y reciben lo elegido por mensaje, no en la dirección: la web montada avisa cuando ya escucha (`kp:lista`) y el constructor se lo manda. «Abrir como página» lo lleva en la dirección hasta 8 000 caracteres; con más, el constructor lo guarda en el navegador (`localStorage`, las 5 últimas) en cuanto se abre la vista previa y la dirección solo lleva su huella (`?desde=navegador&id=…`): así se abre igual con un clic, con Ctrl+clic o con el clic central (pestaña nueva). En otro navegador sale un aviso que lleva al constructor. Ver `lib/vista-previa.ts`.
- **La web se guarda sola** (`lib/web-guardada.ts`): comprimida en la URL (`/crear?web=…`), así que recargar la conserva y el servidor la pinta desde el primer momento, y en el navegador (`localStorage`, clave `kp-constructor`). Al volver a `/crear` sin la web en la URL, el aviso «Tienes una web a medias» ofrece «Seguir con ella» (la carga del navegador, quepa o no en un enlace) o «Empezar de cero». «Copiar el enlace de mi web» la abre igual en otro navegador. Lo que llega por la URL o del navegador se comprueba con lo publicado (`leerWeb`, `webDeFirma`).
  - La URL se pone al día un cuarto de segundo después del último cambio. Mientras tanto, lo que le falta queda en la pestaña (`sessionStorage`, clave `kp-constructor-pendiente`, con la dirección en la que estaba): si se recarga antes, el constructor lo recupera al montar. Al ir a otro apartado se olvida.
  - Si la web pasa de `WEB_LIMIT` (12 000 caracteres), la URL se queda sin ella y la guarda entera la pestaña: sigue al recargar. El botón del enlace se desactiva y una nota dice cómo hacerla caber; si se pulsa justo antes de saberse, avisa en vez de copiar un enlace roto (`CopyBlockedError` con `reason: "aviso"`). Medido a mano (2026-12-05): en español, con todo lleno (Arquitecto final y 12 elementos en la Pizarra), el enlace ocupa unos 6 100 caracteres y cabe; en chino deja de caber en cuanto se llena el Arquitecto final.
  - Cada campo deja escribir lo mismo que se guarda (nombre y sector, `NOMBRE_LIMIT` = 120; opciones de texto de las piezas, `OPCION_TEXTO_LIMIT` = 300; el resto lleva su `maxLength`): si dejara más, al recargar o abrir el enlace el texto saldría cortado.
- Después de copiar el prompt, «Y ahora, en tu IA» explica qué hacer con él y «Copiar la revisión» copia un prompt de revisión (consola, móvil, contraste, movimiento reducido, teclado y cada pieza; `composeReviewPrompt`).
- `lib/compose.ts` compone el prompt: brief, orden de montaje, reglas de convivencia y una sección por pieza.

**Piezas: 43, todas VALIDADO en Chromium** (16 hechas por Claude y 27 de Codex, validadas y corregidas por Claude el 2026-11-30):

| Apartado                    | Piezas                                                                                                                                                                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Fondos (7)                  | Manchas de color, Cuadrícula de papel, Luz de ventana, Constelación de partículas, Horizonte infinito, Aurora de seda, Olas de luz (WebGL)                                                                                                             |
| Transiciones de página (12) | Apertura circular, Fundido nativo, Persianas, Cortina con borde curvo, Barrido diagonal, Relevo editorial, Cartel cinético, Mosaico de píxeles, Bandas escalonadas, Tarjeta que se convierte en página, Díptico en profundidad, Obturador de diafragma |
| Transiciones de objetos (3) | Forma que se transforma, Producto fijo y entorno que cambia, Objeto que une dos secciones                                                                                                                                                              |
| Tipografía (2)              | Pareja de tipografías, Tipografías con carácter                                                                                                                                                                                                        |
| Letras (4)                  | Texto que se descifra, Entrada suave del titular, Titular que emerge por líneas, Cascada de palabras                                                                                                                                                   |
| Heros (2)                   | Logotipo que se abre, Revelado editorial                                                                                                                                                                                                               |
| Scroll (3)                  | Tarjetas que se apilan, Zoom parallax de collage, Galería de planos                                                                                                                                                                                    |
| Microinteracciones (4)      | Botón magnético, Relleno radial, Botón con profundidad 3D, Tarjeta con foco de luz                                                                                                                                                                     |
| 3D / WebGL (6)              | Torre helicoidal, Cinta de Möbius, Órbitas de satélites, Núcleo de partículas, Anillo escultórico, Monolitos en onda                                                                                                                                   |

Cada slug, su nivel y sus fichas están en `content/animaciones/<slug>/item.json` y en `knowledge/RESEARCH_PROGRESS.md`.

**Pendiente:**

- Probar en Safari, Firefox, móviles y GPU reales (todo está validado solo en Chromium; las escenas 3D, sin GPU real).
- Medir el contraste de los fondos animados en su peor momento.
- Zoom parallax a 390 px: los marcos se estiran y el pie roza una foto.
- Antes de activar la IA del Arquitecto en producción: autenticación y cuotas persistentes.
- Revisión humana de la calidad visual de las piezas cinematográficas.

## 3. Stack y comandos

- **Next.js 16.4.6** (App Router, `cacheComponents`, Turbopack), **React 19.3** con React Compiler, **Tailwind 4** (`@theme` en `app/globals.css`), Radix UI, lucide-react.
- **Esta versión de Next.js tiene cambios que no conoces.** Lee la guía que toque en `node_modules/next/dist/docs/` antes de escribir código (lo dice `AGENTS.md`).
- El linter (React Compiler) prohíbe `useMemo` innecesarios y `setState` dentro de efectos.
- `instrumentation-client.ts` (corre antes de hidratar) calla en la consola las transiciones de página que el navegador cancela al girar el móvil o esconder la pestaña: con Next 16.4.6 salían como «Uncaught». Solo esas: los demás errores de transición siguen saliendo. El React de Next 16.5 ya las ignora; al actualizar, el archivo sobra.
- Tests: Vitest (unitarios) y Playwright 1.63. Los proyectos `escritorio` y `movil` prueban contra `next dev`; el
  proyecto `produccion` prueba `tests/e2e/produccion/` contra un build recién hecho (`next build` + `next start` en el
  puerto 3001, o el de `PORT_PRODUCCION`), porque hay cosas que solo pasan en producción, como la precarga de las rutas
  de los enlaces. `npm run test:e2e` corre los tres; `E2E_SIN_PRODUCCION=1 npx playwright test …` se salta el build
  para una pasada rápida.
- Imágenes y vídeos: `sharp` y `ffmpeg`.

```bash
npm run dev            # copia content/ a public/contenido/ y arranca
npm run lint
npm run typecheck
npm run test           # Vitest
npm run test:e2e       # Playwright (antes: npm run contenido)
npm run build
npm run format
node scripts/validar-animacion.mjs <slug>   # valida una pieza y graba su vídeo y su póster
```

Para instalar dependencias usa `npx npm@11 install …` (npm 10.9 falla al resolver peers). **No instales nada sin permiso del dueño.**

## 4. Estructura

```
app/                páginas (/, /animaciones, /crear, /crear/vista, /design)
components/
  ui/               botones, CopyButton, inputs, selector de color… (sistema de diseño)
  catalog/          galería, tarjeta-botón, panel de cada efecto, controles de opciones
  builder/          constructor, vista previa en vivo, web montada, botones de color
  site/             cabecera, iconos de apartado
lib/                content.ts (lee content/), gallery.ts, compose.ts, prompt-render.ts,
                    clipboard.ts, contrast.ts, apartados.ts, brand-colors.ts
content/animaciones/<slug>/   una carpeta por pieza (ver §5)
knowledge/          la biblioteca de conocimientos (ver §8)
scripts/            validar-animacion.mjs, sync-content.mjs, preparar-recursos.mjs
styles/tokens.css   los tokens de diseño (única fuente de verdad)
tests/e2e/          Playwright · lib/*.test.ts, styles/*.test.ts: Vitest
docs/PLAN.md        el plan completo y el registro de decisiones
.claude/skills/     reglas de trabajo por tarea (sirven a cualquier IA)
```

## 5. Cómo es una pieza

Cada pieza vive en `content/animaciones/<slug>/`:

| Archivo                  | Qué es                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `item.json`              | Datos: `title`, `summary`, `category` (un apartado de `lib/apartados.ts`), `tech`, `difficulty` 1–3, `performance`, `status`, `knowledgeRefs` (fichas), `params` (opciones: `range`, `color`, `select`, `text`), `brandParam` (el color que toma la marca), `nameParam` (opcional), `tips` (consejos de la biblioteca en lenguaje llano), `media`, `createdAt`                    |
| `prompt.md`              | El prompt con 9 secciones fijas: 1. Objetivo visual, 2. Stack, 3. Estructura, 4. Comportamiento paso a paso, 5. Parámetros configurables, 6. Responsive, 7. Accesibilidad, 8. Rendimiento, 9. Criterios de validación. Usa `{{id}}` para cada parámetro y bloques `<!-- solo: nextjs -->…<!-- fin -->` (también `astro` y `html`) para las instrucciones de cada tipo de proyecto |
| `preview/index.html`     | La demo, autocontenida, escrita desde cero (ver el contrato abajo). Recursos en `preview/recursos/` con su `RECURSOS.md` (origen y licencia)                                                                                                                                                                                                                                      |
| `media/`                 | `loop.webm`, `loop.mp4` (4–8 s, menos de 600 KB) y `poster.webp` (menos de 80 KB). Los genera el validador                                                                                                                                                                                                                                                                        |
| `validar.mjs`            | Comprobaciones propias de la pieza y `config` (`freezeAt`, `poster`, `video`)                                                                                                                                                                                                                                                                                                     |
| `VALIDACION.md`          | Informe del validador (lo escribe él)                                                                                                                                                                                                                                                                                                                                             |
| `CONSULTA_BIBLIOTECA.md` | Qué fichas se consultaron y qué decisión sale de cada una (ver §8)                                                                                                                                                                                                                                                                                                                |

**Contrato de la demo** (detalle en `.claude/skills/kp-crear-animacion/SKILL.md`):

- Va en un iframe con `sandbox="allow-scripts"`: sin cookies ni `window.top`.
- Escucha `postMessage`:
  - `{type:"kp:params", params}` aplica las opciones sin recargar.
  - `{type:"kp:replay"}` reinicia.
  - Valida el tipo de cada valor.
- Bucle:
  - Se reproduce en bucle.
  - `?loop=0` lo desactiva.
  - El bucle cierra sin salto.
- Movimiento:
  - Anima solo `transform` y `opacity`.
  - **Patrón «reloj»:** si la demo usa canvas, scroll o cálculos por fotograma, el tiempo sale de la opacidad de un `#reloj` animado con Web Animations. Así el validador congela cualquier instante con `document.getAnimations()`.
- Con `prefers-reduced-motion: reduce`:
  - Queda quieta.
  - Ofrece un botón «Reproducir» que usa un fundido.
- Solo mueve el foco tras un clic real.
- Modo capa (`?modo=capa`), para la web montada:
  - Muestra solo el efecto, con fondo transparente.
  - En las transiciones de página, avisa con `{type:"kp:covered"}` cuando tapa.
- Sin errores ni avisos en la consola.
- Funciona a 390 y a 1440 px.

**Estados:** `IMPLEMENTADO` → el validador lo pasa a `VALIDADO` o `NO VERIFICADO` (con el motivo). Solo lo `VALIDADO` sale en la galería. **Nunca marques VALIDADO a mano.**

## 6. Cómo añadir una pieza (paso a paso)

1. Busca la necesidad en `knowledge/KNOWLEDGE_INDEX.md` y lee la ficha o fichas (§8). Si no hay ficha, crea una nueva (§8).
2. Escribe `preview/index.html` desde cero siguiendo la ficha y el contrato. Las imágenes van en `preview/recursos/` con su `RECURSOS.md`.
3. Escribe `item.json` (con al menos una opción de color y `brandParam`) y `prompt.md` (las 9 secciones; cada `{{parámetro}}` tiene que existir en `params` y cada parámetro tiene que salir en el prompt).
4. Escribe `validar.mjs` con comprobaciones de lo que hace especial a la pieza (medidas reales, no solo que «se ve»).
5. `npm run contenido` y `node scripts/validar-animacion.mjs <slug>`. Arregla hasta que todo pase. Mira las capturas.
6. Escribe `CONSULTA_BIBLIOTECA.md` y añade una línea a la tabla de validaciones de `knowledge/RESEARCH_PROGRESS.md`.
7. Si la pieza tiene que verse en la web montada, añade su clave en `assemblySearch` (`components/builder/web-builder.tsx`) y su sección en `components/builder/web-assembly.tsx`.
8. `npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:e2e` y `npm run build` en verde. Comprueba los totales (cuántos pasan y cuántos fallan), no solo la última línea.

## 7. Sistema de diseño de la app

Detalle en `.claude/skills/kp-design-system/SKILL.md`. Lo vigila `styles/guardia.test.ts`.

- Solo tokens de `styles/tokens.css` (clases de Tailwind de `app/globals.css`). **Prohibidos** los colores sueltos (un hex solo en una línea marcada con `kp-permitir-hex`, y solo para contenido del usuario), los tamaños arbitrarios, las sombras, los degradados y los emojis en la interfaz.
- Espaciado en la escala {0, 1, 2, 3, 4, 6, 8, 12, 16, 24}.
- Un único acento (`--accent`, bronce) solo en lo pulsable o activo.
- Todo componente tiene reposo, hover, foco visible (anillo de 2 px), activo, deshabilitado y cargando.
- Las demos de `content/` tienen identidad propia: no usan los tokens de la app.

## 8. La biblioteca de conocimientos (`knowledge/`)

Es la base de todo lo que hace la app: **cada pieza nace de una o varias fichas**. Son unas 166 fichas técnicas (animaciones, transiciones, scroll, GSAP, accesibilidad, rendimiento, UX, recetas…) con sus fuentes y su nivel de evidencia.

**Cómo consultarla:**

1. Empieza **siempre** por `knowledge/KNOWLEDGE_INDEX.md`: la tabla de fichas y la «búsqueda por necesidad». **No cargues la biblioteca entera.**
2. Si hace falta, `knowledge/integration/LIBRARY_MANIFEST.json` lista todas las fichas con su ruta y su título.
3. Lee solo las fichas que pide la tarea. Cada ficha tiene 15 campos (fuente, explicación, parámetros, código propuesto, problemas habituales, accesibilidad, pruebas, **estado de evidencia**…).
4. Fíjate en el estado y en las etiquetas: **[OBS]** visto, **[MED]** medido, **[CALC]** calculado, **[EST]** estimado, **[COD]** leído en el código. Lo que pone «adaptación propuesta; no ejecutada» no está probado.

**Qué tienes que hacer con ella en cada pieza:**

- Aplicar sus decisiones (parámetros medidos, problemas que evitar, accesibilidad) y dejarlo escrito en `CONSULTA_BIBLIOTECA.md`: necesidad → ficha → decisión → archivo, si se copió código (no) y si es adaptación propia.
- Pasar sus consejos, en lenguaje llano, a `tips` de `item.json` (se ven en el panel de cada efecto).
- Citar las fichas en `knowledgeRefs` (el test comprueba que existen).

**Reglas que no se rompen:**

- **No modifiques las fichas existentes.** Con permiso del dueño (2026-11-26) se pueden **añadir fichas nuevas**:
  - Usa la plantilla `knowledge/_templates/FICHA_TECNICA.md`.
  - Usa solo fuentes oficiales o primarias, leídas de verdad. Cita la URL y la fecha. Lo que no se pudo leer se dice; no se rellena de memoria.
  - Empieza en estado `INVESTIGADO` o `PROPUESTO`. Pasa a `IMPLEMENTADO` cuando una demo propia la valida.
  - Después, actualiza `KNOWLEDGE_INDEX.md` (el recuento y la tabla), añade una línea en `RESEARCH_PROGRESS.md` y regenera el manifiesto con `cd knowledge && python3 -I integration/tools/library_check.py . --write-manifest`.
- **No copies código de las fuentes**, aunque sea MIT: las demos se escriben desde cero.
- **Nunca marques nada como VALIDADO sin evidencia ejecutada** (el validador).
- **Presupuesto 0 €.** No automatices YouTube. No instales herramientas sin autorización.
- **Distingue siempre** lo propuesto de lo probado, también en los prompts y en los informes.

**Hallazgos que conviene saber** (salieron de validar las piezas):

- Si un iframe y su documento no declaran el mismo `color-scheme`, el navegador pinta el marco opaco (blanco). Por eso los iframes de la app llevan `scheme-light`.
- Las fuentes (`@font-face`) y las máscaras CSS se piden con CORS. En un iframe con `sandbox` solo cargan porque `next.config.ts` envía `Access-Control-Allow-Origin: *` en `/contenido/`. Prueba las demos por http, nunca con `file://`.
- No pongas `will-change: transform` en algo que se escala mucho (×40): se rasteriza una vez y deja restos.
- El suavizado de un borde redondo cae medio píxel fuera de la caja que se repinta: `outline: 1px solid transparent` lo evita.
- Divide el texto por líneas después de `document.fonts.ready`, y con límites de `clamp()` en `rem` para que funcione el zoom.

**Hallazgos de la app:**

- En producción, el HTML del constructor llega tarde (detrás de los datos de todas las piezas). Si mientras tanto cambia el valor de un contexto que lo envuelve, React no lo hidrata: tira el HTML del servidor y lo vuelve a montar en el navegador. Por eso `ToastProvider` deja la app fuera del proveedor de Radix, cuyo contexto cambia al montar la zona de avisos. Lo vigila `tests/e2e/produccion/hidratacion.spec.ts`.
- En desarrollo, React simula desmontar cada componente nada más montarlo. No guardes datos para después de recargar confiando en que la limpieza de un efecto no se ejecute: léelos al montar, antes que cualquier efecto (así lo hace `WebBuilder` con lo pendiente de la pestaña).
- No metas en una dirección texto de la persona sin tope: los servidores rechazan las peticiones de más de unos 14-16 KB (error 431) y, en chino o japonés, cada carácter ocupa 9 en la dirección. Así fallaba la vista previa con el Arquitecto final lleno (48 KB).
- Todo está probado solo en Chromium: en este entorno no están instalados Firefox ni WebKit (hace falta permiso del dueño para descargarlos).

## 9. Forma de trabajar

- Todo en español: la interfaz, los textos, los commits y las respuestas al dueño.
- Trabaja en la rama `claude/magical-bell-ojszpl`. No abras pull requests si no te lo piden.
- Antes de dar algo por terminado: lint, typecheck, tests unitarios, e2e y build en verde, y revisa las capturas.
- Cuenta las cosas como son: qué está probado, qué no y por qué. Si algo falla, dilo con el dato.
- Prioridad del dueño: **seguir con la app** (piezas, constructor, funciones) más que retocar la interfaz.
