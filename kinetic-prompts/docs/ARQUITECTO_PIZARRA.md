# Arquitecto final y Pizarra

Estado: **IMPLEMENTADO**, pendiente de revisión de Claude. 2026-11-30.

## Decisión y alcance

El usuario pide adaptar los movimientos de la biblioteca a cualquier idea y recurso del cliente, editar su estructura y acceder por clic a cada herramienta. Constructor, Pizarra y Arquitecto final son tres vistas exclusivas del constructor existente: `#constructor`, `#pizarra` y `#asistente` (también se acepta `#arquitecto`). Solo se monta el contenido visible de cada espacio. El estado compartido permanece al navegar entre ellos; recargar inicia otra sesión. Hay accesos también desde el menú de inicio. No se crea otra app ni se añaden dependencias.

El Arquitecto final lleva un logotipo SVG propio: una A/compás sobre una retícula, con pivote y marca de cierre. El nombre y la frase «La última capa de tu idea» explican su función de composición para el cliente. No cambia el papel de Claude como arquitecto principal y revisor técnico del proyecto.

Se elige un enfoque híbrido: guía local editable disponible sin credenciales y una conexión opcional a IA para interpretar peticiones libres. No es entrenamiento de un modelo. La guía conserva la petición literal, propone una referencia y permite corregir objeto, estructura, ritmo y condiciones antes de aplicar. No debe presentarse como interpretación libre equivalente a un modelo conectado.

## Un diseño para prompt y vista previa

`lib/creative-project.ts` define la adaptación y un lienzo de referencia de 1280 × 800 con porcentajes. Hay hasta doce elementos: titular, texto, botón y animación. Las importaciones pasan por normalización de tipos, colores, tamaños, posiciones e identificadores. Los destinos de botones solo admiten anclas sencillas, rutas locales y HTTPS sin credenciales; las cadenas se conservan mientras se escriben, pero se filtran al renderizar y al componer el prompt.

La Pizarra permite arrastrar, redimensionar, mover con flechas/Mayús, editar texto, destino, alineación, letra y color; ordenar capas y lectura; duplicar, eliminar, deshacer/rehacer hasta treinta cambios; activar rejilla y ajuste de 2 %; ampliar el lienzo y exportar/importar JSON. La importación se limita a 64 KB. El archivo guarda la composición, no el proyecto entero ni sus credenciales. Es necesario elegir las animaciones correspondientes en el Constructor después de importarlo.

La edición comienza en vista ligera: carga una sola demo de animación, seleccionada o primera disponible, y pausa su bucle. Las demás muestran referencias textuales; el movimiento en vivo es voluntario. Al arrastrar el bloque de animación se sustituye temporalmente la demo por su marcador. Los movimientos del puntero se agrupan con `requestAnimationFrame`. La Pizarra ocupa el ancho disponible y no carga simultáneamente la miniatura del resumen. Estas medidas limitan trabajo, pero no constituyen una medición de FPS ni de GPU.

La Pizarra aplicada sustituye la composición de inicio de las maquetas. El prompt da prioridad a sus textos y cajas; una pieza visual no colocada no añade automáticamente otra sección. En móvil, la vista pública reorganiza los elementos en su orden de lectura y capas con flujo natural. La tipografía y transición de página seleccionadas conservan sus reglas globales. El montaje sin Pizarra sigue su recorrido anterior.

Cambiar la pieza elegida en el Constructor actualiza sus bloques y la referencia de adaptación. Elegir Ninguna retira esa referencia. Una propuesta que conserva estructura mantiene posiciones y tamaños; un cambio explícito de ritmo ajusta `duration` dentro del rango y paso de la pieza. Si el titular era el nombre automático del objeto, cambiar el objeto lo actualiza; los titulares personalizados se conservan. El historial de deshacer pertenece a las ediciones de la Pizarra, no constituye un historial universal de todo el Constructor.

## Mismo movimiento con otro recurso

Para «el giro del Anillo escultórico 3D con zapatillas blancas de piel», el prompt conserva cámara, ciclo y orientación: `M = Rz(0,23 cosφ) · Ry(φ) · Rx(1 + 0,24 sinφ)`, con `φ = 2πp`. Pide centrar el recurso y escalarlo uniformemente, sin aplicar grosor ni deformación del toro a las zapatillas. Se incluyen perfiles equivalentes para las seis escenas 3D propias. La petición y condiciones editadas tienen prioridad sobre la receta geométrica del ejemplo.

La ruta o referencia del recurso es texto para quien implemente el proyecto. No se descarga, ejecuta ni renderiza automáticamente. Hasta tener el recurso real, la vista muestra la animación original y el aviso «Movimiento de referencia; recurso pendiente de representar». No se ha construido un importador de modelos 3D. Para una vuelta que muestre todas las caras se requiere un modelo adecuado, por ejemplo GLB/glTF; una foto permite una adaptación plana o 2,5D, sin inventar caras ocultas. No se han descargado recursos de Nike ni de otros clientes.

## Conexión opcional de IA

`docs/asistente.env.example` documenta variables vacías que se completarían en `.env.local` del servidor: `OPENAI_API_KEY` y `OPENAI_MODEL`. No se crea `.env.local`, no se incluye una clave y no se presupone un modelo concreto. En producción también se requiere `ASISTENTE_HABILITADO=1`, desactivado en el ejemplo.

`GET /api/asistente` informa únicamente de si hay configuración habilitada. `POST` responde con guía local salvo elección expresa de IA y configuración disponible. Solo el envío mediante Preparar propuesta puede llamar a la API; escribir el borrador no lo envía. La clave permanece en el servidor. Se usa Responses por HTTP, `store: false`, salida con esquema JSON estricto, slugs del catálogo permitido, respuesta limitada y espera máxima de 25 segundos. Fallos del proveedor retornan una guía local identificada. Se acota la lectura del cuerpo a 24 000 bytes y la petición a 2 000 caracteres. Las piezas IMPLEMENTADO se ofrecen únicamente en desarrollo; en producción se usan las publicadas.

Se limita a seis peticiones de IA por minuto y dirección en memoria del proceso. **Antes de habilitarlo públicamente, Claude debe resolver autenticación y cuotas persistentes**: ese contador no es una garantía entre procesos o reinicios, y las cabeceras de IP/host necesitan configuración fiable del despliegue. La comprobación de origen no sustituye autenticación. No se ha habilitado en producción ni realizado ninguna llamada real al proveedor, y no se ha comprobado facturación o compatibilidad con un modelo concreto. `store: false` no se presenta como promesa de retención nula en todos los sistemas.

Fuentes primarias consultadas para el formato y la integración: [inicio de la API](https://developers.openai.com/api/docs/quickstart) y [salidas estructuradas](https://developers.openai.com/api/docs/guides/structured-outputs). Se leyó la skill openai-docs para la primera conexión. Código HTTP escrito aquí, sin instalar SDK.

## Biblioteca consultada y comprobaciones

Primero se consultó `knowledge/KNOWLEDGE_INDEX.md`, después DRAG-001 (arrastre y coordenadas), UX-003 (edición y respuesta) y CFG-001 (configuración). Se aplican captura de puntero, cálculo relativo al lienzo visible, alternativas por teclado, estado explícito y límites de datos. También se leyeron las guías locales de Next.js sobre componentes cliente y Route Handlers. No se modifican fichas técnicas de knowledge ni piezas validadas.

Revisión manual local en el navegador:

- Un solo espacio visible: Arquitecto o Pizarra; el Constructor no queda debajo al deslizar. El logotipo y nombre se observaron en el encabezado del asistente.
- La guía local extrajo «zapatillas blancas de piel» del ejemplo sin confundir «texto a la izquierda» con el objeto. Se aplicó la propuesta y se observó el aviso de recurso pendiente.
- Flechas, deshacer/rehacer, duplicación y arrastre real del titular. Un desplazamiento dejó x=12,3 %, y=22,7 %; el tirador dejó ancho=48,7 %, alto=32 %. Esos valores aparecieron en el prompt y la vista pública.
- Con dos bloques de animación colocados se mantuvo una sola demo cargada en el editor. Los controles cambiaron entre loop=0 y loop=1. El zoom 150 % produjo desplazamiento local del lienzo sin ensanchar el documento observado.
- «Hazlo más lento, manteniendo mi estructura» conservó el objeto, las cajas y sus posiciones; la duración pasó de 12 a 17 segundos según el paso de la pieza.
- Exportación JSON real e importación del propio archivo: después de desplazar x a 13,3 %, importar restauró x=12,3 %.
- Seleccionar Möbius en el Constructor actualizó la demo y adaptación de la Pizarra, conservando el objeto. Se volvió a seleccionar el anillo al terminar.
- La vista pública se observó a 390 × 844: documento y viewport de 390 px, cuatro bloques con ancho de 342 px, en flujo vertical. Se restauró el tamaño del navegador. Esto no equivale a revisión en un teléfono real.
- Consola observada de la vista pública sin errores o avisos. `npm run lint` y `npm run typecheck` terminaron con código 0 tras los cambios finales.

Se escribieron cinco casos nuevos en `lib/creative-project.test.ts`, **sin ejecutarlos**. No se ejecutan tests existentes, e2e, build ni validadores. No hay integración real de IA revisada, ni carga de modelos del cliente, ni medición de rendimiento real. Pendiente: Safari/Firefox, lector de pantalla, táctil real, zoom de accesibilidad, límites/extremos de importación y conservación de estado en navegaciones o recargas. El proyecto no tiene repositorio Git local; se entrega ZIP diferencial e informe.

## Dudas para Claude

Revisar la interpretación y precedencias entre petición, Pizarra y fichas; la fórmula y normalización de recursos; accesibilidad de arrastre/redimensión, orden de lectura y CTA sin destino; coherencia de historial al aplicar ideas externas; URL compartida con composiciones grandes; límites de escenas simultáneas en la vista pública; normalización y formato de JSON para futuras versiones. Decidir persistencia de proyectos, autenticación/cuotas de IA y carga real de GLB/glTF antes de presentarlos como funciones terminadas. Ejecutar los casos propuestos y las comprobaciones del proyecto cuando se autorice; esta entrega sigue IMPLEMENTADO.
