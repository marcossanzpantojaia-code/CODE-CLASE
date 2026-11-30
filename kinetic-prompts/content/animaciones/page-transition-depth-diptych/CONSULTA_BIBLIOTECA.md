# Consulta de biblioteca — Díptico en profundidad

## 1. Encargo

Segunda transición con composición y coreografía más elaboradas. Pieza propia, nivel 3, perfil ambos, estado IMPLEMENTADO. Sin recursos externos ni dependencias nuevas. Biblioteca v0.32.0 y ampliaciones.

## 2. Necesidades → fichas

| Necesidad | Ficha leída | Evidencia |
|---|---|---|
| Cambio de plano y percepción de profundidad | `knowledge/transitions/SECT-001-transicion-seccion-perspectiva.md` | INVESTIGADO; su implementación es 2D, no perspectiva real |
| Secundarios con tiempos distintos | `knowledge/animations/EDIT-001-edicion-de-transiciones-de-motion-design-a-la-web.md` | IMPLEMENTADO en otra animática |
| Eliminar giros grandes en modo reducido | `knowledge/accessibility/A11Y-001-reduced-motion.md` | INVESTIGADO |

## 3. Aplicación

SECT-001 aporta el principio de cambio de escena mediante planos que se giran. Se distingue expresamente de la variante propia: aquí se calcula perspectiva CSS y rotateY de dos bisagras, sin usar su código ni atribuirle esa geometría 3D. EDIT-001 aporta tiempos distintos para palabras y sello; A11Y-001, reposo y fundido reducido. Decisiones en demo, prompt, tips y medidas propias.

Se reutiliza el controlador propio escrito en esta sesión. No se copian fuentes, código, prompts, imágenes ni vídeos de The Prompts Factory o de las fichas. Las palabras son contenido de demostración y no imponen sector ni sección al proyecto receptor.

## 4. Descartadas

No se usa WebGL ni modelos de producto: la profundidad se construye con dos planos CSS, suficientes para este gesto. No se incorporan bibliotecas del stack original de SECT-001.

## 5. Verificaciones y versiones

APIs nativas. Sin nuevas consultas externas; se continúa el estudio visual ya documentado en docs/ANALISIS_REFERENCIA_SELECTOR.md. La evidencia ajena y las medidas de su animática no se trasladan a esta pieza.

## 6. Pruebas

Se proponen medidas reales de cierre, bisagras, profundidad, texto y contraste, mensajes y movimiento reducido. No se ejecutan ni se generan medios o VALIDACION.md. Las observaciones manuales se registran en CAMBIOS_CODEX.md.

## 7. Para Claude

Revisar Safari y móvil real, unión central a distintos DPR, backface, texto durante el giro y coste de superficies. Medir profundidad y cobertura, comprobar foco y juzgar el acabado antes de publicar.
