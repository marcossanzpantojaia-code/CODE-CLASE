# Consulta de biblioteca · Salto entre fotos

## 1. Encargo

Continuación de la tarea nocturna del dueño (2026-12-01): «lo dejo en tus manos, sigue». Adapta tres ideas de los creadores de referencia: el teletransporte de Yuri Artiukh (distorsión radial de zoom entre dos escenas, GeNjyb8UBKM, VR-261), el match cut por escala de Ben Marriott (ythBGTLjot8, VR-250) y ExpoScaleEase de GreenSock (rwdlO3uIlwk, VR-239).

## 2. Necesidades y fichas

- `knowledge/animations/EDIT-001-edicion-de-transiciones-de-motion-design-a-la-web.md`: regla 4 (relevo en el momento de máxima velocidad), regla 5 (match cut por escala; «cambiar el objeto 1–2 fotogramas antes del corte suaviza»), regla 3 (anticipación) y regla 8 (efectos de cámara desfasados).
- `knowledge/animations/MOT-002-movimiento-de-producto-cinematografico.md`: lote 28, ExpoScaleEase (el logaritmo de la escala da un zoom percibido como continuo); desenfoque de movimiento coherente con la dirección.
- `knowledge/threejs/CAM-003-camara-virtual-cinematografica.md`: zoom frente a dolly; la cámara es el marco.
- `knowledge/transitions/TRN-001-matriz-transformaciones-de-producto.md`: lote 32, teletransporte de Artiukh (deforma la UV, no la forma: sirve para fotos). La fórmula original **no está leída entera**, así que aquí no se reproduce: la distorsión es de diseño propio.
- `knowledge/threejs/TJ-001-dispose-recursos-gpu.md`, `knowledge/frontend/ASSET-001-origen-licencias-y-mascaras-de-recursos-visuales.md` y `knowledge/integration/YOUTUBE_ESTUDIOS.md`.

## 3. Aplicación

Variaciones propias frente a las referencias:

1. **Zambullida hacia el punto de interés de cada foto**, no hacia el centro: la mirada ya está ahí cuando empieza el salto.
2. **Logaritmo de la escala** (ExpoScaleEase) en lugar de una escala lineal: el zoom no parece frenarse al acercarse.
3. **Corte en el pico de velocidad con la misma rapidez a los dos lados** (Marriott): la potencia de la salida se calcula a partir de la zambullida, así que la velocidad no salta en el corte aunque los tramos duren distinto.
4. **Amago hacia atrás del 2,4 %** antes de lanzarse y **acercamiento lentísimo** en el reposo.
5. **Desenfoque radial y separación de color ∝ velocidad²** en el mismo shader (sin pasada de posprocesado); 0 en reposo.
6. **Giro de cámara de 2,5° desfasado**: llega después del corte y alterna el sentido, para que dos saltos seguidos no se repitan.
7. **Marco quieto** (paspartú del color de marca): el encuadre ancla la composición mientras la imagen se mueve dentro.

## 4. Opciones descartadas

Dos *render targets* y una pasada de mezcla (Artiukh): con fotos basta muestrear las dos en el mismo shader, que ahorra memoria y una llamada. Seguir hacia delante dentro de la foto siguiente (empezando pequeña): obligaría a rellenar los bordes vacíos; el corte zoom-in → zoom-out es el match cut por escala clásico, y el desenfoque oculta el cambio de sentido. Desenfoque con más de cinco muestras: cuesta el doble y no se nota a esta velocidad.

## 5. Verificaciones

Validador general y comprobaciones propias en `validar.mjs`: bucle exacto, corte a ±2 pasos del pico de velocidad con la misma rapidez a los dos lados, amago y reposo, profundidad alcanzada para 3, 6 y 10 ×, desenfoque solo en el salto, una llamada y tres texturas, serie anterior visible al cambiar, titular literal, pérdida de contexto y liberación de la GPU.

## 6. Propuestas para la biblioteca

Ninguna ficha nueva: EDIT-001, MOT-002 y CAM-003 cubren la técnica. Fotos reutilizadas de «Foto con velo» con su origen en `preview/recursos/RECURSOS.md`.
