# Referencia visual y selector de transiciones

Fecha de observación: 2026-11-29. Fuente: [The Prompts Factory](https://thepromptsfactory.com/).

## Qué se observó

Se abrió el catálogo público en navegador y se rechazaron las cookies opcionales. Se revisó «More filters»: la interfaz consultada ofrece orden y grupos por componente. El catálogo muestra vistas previas grandes, con los controles secundarios fuera de la escena o discretos sobre la tarjeta.

Se abrió «OFFBEAT — Diagonal panels». La propia interfaz lo identifica como una grabación, no como una demo interactiva. Se observaron un estado con paneles escalonados sobre la composición y otro con una imagen y tipografía grande; se pausó la reproducción. El texto, la imagen y el color sostienen el efecto, además de la geometría animada.

Esto es observación visual de una muestra: no se midieron sus curvas, tiempos ni rendimiento y no se analizó todo el catálogo. No se descargaron código, recursos, vídeo o prompts del sitio ni se usó su botón de copia. No se accedió al contenido que requiere cuenta.

## Adaptación solicitada

El usuario pidió elegir transiciones de izquierda a derecha. Se implementa una franja horizontal propia en el constructor, conservando la estética de Kinetic Prompts. No se presenta como una reproducción literal de un selector horizontal observado en la versión actual de la referencia.

- Tarjetas grandes con demo y título, selección única y opción sin transición.
- Scroll horizontal nativo con gesto táctil o trackpad, barra y botones anterior/siguiente. Sin secuestrar el scroll vertical ni autorrotar la selección.
- Flechas, Inicio y Fin para elegir por teclado. Foco visible y desplazamiento hasta la tarjeta correspondiente.
- Demos en marcos decorativos, con carga según visibilidad. Se reproducen al seleccionar o explorar con el ratón; el contenido del marco no recibe clics ni foco.
- Los controles propios de las demos se recortan en las miniaturas para dar protagonismo al efecto. Las demos completas mantienen sus controles.
- Token de ancho de tarjeta, límite relativo en móvil y altura del marco. Se mantienen colores, tipografía y componentes del sistema existente.

Base de accesibilidad consultada: `knowledge/accessibility/A11Y-007-carrusel-accesible.md`. Es una selección horizontal de radios, sin autorrotación, no una implementación de todas las variantes de carrusel de APG. Quedan pendientes lector de pantalla real y dispositivo táctil.

## Primera pieza tras el análisis

`page-transition-editorial-panels`, «Relevo editorial»: tres ventanas con paneles sesgados que suben, tonos derivados de marca, rótulo central y desfase. Es una implementación propia, con otras proporciones, composición, paleta y recorrido. No usa fotografías ni fuerza un sector de negocio. Se basa en MASK-002, EDIT-001 y A11Y-001, con la atribución en su CONSULTA_BIBLIOTECA.md.

El objetivo de esta entrega es mejorar selección, composición y ritmo. No se declara equivalencia de calidad con la referencia: queda en IMPLEMENTADO y requiere juicio visual de Claude y del dueño, además de las medidas pendientes.

## Revisado y pendiente

Se observaron en escritorio el desplazamiento mediante los botones del selector, la selección de la nueva pieza, el cambio con flechas derecha/izquierda y su funcionamiento en la vista grande hasta Proyectos. El recorrido no mostró errores o avisos en los registros consultados. Los comandos lint y typecheck se registran en CAMBIOS_CODEX.md.

No se ejecutaron tests, build, validar.mjs ni el validador general. Pendientes: revisión móvil y táctil, movimiento reducido emulado, costuras a varios DPR, lector de pantalla, recorridos completos y comparación humana del acabado.

## Continuación del 2026-11-30

Se añadieron Cartel cinético y Díptico en profundidad: el primero trabaja composición tipográfica, escala y giro; el segundo, planos con bisagras 3D y un sello con tiempo propio. Se observaron sus estados cubiertos en pausa y el cambio de página en el montaje. Se corrigió un solape del sello con las letras. Sus miniaturas usan un estado gráfico de la propia demo en reposo, sin descargar medios ni crear pósteres de validación. No se volvió a estudiar la referencia en esta continuación ni se declara calidad equivalente. Se conservan IMPLEMENTADO y sus medidas pendientes para Claude.
