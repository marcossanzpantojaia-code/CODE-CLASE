# Consulta de biblioteca — Cartel cinético

## 1. Encargo

Añadir transiciones con más composición y coreografía tras el estudio visual previo de The Prompts Factory. Pieza propia, nivel 2, perfil ambos, estado IMPLEMENTADO. Sin imágenes ni dependencias nuevas. Biblioteca v0.32.0 y ampliaciones.

## 2. Necesidades → fichas

| Necesidad | Ficha leída | Evidencia |
|---|---|---|
| Cambio de escena con escala y giro | `knowledge/transitions/SECT-001-transicion-seccion-perspectiva.md` | INVESTIGADO; artículo y código leídos, demo original no vista |
| Curva guía y secundarios desfasados | `knowledge/animations/EDIT-001-edicion-de-transiciones-de-motion-design-a-la-web.md` | IMPLEMENTADO en otra animática; no equivale a validar este cartel |
| Alternativa al giro y desplazamiento grande | `knowledge/accessibility/A11Y-001-reduced-motion.md` | INVESTIGADO |

## 3. Aplicación

SECT-001 → adaptar escala y giro de secciones 2D a un cartel temporal, con tamaño completo en la cobertura. EDIT-001 → tres pistas de texto y una órbita con tiempos propios sobre un reloj común. A11Y-001 → rama quieta y fundido manual. Se aplica en demo, prompt, tips y medidas propuestas.

Se reutiliza el controlador escrito por Codex para las piezas nuevas de esta sesión. No se copia código de las fuentes ni recursos, vídeos o prompts de la referencia. La composición, geometría y tipografía son propias, sin representar un negocio concreto.

## 4. Descartadas

Se descartan fotos de producto y texturas externas: el protagonista es la tipografía y puede recibir el nombre de marca. No se consultaron otras fichas para atribuirles este gesto.

## 5. Verificaciones y versiones

Sin librerías nuevas. Web Animations y CSS nativos; la ficha original de SECT-001 usa otro stack, que aquí no se incorpora. La referencia visual se documentó en docs/ANALISIS_REFERENCIA_SELECTOR.md; no se afirma equivalencia de acabado.

## 6. Pruebas

Se escriben medidas de cobertura, coreografía, parámetros, contraste, mensajes y rama reducida, sin ejecutarlas. No hay medios ni VALIDACION.md. Las observaciones manuales se registran en CAMBIOS_CODEX.md.

## 7. Para Claude

Revisar ajuste de titulares largos, tamaño al hacer zoom de texto, rotación y rasterizado, cobertura en extremos y ritmo visual. Comparar el acabado de forma humana y ejecutar el validador antes de publicar.
