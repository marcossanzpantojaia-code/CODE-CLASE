# Consulta de biblioteca · Costura de luz

## 1. Encargo

Pedido del dueño (2026-12-02): «analiza las webs más premium… replícalas dándole un toque nuestro». Es el tipo 4 de `docs/ANALISIS_WEBS_PREMIUM.md`: la **pantalla dividida con dos versiones**, observada en Rimac Nevera (Nevera y Nevera R en vídeo, lado a lado; inspección propia R1, CASE-004). Se usará en Basalto (maqueta E2 y edificio E1) y en Corvo (dos pinturas, C1 y C3).

## 2. Necesidades y fichas

- `knowledge/transitions/TRN-001-matriz-transformaciones-de-producto.md`: lote 30, «el morph es de la máscara o del clip, nunca de los píxeles de una foto». Aquí cambia el recorte, no la imagen.
- `knowledge/animations/EDIT-001-edicion-de-transiciones-de-motion-design-a-la-web.md`: mesetas para leer y secundarios ligados al movimiento (el brillo).
- `knowledge/animations/MOT-002-movimiento-de-producto-cinematografico.md`: velocidad cero en cada parada, sin tirones.
- `knowledge/frontend/ASSET-001-origen-licencias-y-mascaras-de-recursos-visuales.md`: fotos CC0 y planos derivados.

## 3. Aplicación (el toque propio frente a la referencia)

| En la referencia | En nuestra versión |
|---|---|
| Dos vídeos fijos, mitad y mitad | Una **costura que viaja** por la misma imagen y se detiene a la mitad para comparar |
| Separación neutra | La costura es **luz del color de marca**: el halo y el destello aparecen con la velocidad y desaparecen en reposo (el movimiento se nota sin gritar) |
| Corte vertical | Costura **inclinada** (por defecto 8°): más dinámica y menos de plantilla |
| Dos productos distintos | Dos **estados** del mismo encuadre. Con fotos libres, el segundo estado es un **plano derivado de la foto** (`scripts/dibujo-de-foto.mjs`: bordes de Sobel en tinta sobre papel con retícula), el mismo lenguaje de plano de Basalto y Corvo |

## 4. Opciones descartadas

- **WebGL:** no aporta nada a un recorte y dos imágenes.
- **`clip-path` animado en CSS:** el validador y la política de la app solo animan `transform` y `opacity`, y el halo y el destello necesitan dibujo.
- **Arrastre con el puntero en la demo:** el ciclo es automático. El prompt explica cómo convertirlo en un control accesible.

## 5. Verificaciones

Validador general y comprobaciones propias en `validar.mjs`:
- bucle exacto;
- meseta de comparación;
- brillo ligado a la velocidad;
- rótulos a su lado;
- pareja anterior visible al cambiar;
- titular literal;
- dibujo detenido al salir.

## 6. Propuestas para la biblioteca

Ninguna ficha nueva. Herramienta nueva: `scripts/dibujo-de-foto.mjs`.
