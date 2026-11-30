# Consulta de biblioteca — Relevo editorial

## 1. Encargo

Estudiar The Prompts Factory, añadir elección horizontal y comenzar una transición con más trabajo de composición y ritmo. Pieza propia, nivel intermedio, perfil ambos, estado IMPLEMENTADO. Biblioteca v0.32.0 y ampliaciones del proyecto.

## 2. Necesidades → fichas

| Necesidad | Ficha leída | Evidencia |
|---|---|---|
| Cobertura por paneles sin costuras | `knowledge/transitions/MASK-002-mascaras-svg-de-persianas-y-rejillas.md` | IMPLEMENTADO en otra microdemo; esta variante no está medida |
| Curva guía y secundarios con tiempos propios | `knowledge/animations/EDIT-001-edicion-de-transiciones-de-motion-design-a-la-web.md` | IMPLEMENTADO como animática de otra escena; no certifica este acabado |
| Alternativa al desplazamiento grande | `knowledge/accessibility/A11Y-001-reduced-motion.md` | INVESTIGADO |

## 3. Aplicación

MASK-002 aporta cobertura, solape y reconstrucción de geometría; aquí son tres ventanas DOM con paneles sesgados. EDIT-001 aporta una curva compartida, desfases y un rótulo que acompaña con otra duración. A11Y-001 aporta reposo y fundido reducido. Se aplican en preview/index.html, prompt.md, tips y las medidas propuestas de validar.mjs. Las constantes y la geometría son decisiones propias.

Se observó la web pública https://thepromptsfactory.com/ el 2026-11-29: catálogo de vistas previas, filtros y la grabación «OFFBEAT — Diagonal panels», incluyendo un fotograma en movimiento y otro pausado. Se estudió la importancia de composición, paneles escalonados y tipografía. No se copiaron ni descargaron su código, prompts, vídeos o imágenes. No se accedió a recursos de implementación ni al contenido que requiere cuenta. Esta pieza no reproduce su diseño, su paleta, su maqueta ni su coreografía exacta. No se afirma calidad equivalente sin revisión visual humana.

## 4. Descartadas

No se usan fotografías del sitio de referencia ni café por defecto. Se eligió un recurso gráfico nativo y personalizable, sin representar un sector. La navegación horizontal se implementa aparte con controles de teclado y las recomendaciones de `knowledge/accessibility/A11Y-007-carrusel-accesible.md`, también leída; no forma parte del motor de esta demo.

## 5. Verificaciones y versiones

Sin nuevas dependencias. Demo con APIs nativas. Se leyeron las guías locales de Next.js sobre componentes cliente para el selector de la app. No se confunde la grabación observada con una demo interactiva ejecutada ni se atribuyen métricas de la biblioteca a esta pieza.

## 6. Pruebas

Se escriben comprobaciones de geometría sesgada, orden, contraste, mensajes y movimiento reducido. No se ejecutan. No se generan medios ni VALIDACION.md. Observaciones manuales y comandos en CAMBIOS_CODEX.md. No hay recursos externos que requieran RECURSOS.md.

## 7. Para Claude

Revisar continuidad visual, ritmo del relevo y legibilidad del rótulo, todos los ángulos, coste de superficies en móvil, reinicios y preferencia reducida. Medir costuras a distintos DPR antes de publicar. Valorar el acabado frente a la referencia sin darlo por equivalente.
