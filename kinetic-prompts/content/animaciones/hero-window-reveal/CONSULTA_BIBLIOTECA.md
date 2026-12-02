# Consulta de biblioteca · Ventanilla que se abre

## 1. Encargo

Pedido del dueño (2026-12-02): «analiza las webs más premium… replícalas dándole un toque nuestro». Es el tipo 3 de `docs/ANALISIS_WEBS_PREMIUM.md`, la **máscara que se abre desde un marco**, observada en Joby Aviation (de la ventanilla de la cabina al cielo; inspección propia R1, CASE-004). Es el héroe previsto para la web Altura, con las imágenes A8 y A2 del encargo.

## 2. Necesidades y fichas

- `knowledge/animations/EDIT-001-edicion-de-transiciones-de-motion-design-a-la-web.md`: anticipación (regla 3) y efectos de cámara desfasados (regla 8).
- `knowledge/animations/MOT-002-movimiento-de-producto-cinematografico.md`: lote 28, ExpoScaleEase (escala en logaritmo); continuidad de velocidad.
- `knowledge/threejs/CAM-003-camara-virtual-cinematografica.md`: dolly frente a zoom, y atravesar un marco.
- `knowledge/testing/TEST-003-contraste-sobre-fondos-compuestos.md`: contraste del texto sobre la foto con el velo.
- `knowledge/frontend/ASSET-001-origen-licencias-y-mascaras-de-recursos-visuales.md`: fotos CC0 de ejemplo.

## 3. Aplicación (el toque propio frente a la referencia)

| En la referencia | En nuestra versión |
|---|---|
| La máscara crece con el scroll | La cámara **atraviesa** la ventanilla: amago hacia atrás, zambullida en escala logarítmica con la velocidad máxima al salir, y vuelta que frena largo |
| El cielo aparece sin más | El exterior hace **contrazoom** con otra duración (pistas desfasadas): parece que la cámara de verdad pasa por un hueco |
| Ventanilla en una foto | Ventanilla **dibujada**: nítida a cualquier escala, con bisel, persiana y borde de luz del color de marca que se intensifica al acercarse |
| — | La **persiana** baja y sube con un amago: el ciclo se cierra con un gesto, no con un corte |
| — | **Velo** del color de la pared detrás del texto, con el contraste medido sobre las dos fotos |

## 4. Opciones descartadas

- **Máscara CSS con una sombra enorme (`box-shadow`):** al escalar 10 ×, el borde se ve borroso y la capa pesa mucho.
- **WebGL:** no hace falta para unas formas y una foto.
- **Desenfoque de movimiento con `filter`:** caro a pantalla completa (AIIMG-001).

## 5. Verificaciones

Validador general y comprobaciones propias en `validar.mjs`:
- bucle exacto;
- amago de la persiana;
- zoom exponencial y contrazoom desfasado;
- contraste TEST-003 con las dos fotos;
- foto anterior visible al cambiar;
- titular literal;
- dibujo detenido al salir.

## 6. Propuestas para la biblioteca

Ninguna ficha nueva. Fotos CC0 reutilizadas de «Foto con velo» (`preview/recursos/RECURSOS.md`).
