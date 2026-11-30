# Consulta de biblioteca — Apertura circular

## 1. Encargo

Ampliar las transiciones de página con una silueta circular. Biblioteca 0.32.0 con ampliaciones del proyecto. Perfil: ambos. Demo propia con CSS, JavaScript y Web Animations, sin nuevas dependencias. Estado: IMPLEMENTADO.

## 2. Necesidades → fichas

| Necesidad | Ficha y ruta | Evidencia leída |
|---|---|---|
| Revelado mediante silueta | `knowledge/transitions/MASK-001-revelado-mascara-logo.md` | INVESTIGADO; código leído, no ejecución ni vídeo visto |
| Coordinación de página y foco | `knowledge/transitions/PT-001-transiciones-de-pagina-paralelas.md` | INVESTIGADO; artículo y código leídos |
| Sustituir expansiones grandes | `knowledge/accessibility/A11Y-001-reduced-motion.md` | INVESTIGADO; documentación analizada |

## 3. Aplicación

| Ficha | Decisión propia | Archivo |
|---|---|---|
| MASK-001 | Adaptación del principio de silueta y revelado a un disco sólido que escala. No se implementa su logotipo, máscara animada ni scroll. El radio se calcula con la diagonal real, desde centro o esquina | `preview/index.html`, `prompt.md` |
| PT-001 | Cobertura, cambio y descubrimiento en una ejecución; el foco solo se mueve tras una navegación manual. No se reproduce su motor paralelo ni se añaden dependencias | `preview/index.html`, `prompt.md` |
| A11Y-001 | Sin expansión con movimiento reducido, con fundido de 320 ms y maqueta de páginas accesible. Sin autoplay reducido | `preview/index.html` |

No se copió código de las fuentes. La apertura circular es una adaptación propia, no un comportamiento medido de MASK-001. Las fórmulas de diámetro y la meseta de cobertura se han escrito para este contrato. No se usan imágenes ni recursos externos.

## 4. Descartadas

Se leyeron PIX-001 y MASK-002 para el mosaico del mismo encargo, y CSS-002 para valorar alternativas de navegación. No se usa View Transitions en esta demo ni se modifica ninguna ficha existente.

## 5. Documentación y versiones

Sin nuevas consultas externas. La fuente de MASK-001 usa GSAP y máscara CSS; aquí se elige una silueta estática con transform. La separación entre evidencia de la ficha y esta adaptación queda explícita en el prompt. No se afirma que la compatibilidad o el rendimiento de esta variante estén comprobados.

## 6. Comprobaciones pendientes

`validar.mjs` propone cinco comprobaciones: radio efectivo frente a cuatro esquinas en ambos orígenes y dos tamaños, cambio real del origen y escala final, ausencia de expansión reducida, aviso único sin acumular relojes y cierre del ciclo sin mover el foco. No se ha ejecutado el archivo ni el validador general; no hay medios ni VALIDACION.md.

## 7. Para Claude

Revisar rasterización del disco, su borde, resize, orientación, foco, navegación rápida y llegada tardía del destino en el proyecto receptor. En la maqueta las dos páginas ya están disponibles. Se registra IMPLEMENTADO en RESEARCH_PROGRESS.md; las fichas técnicas no cambian.
