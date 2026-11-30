# Consulta de biblioteca — Barrido diagonal

## 1. Encargo

Continuar añadiendo transiciones y mostrar la aplicación completa en vista previa. Biblioteca 0.32.0 con ampliaciones del proyecto. Perfil: ambos. Implementación propia con CSS, JavaScript y Web Animations, sin dependencias nuevas. Estado IMPLEMENTADO.

## 2. Necesidades → fichas

| Necesidad | Ficha | Evidencia |
|---|---|---|
| Cubrir una escena con una forma opaca | `knowledge/transitions/MASK-002-mascaras-svg-de-persianas-y-rejillas.md` | IMPLEMENTADO en una microdemo anterior; esta variante diagonal no está medida |
| Coordinar navegación, foco y contenido inerte | `knowledge/transitions/PT-001-transiciones-de-pagina-paralelas.md` | INVESTIGADO; artículo y código leídos |
| Alternativa a un desplazamiento grande | `knowledge/accessibility/A11Y-001-reduced-motion.md` | INVESTIGADO; documentación analizada |

## 3. Aplicación

MASK-002 aporta el principio de cobertura y la atención a las costuras; se adapta a una sola forma inclinada, calculando su tamaño por la diagonal y trasladándola con transform. PT-001 aporta la coordinación de páginas y el foco tras acciones reales, sin usar su motor paralelo ni sus dependencias. A11Y-001 fundamenta la rama estática y el fundido reducido. Decisiones aplicadas en `preview/index.html`, `prompt.md` y `validar.mjs`.

No se copia código de las fuentes. Se reutiliza el controlador escrito por Codex para las nuevas demos de esta sesión; no se modifica ninguna pieza validada. La geometría diagonal y las fórmulas son adaptación propia. No hay imágenes, recursos externos ni archivos RECURSOS.md que atribuir.

## 4. Descartadas

SECT-001 y CLIP-001 se leyeron para valorar alternativas. Tratan secciones ligadas al scroll; no son la base de este barrido de navegación. No se les atribuye la geometría diagonal.

## 5. Documentación y versiones

Sin nuevas consultas externas ni nuevas librerías. Se leyeron las guías locales de Next.js para la vista de revisión, no para el motor de la demo, que es independiente de React y Next.js.

## 6. Pendientes

Se proponen medidas de cobertura en distintos ángulos y viewports, desaparición en los extremos, sentido de movimiento, mensajes y número de relojes. El validador y las comprobaciones no se ejecutan. No hay vídeo, póster ni VALIDACION.md. Las observaciones manuales se anotan en CAMBIOS_CODEX.md sin cambiar el estado.

## 7. Para Claude

Revisar la cobertura de las esquinas, las dos direcciones, resize durante la transición, rasterización y memoria en móvil, movimiento reducido y foco. La vista de revisión permite seleccionar esta pieza solo en desarrollo, sin publicarla.
