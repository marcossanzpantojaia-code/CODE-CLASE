# Apartado 3D · entrega para Claude

2026-11-30. Alcance de esta entrega: exclusivamente 3D. Estado de las seis piezas: **IMPLEMENTADO**.

## Colección

| Pieza                 | Forma y movimiento                                    | Controles propios                                       | Malla por geometría                                  |
| --------------------- | ----------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------- |
| Anillo escultórico 3D | Toro deformado con giro periódico                     | Grosor y deformación                                    | 11 520 vértices; 276 480 bytes                       |
| Cinta de Möbius       | Cinta de una cara con giro continuo                   | Anchura, medio giro o giro y medio                      | 9 216 vértices; 258 048 bytes                        |
| Órbitas de satélites  | Núcleo y esferas en tres planos                       | Cantidad, radio, tamaño e inclinación                   | 3 840 vértices; 107 520 bytes                        |
| Monolitos en onda     | Corona de columnas redondeadas con alturas periódicas | Cantidad, radio, altura y amplitud                      | 2 304 vértices; 64 512 bytes                         |
| Torre helicoidal      | Láminas redondeadas que se ordenan en espiral         | Cantidad, anchura, altura, torsión y separación lateral | 2 304 vértices; 64 512 bytes compartidos             |
| Núcleo de partículas  | Morph periódico esfera → anillo o hélice → esfera     | Densidad, tamaño CSS, dispersión y destino              | 3 600 puntos; 28 800 bytes por defecto en escritorio |

Möbius, satélites, monolitos y torre comparten colores principal/secundario y fondo, encuadre, orientación, acabado metálico o cerámico, rugosidad, duración y titular literal. El núcleo usa color por punto en lugar de esos dos controles de material. El anillo conserva sus controles anteriores. El acabado es iluminación estilizada propia; no es un material PBR completo.

## Selector y convivencia

`components/builder/scene-picker.tsx` presenta radios nativos en una fila horizontal, flechas de desplazamiento, muestras estáticas y reproducción voluntaria. Cada iframe se monta al acercarse a pantalla y se desmonta al alejarse. El estado WebGL se comunica mediante `kp:scene-ready`, comprobando la ventana emisora en el selector. Hay estados de carga, error y reintento. No se genera una imagen o vídeo de catálogo por esta vía.

3D sigue siendo opcional: comienza sin escena y nunca se añade una temática por defecto. Se elige una sola escultura. Sus parámetros llegan al prompt, a la demo en vivo y al montaje mediante la integración `d` existente. «Restablecer escena 3D» devuelve todos los parámetros de la pieza elegida a sus valores iniciales, incluidos colores y titular, sin cambiar otras categorías.

## Render y recursos

Las geometrías, shaders y respaldos SVG son propios. No hay imágenes, modelos remotos ni nuevas dependencias. Cada demo incluye su motor y una copia local del reloj para ser autocontenida. Las cinco piezas posteriores al anillo limitan el canvas a 280 000 píxeles y al 85 % de su tamaño CSS. El anillo conserva su presupuesto de 260 000 píxeles.

Satélites y monolitos reutilizan una geometría con `ANGLE_instanced_arrays` cuando existe. Si falta la extensión, se dibuja cada instancia por separado, manteniendo los límites del control. En la sesión local se observaron 16 instancias de satélites (15 más núcleo) y 18 monolitos, con una llamada por escena. No se midieron FPS, temperatura ni consumo en GPU real.

La torre sigue ese mismo patrón, con 12–40 láminas. Su grosor se limita según altura y cantidad para conservar un hueco entre planos. Se observaron 40 instancias con una llamada en el extremo de cantidad y torsión de 540°. Las partículas usan una llamada `POINTS`, un búfer de índice/fracción y mezcla de superficies en el vertex shader. No son esferas instanciadas ni un sistema GPGPU. A 600 px o menos usan el 60 % de la cantidad elegida: se observaron 2 160 puntos y 17 280 bytes en el marco móvil con el valor inicial de 3 600. El diámetro se expresa en píxeles CSS, compensado por resolución/perspectiva y acotado por el límite del dispositivo.

Las seis demos tienen encuadre compacto para altura de hasta 520 px: texto a la izquierda, objeto a la derecha y controles abajo, evitando el solapamiento observado en las demos pequeñas del constructor. Los titulares largos reducen su escala y ocultan la etiqueta decorativa en ese encuadre. A 390 × 844 px mantienen el objeto debajo del titular. El ajuste no altera el diseño de la aplicación.

El movimiento procede del reloj de opacidad; los shaders consumen su fase. `?loop=0` espera, `kp:params` actualiza controles y `kp:replay` repite. El reloj atiende pausa, pestaña oculta, visibilidad, movimiento reducido y limpieza. Con reducción activa, un clic real en «Reproducir» ofrece un fundido sin rotación. Sin WebGL se muestra un respaldo estático; contexto perdido y restaurado disponen de manejadores.

## Revisión realizada y pendiente

Revisión manual local: render de las tres piezas, composición a 1280 px, marcos de 390 × 844 px con las páginas reales, cambio de anchura y giro de Möbius, restauración de parámetros, selección por flechas del teclado, reproducción de monolitos e integración de su sección en el montaje. El marco móvil de Möbius tenía ancho visible y de contenido de 390 px. El selector y montaje revisados no mostraron avisos ni errores de consola en esa observación.

En la primera ampliación se escribieron seis comprobaciones por pieza. Esta continuación añade siete para la torre y ocho para partículas: búfer real y píxeles, cambio y cierre de ciclo, actualización geométrica/texto literal, llamadas WebGL reales, fundido reducido, recuperación de contexto y encuadre compacto. En partículas se miden además densidad móvil, destino del morph y ausencia de reasignación por fase. **No se ejecutaron**. Tampoco tests, build ni validador general.

Revisión manual de esta continuación: render de torre/núcleo a 1280 px, cambio de torsión/cantidad mediante controles, representación intermedia del morph, elección de hélice, densidad móvil, marcos de 390 × 244 y 390 × 844, restauración y selección por teclado. Un titular de 64 W quedó dentro de una miniatura real de 392 × 245 sin desbordamiento de su documento. Las consolas observadas de ambas demos no mostraron errores ni avisos. Estas observaciones no sustituyen la validación ni una medición de FPS.

Pendiente de Claude: ejecutar y revisar las comprobaciones; auditar normales y continuidad de Möbius; comparar parámetros extremos y titulares largos; medir la alternativa sin instancing; revisar pérdida/restauración, reducción de movimiento, lector de pantalla, zoom 200 %, Safari/Firefox, móvil y GPU reales. Confirmar si conviene mantener copias autocontenidas del motor o generar esas copias en otro momento: esta entrega conserva la estructura actual.
