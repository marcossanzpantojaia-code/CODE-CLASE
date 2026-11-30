# CONSULTA_BIBLIOTECA — Zoom parallax de collage

Registro de la implementación inicial. Después, con autorización expresa del usuario, se instalaron las dependencias existentes y se arrancó la aplicación para mostrar el constructor completo. No se ejecutaron las comprobaciones de esta pieza ni el validador; conserva el estado IMPLEMENTADO. Detalles en la actualización de `CAMBIOS_CODEX.md`.

## 1. Encargo

- Segunda pieza del apartado Scroll: entrar en una imagen de un collage siguiendo ZOOM-001. Nivel intermedio, perfil de ambos tipos de web.
- Biblioteca: `knowledge/KNOWLEDGE_INDEX.md`, versión 0.32.0, con incorporaciones posteriores del proyecto. Consulta por la necesidad «Entrar en una imagen / collage al hacer scroll».
- Stack de la demo: HTML, CSS sticky, JavaScript nativo y Web Animations. Sin dependencias añadidas ni instaladas. El proyecto declara Next.js 16.4.6 y React 19.3; no se han ejecutado ni comprobado sus versiones instaladas.
- Estado de esta pieza: **IMPLEMENTADO**. Por instrucción expresa del usuario no se ha ejecutado la app, ningún validador ni los tests.
- La clave `scroll: "s"` y la sección de Scroll ya están en el constructor. El usuario confirmó conservar una pieza por apartado y el recuento de 7 capas. No se cambia la arquitectura ni se añade otra sección simultánea.

## 2. Necesidades → fichas

| Necesidad | Ficha | Ruta | Estado y evidencia leídos | Versiones y adaptación |
|---|---|---|---|---|
| Collage con zoom y dispersión | ZOOM-001 | knowledge/scrolltrigger/ZOOM-001-zoom-parallax-sticky.md | INVESTIGADO; código inspeccionado y demo del autor medida en el lote 5 | Fuente framer-motion 10.18 / Next 14; propuesta GSAP 3.15. Aquí se adapta la geometría a JS nativo, sin cargar esos motores |
| Evitar grandes movimientos cuando se pide reducirlos | A11Y-001 | knowledge/accessibility/A11Y-001-reduced-motion.md | INVESTIGADO; documentación oficial analizada, con límites de evidencia señalados por la propia ficha | Se aplica el principio de collage estático y fundido breve, sin GSAP ni Lenis |

## 3. Aplicación

| Ficha | Decisión tomada | Archivo y ubicación | ¿Copia código de la fuente? | Adaptación propia |
|---|---|---|---|---|
| ZOOM-001 §5 y mediciones del lote 5 | Contenedor 300vh, escena sticky 100vh y siete capas del tamaño del viewport, con origen central común | preview/index.html: `#recorrido`, `.escena`, `.capa-zoom` | No | Sí |
| ZOOM-001 §7–8 | Una sola interpolación lineal; escalas de referencia 4, 5, 6, 5, 6, 8 y 9. Central configurable al 22–32 %, con escala final inversa. Intensidad exterior configurable al 0,6–1,4 × | preview/index.html: `paint`; item.json; prompt.md | No | Sí |
| ZOOM-001 §10–11 | Recorte dentro del sticky, fotos locales reutilizadas y ninguna promoción permanente con `will-change` | preview/index.html; preview/recursos/RECURSOS.md | No | Sí |
| ZOOM-001 §14 | Proponer medidas de cobertura, dispersión y reversibilidad a 390, 768 y 1440 px | validar.mjs | No | Sí, comprobaciones escritas y sin ejecutar |
| A11Y-001 §4, §7 y actualización sobre ZOOM-001 | Collage estático sin recorrido largo; el clic en «Reproducir» alterna una imagen mediante opacidad de 160 ms, sin escalar ni desplazar | preview/index.html: `syncMotion`, listener del botón; prompt.md §7 | No | Sí |

El HTML se ha escrito desde cero. El ejemplo `scroll-stacking-cards` se leyó para entender el contrato del reloj y los helpers del validador; no se ha modificado. Las fotografías se copiaron como recursos autorizados, no como código de la fuente técnica.

## 4. Fichas consultadas y descartadas

Ninguna ficha técnica adicional. No se cargó la biblioteca completa ni se consultaron las fuentes externas de ZOOM-001. No se atribuyen a esta implementación las mediciones que la ficha recoge de la demo del autor.

## 5. Verificaciones en documentación oficial

No se realizó una nueva consulta externa ni una verificación ejecutada. Se han usado las descripciones y las limitaciones de evidencia de las dos fichas leídas, el contrato local y el ejemplo existente. No se usa ninguna API nueva de Next.js. La carpeta `node_modules/next/dist/docs/` no venía en el ZIP; no se ha instalado nada para obtenerla.

## 6. Pruebas

Todas las comprobaciones siguientes están **pendientes de ejecución por Claude**:

| Comprobación propuesta | Archivo o herramienta prevista | Resultado actual | Artefacto |
|---|---|---|---|
| Escalas lineales y desplazamiento geométrico desde el centro común | validar.mjs | No ejecutada | Código de comprobación |
| Cobertura central y salida de las fotos exteriores: 3 anchos × 3 tamaños × 3 intensidades | validar.mjs | No ejecutada | Código de comprobación |
| Sticky real, altura de 300vh y seguimiento de scroll hacia delante y atrás | validar.mjs | No ejecutada | Código de comprobación |
| Reversibilidad geométrica y capturas idénticas al cerrar el ciclo | validar.mjs | No ejecutada | Código de comprobación |
| Reposo con loop=0, entradas inválidas y límites de parámetros | validar.mjs | No ejecutada | Código de comprobación |
| Movimiento reducido, clic con foco conservado y fundido sin transformaciones | validar.mjs | No ejecutada | Código de comprobación |
| Transparencia del modo capa, rótulos ocultos e imágenes cargadas | validar.mjs | No ejecutada | Código de comprobación |
| Contrato general, consola, parámetros, repetición, vídeo y póster | scripts/validar-animacion.mjs, existente y sin modificar | No ejecutada | Sin VALIDACION.md ni media generada |
| Lint, tipos, unitarios, e2e, build y sincronización de contenido | Comandos del proyecto | No ejecutados por instrucción del usuario | Ninguno |
| Nitidez final, composición, Safari, Firefox y móvil real | Revisión visual futura | No realizada | Ninguno |

Solo se ha revisado el texto del código y los documentos, sin abrir ni ejecutar la demo.

## 7. Propuestas para la biblioteca

No se propone cambiar el estado de ninguna ficha. Se añadió únicamente una entrada **IMPLEMENTADO** en `knowledge/RESEARCH_PROGRESS.md`, con las ejecuciones pendientes indicadas. Ninguna ficha existente se ha modificado.
