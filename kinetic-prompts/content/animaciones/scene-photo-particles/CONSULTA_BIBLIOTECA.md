# Consulta de biblioteca · Foto en partículas

## 1. Encargo

Tarea nocturna del dueño (2026-12-01): auditar las animaciones 3D de los creadores de referencia guardados en el proyecto, extraer su patrón y construir adaptaciones con variaciones editoriales propias, nunca calcadas. Esta pieza adapta «Video exploding to particles» de Yuri Artiukh (3SJIPjlSjtM, VR-235) y la banda de disolución de Codegrid (9Y2bjYQCWvE, VR-233).

## 2. Necesidades y fichas

- `knowledge/recetas/REC-002-transformacion-por-particulas.md`: partículas que nacen en los píxeles de la imagen y vuelven a ellos; el relevo sin valle (cada partícula mide una celda en reposo, lote 26); §11, la técnica de Artiukh (un punto por píxel con su UV, desplazamiento por ruido rotacional, relevo con la capa real).
- `knowledge/transitions/TRN-001-matriz-transformaciones-de-producto.md`: lote 28, banda de disolución (Codegrid); lote 32, progreso local desfasado por posición (Artiukh frgmk0Wu76A).
- `knowledge/animations/MOT-002-movimiento-de-producto-cinematografico.md`: anticipación, peso, continuidad de velocidad (lote 31: curvas C1 en las uniones).
- `knowledge/animations/EDIT-001-edicion-de-transiciones-de-motion-design-a-la-web.md`: §2 regla 8, efectos de cámara desfasados (Artiukh 12yVUxIkag0); regla 3, anticipación (Marriott).
- `knowledge/threejs/CAM-003-camara-virtual-cinematografica.md`: cámara frente a objeto (se mueve la cámara, no la foto).
- `knowledge/fondos/FONDO-003-olas-de-luz-shader-webgl.md` y `knowledge/threejs/TJ-001-dispose-recursos-gpu.md`: WebGL puro con bucle exacto, contexto perdido y liberación.
- `knowledge/frontend/ASSET-001-origen-licencias-y-mascaras-de-recursos-visuales.md`: origen de las fotos.
- `knowledge/integration/YOUTUBE_ESTUDIOS.md`: notas de los vídeos (lotes 28, 30 y 32).

## 3. Aplicación

Patrón extraído de Artiukh: rejilla de puntos con la UV de cada píxel, desplazamiento por un campo rotacional que sube y baja, relevo con la imagen real. Variaciones propias, deliberadas:

1. **Banda que viaja en lugar de explosión global** (progreso local de TRN-001 lote 32 + banda de Codegrid): la foto se deshace por un frente ondulado; el motivo se va el último y vuelve el último.
2. **Peso por luminancia** (física propia): lo claro vuela más lejos, sube y se acerca a la cámara; lo oscuro pesa y cae. Sustituye al *bloom* de Artiukh sin pasada de posprocesado.
3. **Curvas asimétricas C1** (MOT-002): salida `x³(4 − 3x)` con pico al 2/3; vuelta `1 − (1 − x)³(1 + 3x)` con pico al 1/3 (aterriza con peso). Sin frenazos en las uniones.
4. **Cámara desfasada** (EDIT-001 regla 8): giro, acercamiento y cabeceo con picos distintos, más un contragiro de anticipación antes del despegue.
5. **Relevo exacto sin capa HTML**: la foto y las partículas comparten cámara y función de banda en el mismo lienzo, así que no hace falta sincronizar dos sistemas (el problema que Artiukh resuelve con la altura del viewport).
6. **Ruido propio**: rotacional analítico de un potencial de senos en lugar de *curl noise* de simplex: más barato y sin código ajeno.

## 4. Opciones descartadas

three.js y su `Points` (no autorizado: WebGL 1 puro). *Bloom* (una pasada de posprocesado a pantalla completa para un efecto que da el peso por luminancia). Una explosión radial pura desde el punto de interés (probada: dejaba un agujero negro en el centro y las partículas tapaban el titular; ahora el viento conserva una dirección dominante). Una foto distinta al volver (REC-002 A → B): con fotos sin la misma luz el puente no se sostiene (TRN-001).

## 5. Verificaciones

Validador general y comprobaciones propias en `validar.mjs`: bucle exacto, luminancia en el relevo, saltos de velocidad, foto anterior visible al cambiar, presupuesto (dos llamadas, una textura, tope de píxeles), titular literal, pérdida de contexto y liberación de la GPU.

## 6. Propuestas para la biblioteca

Ninguna ficha nueva: REC-002, TRN-001, MOT-002 y EDIT-001 cubren la técnica. Fotos reutilizadas de «Foto con velo» con su origen en `preview/recursos/RECURSOS.md`.
