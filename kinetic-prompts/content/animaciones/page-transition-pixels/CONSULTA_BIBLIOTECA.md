# Consulta de biblioteca — Mosaico de píxeles

## 1. Encargo

Añadir otra transición de página a petición del usuario. Biblioteca 0.32.0 con ampliaciones del proyecto. Perfil: ambos. Implementación propia con JavaScript, CSS Grid y Web Animations, sin nuevas dependencias. Estado: IMPLEMENTADO.

## 2. Necesidades → fichas

| Necesidad | Ficha y ruta | Evidencia leída |
|---|---|---|
| Cobertura pixelada | `knowledge/transitions/PIX-001-transicion-pixelada.md` | INVESTIGADO; código y artículo, demo no vista |
| Solape contra costuras | `knowledge/transitions/MASK-002-mascaras-svg-de-persianas-y-rejillas.md` | IMPLEMENTADO en otra microdemo; medidas de costuras documentadas |
| Navegación, foco y contenido saliente | `knowledge/transitions/PT-001-transiciones-de-pagina-paralelas.md` | INVESTIGADO; artículo y código leídos, sin ejecución |
| Alternativa sin grandes movimientos | `knowledge/accessibility/A11Y-001-reduced-motion.md` | INVESTIGADO; documentación analizada |

## 3. Aplicación

| Ficha | Decisión propia | Archivo |
|---|---|---|
| PIX-001 | Rejilla de color con orden fijo disperso o diagonal. Se sustituye la aparición instantánea por interpolación gradual de opacidad; no se reproduce el timing de la fuente | `preview/index.html`, `prompt.md` |
| MASK-002 | Solape estático de 1 px del mismo color, para proponer una cobertura sin costuras | `preview/index.html`, `validar.mjs` |
| PT-001 | Una sola ejecución, cambio mientras está cubierto, contenido inerte y foco solo tras clic real. No se usa su motor paralelo, su router ni GSAP | `preview/index.html`, `prompt.md` |
| A11Y-001 | Reposo reducido y fundido completo de 320 ms con botón Reproducir. El modo capa responde a la navegación con ese fundido | `preview/index.html` |

No se copia código de ninguna fuente. El HTML está escrito desde cero, con una maqueta equivalente a «alba» para comparar transiciones. No se usan imágenes, fuentes externas ni recursos descargados. La permutación del orden se fija con una semilla propia y se reconstruye solo al cambiar geometría u opciones.

## 4. Descartadas

CSS-002 y MASK-001 se leyeron para la otra transición del mismo encargo; no son la base del mosaico. No se carga el resto de la biblioteca.

## 5. Documentación y versiones

No se consultaron nuevas fuentes externas. Se usan primitivas nativas sin trasladar las dependencias framer-motion de la fuente. Las medidas citadas en las fichas pertenecen a sus implementaciones previas y no prueban esta demo.

## 6. Comprobaciones pendientes

`validar.mjs` propone cinco comprobaciones: cobertura por píxeles en dos anchos, escalonado y repetibilidad, reconstrucción y límite de 480 nodos, aviso único con opacidad completa y cierre del ciclo sin autoplay. No se ha ejecutado este archivo ni el validador general. No hay medios ni VALIDACION.md. Las revisiones manuales que se realicen se anotan en CAMBIOS_CODEX.md; no cambian el estado.

## 7. Para Claude

Revisar costuras en DPR alto y riesgo de destellos, coste de hasta 480 opacidades, resize a mitad de transición y comportamiento del foco. Añadida una línea IMPLEMENTADO a RESEARCH_PROGRESS.md, sin modificar fichas técnicas.
