# Consulta de biblioteca · Foto con velo

## 1. Encargo

Pedido del dueño (2026-12-01): «otro de animales con imágenes de IA, ya sea leopardos, águilas, a tu gusto». Fondo de foto, quieto, con imágenes generadas por el dueño con ChatGPT.

## 2. Necesidades y fichas

- `knowledge/fondos/FONDO-004-fondos-quietos-css.md`: capa decorativa de fondo, degradado como imagen, sin animación.
- `knowledge/testing/TEST-003-contraste-sobre-fondos-compuestos.md`: medir el texto sobre los píxeles reales de la foto con el velo (texto transparente, captura de su caja, percentil 10).
- `knowledge/accessibility/A11Y-003-contraste-y-tamano-de-objetivo.md`: 4,5:1 para el texto y 3:1 para titulares grandes.
- `knowledge/frontend/AIIMG-001-integracion-de-imagenes-generadas-por-ia-en-escenas-2-5d.md`: encargo con biblia visual e inspección de la imagen generada.
- `knowledge/frontend/ASSET-001-origen-licencias-y-mascaras-de-recursos-visuales.md`: origen y permiso anotados en `preview/recursos/RECURSOS.md`.

## 3. Aplicación

El encargo (`docs/ENCARGO_IMAGENES_ANIMALES.md`) pidió el animal en el tercio derecho y la izquierda tranquila, para el texto. El velo es un degradado del color elegido que solo oscurece esa zona; en pantallas verticales sube desde abajo y el texto baja con él. La tinta se elige por contraste con el color del velo, y el contraste real se mide sobre la foto (TEST-003) en las tres direcciones del velo y en 390 y 1440 px.

## 4. Opciones descartadas

Zoom lento o desplazamiento de la foto (el dueño pidió fondos sin transiciones). Oscurecer toda la foto por igual como única opción (apaga el sujeto). Texto con sombra en lugar de velo (TEST-003 no la evalúa).

## 5. Verificaciones

Validador general en modo «fondo quieto» y comprobaciones propias en `validar.mjs`: contraste sobre la foto, cambio de tinta con un velo claro, foto decorativa de menos de 300 KB y modo capa.

## 6. Propuestas para la biblioteca

Ninguna: FONDO-004 y TEST-003 cubren la técnica. Fotos: el leopardo y el águila, generados por el dueño; los nichos (montaña, playa, salón, ciudad, cocina y spa), fotos reales de Unsplash con licencia CC0 guardadas en Wikimedia Commons (ASSET-001: licencia comprobada archivo por archivo en los datos de Commons), elegidas por composición: sujeto a la derecha y zona del texto tranquila.
