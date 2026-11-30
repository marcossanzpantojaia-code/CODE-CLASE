# Consulta de biblioteca — Bandas escalonadas

## 1. Encargo

Añadir otra transición a la aplicación y a su vista local de revisión. Perfil ambos; nivel intermedio. Biblioteca v0.32.0 con ampliaciones del proyecto. Estado IMPLEMENTADO, pendiente de Claude. Demo propia con CSS, JavaScript y Web Animations, sin dependencias ni imágenes.

## 2. Necesidades → fichas

| Necesidad | Ficha leída | Evidencia de la biblioteca |
|---|---|---|
| Cobertura por tiras, escalonado y costuras | `knowledge/transitions/MASK-002-mascaras-svg-de-persianas-y-rejillas.md` | IMPLEMENTADO en otra microdemo; esta adaptación no está medida |
| Cambiar contenido bajo cobertura y gestionar foco | `knowledge/transitions/PT-001-transiciones-de-pagina-paralelas.md` | INVESTIGADO; artículo y código analizados |
| Alternativa a desplazamientos grandes | `knowledge/accessibility/A11Y-001-reduced-motion.md` | INVESTIGADO; documentación analizada |

## 3. Aplicación

- MASK-002 → franjas horizontales, desfase y solape estático de 2 px para alturas fraccionarias. Se adapta el principio de cobertura a rectángulos DOM que se trasladan; no se reproduce su máscara SVG ni se atribuyen sus medidas a esta demo. Aplicado en preview/index.html, prompt.md y las medidas propuestas de validar.mjs.
- PT-001 → cambio en una meseta completamente cubierta, contenido saliente inerte y foco tras acciones reales. La demo ya tiene sus dos páginas en el DOM; el prompt exige esperar al destino en la web receptora. No se usa su motor paralelo ni su stack.
- A11Y-001 → rama quieta y reproducción manual por fundido de 320 ms, sin traslaciones. Aplicado en demo y prompt.

Los tips de item.json trasladan estas decisiones a lenguaje llano. El desfase concreto de 0,28 del tramo y los límites de 3–8 bandas son decisiones propias, pendientes de revisión visual. No se copió código de las fuentes. Se reutiliza el controlador escrito por Codex en esta sesión; ninguna pieza validada se modifica.

## 4. Descartadas

Las técnicas de máscara creciente o una única cortina se descartaron para esta pieza: se busca que las bandas atraviesen la ventana con direcciones alternas. No se consultaron otras fichas para atribuirles esta variante.

## 5. Documentación y versiones

Sin nuevas librerías, recursos externos ni consultas a sus fuentes originales. Se usa el conocimiento registrado en las tres fichas leídas, distinguiendo su evidencia de esta adaptación. No hace falta RECURSOS.md porque no hay imágenes ni fuentes externas nuevas.

## 6. Verificaciones y pruebas

Se escriben comprobaciones propias de cobertura y solape en tres tamaños y los extremos de cantidad, desfase y direcciones, salida total, mensajes/reloj, movimiento reducido y cierre del ciclo. No se ejecutan ni se genera VALIDACION.md o media. Los comandos y observaciones manuales que se realicen se registran en CAMBIOS_CODEX.md; no equivalen a validación de la pieza.

## 7. Para Claude

Revisar costuras reales a distintos DPR, resize durante la reproducción, lectura del desfase en móvil, dirección alternada, foco y movimiento reducido. Ejecutar las comprobaciones y la revisión visual antes de publicar. La selección de la pieza pendiente solo se ofrece en la ruta local de revisión.
