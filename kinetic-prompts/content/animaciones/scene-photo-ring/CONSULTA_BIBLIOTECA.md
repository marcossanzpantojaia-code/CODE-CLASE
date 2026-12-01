# Consulta de biblioteca · Anillo de fotos

## 1. Encargo

Tarea nocturna del dueño (2026-12-01): auditar las animaciones 3D de los creadores de referencia guardados en el proyecto y construir adaptaciones con variaciones editoriales propias. Esta pieza adapta la transición de Yuri Artiukh con cámara y posprocesado desfasados («Transition effect with #threejs postprocessing», 12yVUxIkag0, VR-253) y las reglas de edición de Ben Marriott (anticipación, match cut por escala, secundarios desfasados; VR-240, VR-250, VR-251).

## 2. Necesidades y fichas

- `knowledge/animations/EDIT-001-edicion-de-transiciones-de-motion-design-a-la-web.md`: regla 3 (anticipación), regla 5 (match cut por escala ≤ 5 %), regla 6 (secundarios que no arrancan ni paran a la vez), regla 7 (escala que respira y cae) y regla 8 (cámara desfasada de Artiukh: x en 1,5 s, z 900 → 700 → 900 en otra duración).
- `knowledge/animations/MOT-002-movimiento-de-producto-cinematografico.md`: continuidad de velocidad (C1 en las uniones), anticipación, cámara frente a objeto.
- `knowledge/threejs/CAM-003-camara-virtual-cinematografica.md`: dolly y vocabulario de planos.
- `knowledge/animations/DEPTH-001-capas-sandwich-tipografia-objeto.md`: lote 30, profundidad desde fotos (planos a distinta distancia) y el titular que nunca se tapa.
- `knowledge/transitions/TRN-001-matriz-transformaciones-de-producto.md`: lote 32, «el morph es de la máscara o de la UV, nunca de los píxeles»: aquí la separación de color desplaza la UV.
- `knowledge/threejs/TJ-001-dispose-recursos-gpu.md`: liberación de texturas y búferes.
- `knowledge/frontend/ASSET-001-origen-licencias-y-mascaras-de-recursos-visuales.md` y `knowledge/integration/YOUTUBE_ESTUDIOS.md`.

## 3. Aplicación

Patrón extraído de Artiukh: varias imágenes en planos 3D, una cámara que viaja entre ellas con pistas de distinta duración (x, z y posprocesado) y un desplazamiento RGB durante el viaje. Variaciones propias, deliberadas:

1. **Anillo en lugar de fila de planos**: la cámara no se traslada; el anillo gira sobre su eje, con las caras vecinas siempre a la vista como contexto espacial.
2. **Amago de 2° antes de cada giro** (Marriott) y **llegada con frenada larga** (pico al 1/3, velocidad cero al final) en lugar de un tween simétrico.
3. **Cámara que se adelanta al giro**: se aleja desde el amago, llega a su punto más lejano antes del pico del giro y vuelve mientras el anillo aún frena; la llegada es un acercamiento (match cut por escala, ≤ 5 %).
4. **Separación de color por velocidad** en el propio shader de la foto, proporcional al cuadrado de la velocidad: 0 en reposo, sin pasada de posprocesado.
5. **Niebla atmosférica y paspartú** del color de la marca en lugar de la cortina por cuartos del original.
6. **Bucle de media vuelta**: seis caras con tres fotos repetidas, así que el ciclo cierra exacto.

## 4. Opciones descartadas

three.js y `EffectComposer` (no autorizados; WebGL 1 puro). La cortina por cuartos de Artiukh (se descartó para no calcar su firma: el corte aquí es un giro continuo). Las capas con agujero de DEPTH-001 lote 30: necesitan una máscara del sujeto por foto que el proyecto no tiene; queda anotado en el informe de la noche como recurso pendiente. Mipmaps: las fotos no son potencia de dos en WebGL 1; con filtro lineal las caras inclinadas se ven limpias a este tamaño.

## 5. Verificaciones

Validador general y comprobaciones propias en `validar.mjs`: bucle exacto, amago, posición del pico y llegada sin frenazo, desfase de la cámara, separación de color solo en el giro, presupuesto (tres llamadas, tres texturas, tope de píxeles), serie anterior visible al cambiar, titular literal, pérdida de contexto y liberación de la GPU.

## 6. Propuestas para la biblioteca

Ninguna ficha nueva: EDIT-001, MOT-002 y CAM-003 cubren la técnica. Fotos reutilizadas de «Foto con velo» con su origen en `preview/recursos/RECURSOS.md`.
