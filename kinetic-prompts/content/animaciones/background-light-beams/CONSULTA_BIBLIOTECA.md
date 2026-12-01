# Consulta de biblioteca · Haces de luz

## 1. Encargo

Pedido del dueño (2026-12-01): fondos básicos sin transiciones, una opción de poner fondos simples. Pieza quieta del apartado Fondos.

## 2. Necesidades y fichas

- `knowledge/fondos/FONDO-004-fondos-quietos-css.md`: ficha nueva escrita para esta tanda, con MDN leído el 2026-12-01 (degradados, interpolación de color, feTurbulence).
- `knowledge/testing/TEST-003-contraste-sobre-fondos-compuestos.md`: medir el texto en el peor punto del fondo.
- `knowledge/accessibility/A11Y-003-contraste-y-tamano-de-objetivo.md`: 4,5:1 para el texto.

## 3. Aplicación

Haces de luz (pedido del dueño con una captura de referencia: haces diagonales con grano sobre negro; versión propia, sin copiar la web de la captura): FONDO-004 (§5: degradados como imágenes, grano con feTurbulence en tesela) y FONDO-001 (borde suave con el propio degradado, sin filter: blur()). La máscara de los extremos usa un degradado, sin URL, así que no necesita CORS. La tinta del texto de muestra se elige por contraste en el peor de los colores del fondo. En modo capa la demo enseña solo el fondo.

## 4. Opciones descartadas

Imágenes de fondo: pesan y no se pueden cambiar de color. Canvas o WebGL: un fondo quieto no los necesita. `background-attachment: fixed`: repinta en móvil.

## 5. Verificaciones

Sin animación: lo comprueba el validador (ninguna animación y el mismo fotograma con el tiempo). Comprobaciones propias en `validar.mjs`: contraste en el peor punto y cambio de tinta, modo capa y la propia de la pieza.

## 6. Propuestas para la biblioteca

FONDO-004 pasa a IMPLEMENTADO cuando validen las cinco demos.
