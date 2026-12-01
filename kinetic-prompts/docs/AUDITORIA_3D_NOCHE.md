# Auditoría 3D de la noche · 2026-12-01

Trabajo autónomo pedido por el dueño: auditar las animaciones 3D de los creadores de referencia guardados en el proyecto, extraer su patrón y construir adaptaciones propias, nunca calcadas, dentro de la app. Todo lo de aquí está medido; lo que no se pudo medir o necesita una decisión está en «Para revisar juntos».

## Resumen

- **Referencias auditadas:** 13 fuentes 3D/motion registradas en el proyecto (Yuri Artiukh ×6, Codegrid, Hyperplexed ×2, GreenSock, Ben Marriott, SonduckFilm y la referencia Enky).
- **Piezas propias auditadas con mediciones reales:** 8 (las 6 escenas 3D de Codex y los 2 fondos animados).
- **Piezas nuevas, VALIDADO 31/31 cada una, en el apartado 3D / WebGL del constructor:**
  - **Foto en partículas** (`scene-photo-particles`): adapta «vídeo que estalla en partículas» de Artiukh y la banda de disolución de Codegrid.
  - **Anillo de fotos** (`scene-photo-ring`): adapta la cámara desfasada de Artiukh y las reglas de edición de Marriott.
- **Continuación (el dueño delegó las decisiones de la sección 5):** una tercera pieza, **Salto entre fotos** (`scene-photo-warp`, VALIDADO 32/32), y correcciones medidas en siete piezas existentes, todas revalidadas. Detalle en la sección 6.
- **Herramienta nueva:** `scripts/auditar-3d.mjs`, para repetir la auditoría. Sus datos están en `docs/auditoria-3d/mediciones.json`.
- **Sin dependencias nuevas.** three.js sigue sin instalar (no está autorizado): las dos piezas son WebGL 1 puro y su código es propio.

## 1. Referencias auditadas

La auditoría parte de lo que el proyecto ya tiene registrado de cada vídeo: transcripciones parciales, fotogramas con código y mediciones de lotes anteriores (`knowledge/integration/YOUTUBE_ESTUDIOS.md` y `knowledge/evidence/youtube/*/registro_videos.json`). Esta noche no se ha visto ningún vídeo nuevo, porque YouTube no se automatiza.

| Referencia                                              | Qué hace                                                                                                                                                  | Criterio de editor                                                                                                                                                                        | ¿Elegida?                                                          |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **Artiukh · vídeo → partículas** (3SJIPjlSjtM)          | Un punto por píxel con su UV; ruido rotacional con `uDistortion` 0 → 3 → 0 en 2 s y _bloom_ sincronizado; relevo vídeo ↔ partículas con opacidad en 0,1 s | Gran gesto con un solo recurso, pero la explosión es **global y simétrica** (todo se mueve a la vez) y el _bloom_ cuesta una pasada a pantalla completa. Hay margen para dirección propia | **Sí → Foto en partículas**                                        |
| **Artiukh · transición con posprocesado** (12yVUxIkag0) | La misma foto en 3 planos con agujero (2,5D); cámara x en 1,5 s, z 900 → 700 → 900 en otra duración; cortina por cuartos y RGB                            | La lección valiosa es el **desfase de pistas** («sincronizado parece más aburrido»). La cortina por cuartos es su firma: no se copia                                                      | **Sí → Anillo de fotos** (el desfase y el RGB; la cortina no)      |
| **Artiukh · triángulos** (frgmk0Wu76A)                  | Malla no indexada que se desintegra con un progreso local desfasado por altura                                                                            | El progreso local por posición vale también en 2D. Los triángulos necesitan un modelo 3D                                                                                                  | Solo la fórmula del progreso local (en Foto en partículas)         |
| **Artiukh · teletransporte** (GeNjyb8UBKM)              | Dos escenas en _render targets_ con distorsión radial de zoom                                                                                             | Muy cinematográfico, pero la fórmula **no está leída entera** (TRN-001, lote 32)                                                                                                          | No: recurso incompleto                                             |
| **Artiukh · ajedrez de texto** (NRheDOjkOs8)            | Celdas con `smoothstep` desfasado para rótulos MSDF                                                                                                       | Necesita texto MSDF, que no hay en el proyecto                                                                                                                                            | No                                                                 |
| **Artiukh · luz IBL de midwam** (Vr9l4m6bkcQ)           | Reflejos desde una JPEG (PMREM) con _bloom_                                                                                                               | Necesita un modelo 3D y un HDR                                                                                                                                                            | No: faltan recursos                                                |
| **Codegrid · banda de disolución** (9Y2bjYQCWvE)        | Celdas visibles solo cerca del borde de la transición, con umbral aleatorio fijo                                                                          | Gran idea de economía: solo se trabaja donde está el frente                                                                                                                               | **Sí** (la banda de Foto en partículas)                            |
| **Hyperplexed · desmaterialización SVG** (z1wZp4jV4cQ)  | `feTurbulence` + `feDisplacementMap`                                                                                                                      | Medido en el lote 28: a pantalla completa p95 = 50 ms, inviable; solo para capas pequeñas                                                                                                 | No (ya documentado en TRN-001)                                     |
| **Hyperplexed · HTML dentro del canvas** (37wy90RnATM)  | Copiar la matriz WebGL al CSS                                                                                                                             | API experimental                                                                                                                                                                          | No                                                                 |
| **GreenSock · ExpoScaleEase** (rwdlO3uIlwk)             | Escala percibida como continua                                                                                                                            | Probado en el lote 28 (REC-003). Aquí no hace falta: el dolly es pequeño (≤ 5 %)                                                                                                          | No                                                                 |
| **Ben Marriott** (5 vídeos, lote 30)                    | Animática primero, elemento guía, anticipación, relevo a máxima velocidad, match cut ≤ 5 %, secundarios que no arrancan a la vez                          | Las reglas de edición más útiles del archivo                                                                                                                                              | **Sí** (amago, match cut por escala y desfases en las dos piezas)  |
| **SonduckFilm** (3 vídeos, lote 30)                     | Morph líquido y cortinas en After Effects                                                                                                                 | «El morph es de la máscara o de la UV, nunca de los píxeles de una foto»                                                                                                                  | Solo como regla (la separación de color del anillo desplaza la UV) |
| **Enky** (CASE-003)                                     | Reels de producto héroe, probablemente generados con IA                                                                                                   | Referencia de dirección de arte, no de técnica web                                                                                                                                        | No (ya tiene sus recetas REC-001…003)                              |

## 2. Auditoría de nuestras piezas 3D

Medido con `scripts/auditar-3d.mjs` en Chromium sin GPU (SwiftShader) a 1280 × 800. Los tiempos sirven para comparar piezas entre sí; con una GPU real son mejores.

| Pieza                           | Lienzo / CSS       | RAF p95 (ms) | Fotogramas > 33 ms en 3 s | Llamadas por fotograma | Vértices | Cierre del bucle* | Contexto perdido             | Al salir            |
| ------------------------------- | ------------------ | -----------: | ------------------------: | ---------------------: | -------: | ----------------: | ---------------------------- | ------------------- |
| Anillo escultórico              | 584×445 / 819×624  |         16,8 |                         0 |                      1 |   11 520 |             0,038 | respaldo y vuelve            | libera y para       |
| Cinta de Möbius                 | 595×469 / 832×656  |         16,8 |                         1 |                      1 |    9 216 |             0,012 | respaldo y vuelve            | libera y para       |
| Órbitas de satélites            | 595×469 / 832×656  |         16,7 |                         0 |         1 (instancias) |   61 440 |             0,026 | respaldo y vuelve            | libera y para       |
| Monolitos en onda               | 595×469 / 832×656  |    16,8–33,3 |                       0–1 |         1 (instancias) |   41 472 |             0,083 | respaldo y vuelve            | libera y para       |
| **Torre helicoidal**            | 595×469 / 832×656  |     **33,4** |                  **4–24** |         1 (instancias) |   59 904 |             0,049 | respaldo y vuelve            | libera y para       |
| Núcleo de partículas            | 595×469 / 832×656  |         16,8 |                         0 |                      1 |    3 600 |             0,146 | respaldo y vuelve            | libera y para       |
| Olas de luz (fondo)             | 768×480 / 1280×800 |         16,7 |                         0 |                      1 |        4 |             0,071 | respaldo CSS debajo y vuelve | **sigue dibujando** |
| Constelación (fondo, canvas 2D) | 1280×800           |         16,7 |                         0 |                      6 | 70 arcos |             0,015 | —                            | **sigue dibujando** |
| _Foto en partículas (nueva)_    | 870×704 / 870×704  |         16,8 |                         0 |                      2 |   19 899 |             0,002 | respaldo y vuelve            | libera y para       |
| _Anillo de fotos (nueva)_       | 819×736 / 819×736  |         16,7 |                         0 |                      3 |       36 |             0,007 | respaldo y vuelve            | libera y para       |

\* Diferencia media de gris (0–255) entre la fase 0 y la última: por debajo de 0,2 es invisible.

### Hallazgos

1. **La torre helicoidal pierde fotogramas, y el límite es de píxeles, no de vértices.** Con la misma cantidad de vértices, los satélites van a 16,7 ms. La sonda lo confirma:
   - 12 láminas o el lienzo a la mitad de tamaño: 0 caídas;
   - 40 láminas: p95 de 50 ms.

   Las láminas grandes y solapadas se pintan varias veces (sobredibujado). Probé a descartar las caras traseras (`CULL_FACE`), pero **cambia la imagen** (hasta 133 niveles de diferencia). El orden de vértices de la geometría no es uniforme, así que no lo apliqué. Ver «Para revisar juntos».

2. **Las seis escenas de Codex están bien construidas:**
   - una llamada por fotograma, con instancias donde toca;
   - presupuesto de 280 000 píxeles;
   - respaldo SVG cuando se pierde el contexto, y vuelven a dibujar al restaurarse;
   - liberan programa y búferes en `pagehide`, y el dibujo se para;
   - sin saltos de velocidad: el mayor cambio entre pasos es 0,02–0,39 veces la mediana.
3. **Dirección de movimiento (criterio de editor):**
   - **Torre, satélites y monolitos** giran a velocidad casi constante (curva máx/mín de 1,1–1,5). Como peana giratoria de fondo funciona, pero no tienen acento: no hay anticipación ni respiración.
   - **El núcleo de partículas** transforma todos los puntos a la vez: misma curva y mismo instante. Es lo que Artiukh resuelve con un progreso local desfasado. Con un retardo por punto ganaría mucho, a coste cero.
   - **El presupuesto de 280 000 píxeles** deja las escenas al 72 % de su tamaño CSS. En pantallas retina se ven algo blandas. Para geometría es una decisión razonable; para fotos no lo es, y por eso las dos piezas nuevas usan otro tope (`devicePixelRatio` ≤ 2 y 1,6 Mpx).
4. **Los dos fondos animados no se limpian al salir.** Siguen dibujando tras `pagehide` y no borran recursos; el bucle de Olas de luz pide `requestAnimationFrame` aunque esté fuera de pantalla (no dibuja, pero no se detiene). Durante la pérdida de contexto Olas de luz sí enseña su respaldo, un degradado CSS bajo el lienzo, y vuelve a dibujar al restaurarse. Es menor: al desmontar el iframe, el navegador lo libera igualmente. Pero no cumple TJ-001 igual que las escenas.

## 3. Piezas nuevas

### 3.1 Foto en partículas (`scene-photo-particles`)

**Patrón extraído (Artiukh 3SJIPjlSjtM):**

- una rejilla de puntos, cada uno con la UV y el color de su celda de la foto;
- desplazamiento por un campo rotacional que sube y baja;
- relevo con la imagen real.

**Variaciones propias y por qué:**

| Decisión                                                                         | Frente a la referencia                                    | Motivo de dirección                                                                                                     |
| -------------------------------------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Banda que viaja** (progreso local `clamp((P − 0,62·d)/0,38)` + borde ondulado) | Explosión global y simultánea                             | Da dirección y lectura. El motivo (el águila, a la derecha) se va el último y vuelve el último, así la mirada lo espera |
| **Peso por luminancia**                                                          | _Bloom_ sincronizado                                      | Lo claro vuela más, sube y se acerca a cámara; lo oscuro pesa y cae. Es física que se lee, sin pasada de posprocesado   |
| **Curvas asimétricas, velocidad cero en los extremos**                           | Ida y vuelta simétricas de 2 s                            | Salida `x³(4 − 3x)`: despega despacio, pico al 2/3. Vuelta `1 − (1 − x)³(1 + 3x)`: aterriza con peso, pico al 1/3       |
| **Cámara con tres pistas desfasadas y contragiro de anticipación**               | Cámara fija                                               | Giro con pico en u = 0,50, acercamiento con pico en 0,40 y cabeceo con otra fase (EDIT-001, regla 8)                    |
| **Foto y partículas en el mismo lienzo y con la misma función de banda**         | Vídeo HTML encima y alineación por la altura del viewport | El relevo es exacto por construcción: la foto se borra donde despegan las partículas                                    |
| **Viento con dirección dominante** también en «Desde el punto de interés»        | —                                                         | La primera versión radial dejaba un agujero negro y tapaba el titular (corregido tras ver las capturas)                 |
| **Ruido propio:** rotacional analítico de un potencial de senos                  | _Curl noise_ de simplex                                   | Más barato y sin código ajeno                                                                                           |

**Medido (validador, 31/31):**

- el bucle cierra con una diferencia de 0,002;
- la luminancia mínima durante el relevo es el **95 %** de la de reposo (REC-002 pedía no tener valle);
- el mayor salto de velocidad es **0,20×** la mediana;
- 2 llamadas por fotograma y 1 textura;
- 240 KB de búferes con 20 000 partículas;
- 0 fotogramas por encima de 33 ms.

**Ajustes durante la noche, con su porqué:**

- **la dispersión bajó a la mitad,** porque la nube perdía la foto;
- **el tinte de luz se limitó a las luces altas,** porque lo volvía todo beige;
- **la densidad por defecto bajó de 32 000 a 20 000,** porque el vídeo de la tarjeta no entraba en 600 KB y además cuesta menos en móvil.

### 3.2 Anillo de fotos (`scene-photo-ring`)

**Patrón extraído (Artiukh 12yVUxIkag0 y Marriott):**

- imágenes en planos 3D;
- una cámara con pistas de distinta duración;
- RGB durante el viaje;
- anticipación y match cut por escala.

**Variaciones propias y por qué:**

| Decisión                                                      | Frente a la referencia                        | Motivo de dirección                                                                                                                                                              |
| ------------------------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Anillo de seis caras que gira**                             | Cámara que se traslada por una fila de planos | Las caras vecinas quedan siempre a la vista como contexto espacial. Con media vuelta, el bucle cierra exacto                                                                     |
| **Amago de −2° antes de cada giro**                           | Sin anticipación                              | Marriott: el gesto se lee mejor con un contramovimiento corto                                                                                                                    |
| **Velocidad del giro `60·x²·(1 − x)³`**                       | Tween simétrico                               | Arranca sin tirón y frena largo (pico al 40 %). La primera curva arrancaba con la aceleración al máximo: el validador lo midió (2,6× la mediana en la unión) y se cambió         |
| **Cámara que se adelanta**                                    | Pistas desfasadas sin intención narrativa     | Se aleja desde el amago, llega a su punto más lejano antes del pico del giro y vuelve mientras el anillo aún frena. La llegada es un acercamiento, como el match cut de Marriott |
| **Separación de color ∝ velocidad², en el shader de la foto** | RGB por posprocesado                          | Es 0 en reposo, así que la foto nunca se degrada quieta. No necesita segunda pasada                                                                                              |
| **Niebla atmosférica y paspartú del color de marca**          | Cortina por cuartos                           | Evita calcar la firma del original; la profundidad viene de la luz                                                                                                               |

**Medido (validador, 31/31):**

- el amago llega a −2,00°;
- pico de velocidad al 40 % del giro;
- velocidad al llegar: 0,0 % del pico;
- mayor salto en las uniones: **0,75×** la mediana (criterio de MOT-002);
- la cámara llega a su punto más lejano en u = 0,219 y el giro alcanza su mayor velocidad en u = 0,256;
- separación de color 0 en reposo y 0,0084 como máximo;
- 3 llamadas por fotograma, 3 texturas, un búfer de 432 bytes;
- 0 fotogramas por encima de 33 ms.

La métrica genérica de «salto/mediana» de `auditar-3d.mjs` sale alta en esta pieza (4,3). No es un defecto: alterna reposo y giro, así que la mediana es casi cero. La medida que vale es la angular del validador.

### 3.3 Revisión final en la tarjeta y en la web montada

En la revisión de los modos del constructor apareció un fallo mío: en modo capa (`?modo=capa`, la web montada) el fondo de las dos piezas nuevas no era transparente. `html` conservaba su color, porque la regla solo limpiaba `body`. Lo corregí como ya lo hacían las escenas de Codex (`.capa, .capa body, .capa #escena`) y volví a validar las dos: 31/31 cada una. En la tarjeta del selector (`?tarjeta=1`) las dos se ven centradas y sin texto.

## 4. Archivos

**Creados:**

- `content/animaciones/scene-photo-particles/`: `item.json`, `prompt.md`, `validar.mjs`, `CONSULTA_BIBLIOTECA.md`, `VALIDACION.md`, `media/`, `preview/` (`index.html`, `escena.js`, `parametros.js`, `reloj.js` y `recursos/` con 3 fotos y `RECURSOS.md`).
- `content/animaciones/scene-photo-ring/`: la misma estructura, con 6 fotos.
- `tests/visual/validacion/scene-photo-particles/` y `…/scene-photo-ring/`: capturas del validador.
- `scripts/auditar-3d.mjs` y `docs/auditoria-3d/mediciones.json`.
- Este informe.

**Modificados:**

- `scripts/validar-animacion.mjs`: la escalera de calidad del WebM sigue con CRF 47 y 50 si hace falta. Las piezas que ya entraban no cambian.

**Sin tocar:**

- las piezas existentes (también las de Codex con hallazgos);
- las fichas de `knowledge/`;
- las dependencias.

Las fotos son copias idénticas de las de «Foto con velo»: git las guarda una sola vez.

## 5. Para revisar juntos

1. **CRF 50 en el WebM de Foto en partículas.** Es el primer vídeo que llega a ese peldaño (el MP4 entra con CRF 30). A tamaño de tarjeta se ve algo más blando que el MP4. La alternativa es codificar los vídeos de tarjeta a 960 px de ancho, pero cambiaría la norma de todas las piezas. ¿Qué prefieres?
2. **Torre helicoidal.** Hay tres salidas:
   - bajar su cantidad por defecto de 26 a 18 láminas;
   - darle un presupuesto de píxeles menor que al resto;
   - revisar el orden de vértices de su geometría para activar `CULL_FACE` sin cambiar la imagen.

   Es una pieza validada de Codex, así que no la he tocado.

3. **Núcleo de partículas.** Añadirle un retardo por punto (el progreso local de Artiukh) quitaría el movimiento «en bloque». Es un cambio de dirección en una pieza validada; lo dejo a tu decisión.
4. **Los dos fondos animados no se limpian en `pagehide`.** Es un arreglo pequeño (cancelar el `requestAnimationFrame` y borrar recursos), con revalidación. ¿Lo hago?
5. **Recursos que faltan (no he inventado piezas críticas):**
   - **Capas con agujero (DEPTH-001, lote 30):** falta una máscara del sujeto por foto. Sin ella el paralaje duplica la imagen en el borde. Hace falta una herramienta de segmentación (no instalada ni autorizada) o máscaras hechas a mano.
   - **Teletransporte de Artiukh:** la fórmula de la distorsión radial no está leída entera.
   - **Triángulos e IBL de Artiukh:** necesitan un modelo 3D (y un HDR para la IBL).
6. **Sin probar todavía:** una GPU real, Safari, Firefox y un móvil físico. Todo lo medido es Chromium con SwiftShader.
7. **Densidad de Foto en partículas:** 20 000 por defecto (8 000–40 000). Con 32 000 se ve más fina, pero el vídeo de la tarjeta no entraba. Mírala en tu pantalla.
8. **Pendiente de antes:** hay un `/lint.log` suelto en la raíz del sistema de archivos, fuera del repositorio. No lo pude borrar.

## 6. Continuación: decisiones tomadas («lo dejo en tus manos, sigue»)

| Punto                                  | Decisión                                                                                                                                                                                  | Resultado medido                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. CRF 50 en un WebM                   | Se queda: solo afecta a una pieza, y bajar los vídeos a 960 px obligaría a revalidar las 52                                                                                               | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 2. Torre helicoidal                    | Ni menos láminas ni menos píxeles: se corrige la causa. `roundedFace` generaba las caras del lado negativo de cada eje en sentido contrario; con el orden corregido se activa `CULL_FACE` | Misma imagen: solo cambian píxeles del suavizado de bordes (como mucho 56 niveles, en una fracción pequeña del objeto). En la demo a 1280 px, durante 3 s y en dos pasadas, la torre baja de 6–9 a 0–2 fotogramas por encima de 33 ms, y los monolitos de 2–4 a 0. Los satélites ya iban bien (0 → 0; diferencia máxima de 22 niveles). La cinta de Möbius, de una sola cara, sigue sin descarte: sale idéntica (0 píxeles distintos). Las cuatro, revalidadas (36/36, 34/34, 34/34 y 32/32) |
| 3. Núcleo de partículas                | Progreso local por punto (Artiukh): una ola de arriba abajo con un 15 % de azar. A la vuelta, lo último en salir vuelve primero                                                           | Revalidado 34/34; el bucle sigue cerrando exacto                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 4. Fondos animados                     | En `pagehide` se detienen el bucle, el reloj y el observador; Olas de luz libera además programa, búfer y shaders                                                                         | Tras salir: 0 dibujos y 0 animaciones en marcha. Revalidados 25/25 y 24/24                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 5. Máscaras para las capas con agujero | Sigue pendiente, sin inventar nada: hace falta una máscara del motivo por foto                                                                                                            | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 6. Densidad de Foto en partículas      | Se queda en 20 000: en las capturas la foto se reconoce en la nube                                                                                                                        | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

Mientras parcheaba los motores apareció un fallo mío: el comentario `//` que añadí en una línea compacta se tragó el resto de la instrucción (`ready=true`), y las escenas mostraban su respaldo. La comparación píxel a píxel lo detectó antes del commit. Lo cambié por un comentario de bloque y repetí todas las comparaciones.

### 6.1 Salto entre fotos (`scene-photo-warp`)

**Patrón extraído:**

- el teletransporte de Artiukh (GeNjyb8UBKM): una distorsión radial de zoom entre dos escenas;
- el match cut por escala de Marriott (ythBGTLjot8);
- ExpoScaleEase de GreenSock (rwdlO3uIlwk).

La fórmula original de Artiukh no está leída entera, así que la distorsión es de diseño propio, no una reconstrucción.

| Decisión                                                                                    | Motivo de dirección                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Zambullida hacia el punto de interés de cada foto** (`data-foco`)                         | La mirada ya está ahí cuando empieza el salto; la foto siguiente sale de su propio punto de interés                                                                                                         |
| **Logaritmo de la escala**                                                                  | El zoom se percibe a velocidad constante, sin frenarse al acercarse (la lección de ExpoScaleEase)                                                                                                           |
| **Amago del 2,4 % hacia atrás y reposo que se acerca un 3,5 %**                             | La anticipación de Marriott, y que la imagen nunca esté quieta del todo                                                                                                                                     |
| **Corte en el pico de velocidad, con la misma rapidez a los dos lados**                     | La potencia de salida se calcula a partir de la zambullida, así que la velocidad no salta aunque los tramos duren distinto. Hay 2–3 fotogramas de mezcla («cambiar 1–2 fotogramas antes del corte suaviza») |
| **Desenfoque radial y separación de color ∝ velocidad²**, con muestras desfasadas por píxel | Una estela continua en lugar de copias escalonadas (la primera versión las tenía). En reposo se toma una sola muestra                                                                                       |
| **Giro de cámara de 2,5°, con el pico después del corte y sentido alterno**                 | Desfase de Artiukh; dos saltos seguidos no se repiten                                                                                                                                                       |
| **Marco quieto del color de marca**                                                         | El encuadre es la cámara y ancla la composición                                                                                                                                                             |

**Medido (validador, 32/32):**

- el corte cae en el paso 188 de 240, y el pico de velocidad en ese mismo paso;
- la velocidad es 0,957 antes del corte y 0,936 después;
- el amago llega a 0,976 y el reposo, como mucho, a 1,035;
- la profundidad elegida se alcanza exacta con 3, 6 y 10 × (error 0);
- desenfoque en reposo: 0,00016, por debajo del umbral, así que el shader toma una sola muestra;
- 1 llamada por fotograma y 3 texturas;
- vídeos de 521 KB (WebM) y 522 KB (MP4).

### 6.2 Vista previa (vp)

Los vídeos y pósteres salen de `datos.json` a archivos `medios-N.json` de menos de 8 MB cada uno, y la página los une al cargar. Así ningún archivo se acerca al límite de 16 MB del visor, que el `datos.json` anterior rozaba con 15,9 MB.

### 6.3 Sigue pendiente

- Las máscaras del motivo para las capas con agujero (punto 5).
- Probar con una GPU real, Safari, Firefox y un móvil físico.
- El `/lint.log` suelto en la raíz del sistema.
