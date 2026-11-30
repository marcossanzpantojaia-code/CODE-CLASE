# Microinteracciones adaptables · entrega para Claude

2026-11-30. Las tres piezas nuevas permanecen **IMPLEMENTADO**. El botón magnético existente conserva sus archivos y su estado anterior.

## Piezas

| Pieza                    | Qué aporta                                                       | Controles particulares                  |
| ------------------------ | ---------------------------------------------------------------- | --------------------------------------- |
| Botón con relleno radial | Disco que cubre el botón desde el punto de entrada               | Forma de píldora o rectangular          |
| Tarjeta con foco de luz  | Luz interior y borde que siguen coordenadas locales              | Título, descripción, radio e intensidad |
| Botón con profundidad 3D | Capas elevadas e inclinación dentro de una caja pulsable estable | Inclinación y profundidad               |

Todas permiten fondo, superficie, color, texto de la muestra, titular, etiqueta de acción y tiempo de respuesta. El nombre del negocio se aplica al titular de muestra; la etiqueta de acción es independiente. Las tintas del control se calculan para la superficie y el relleno; la luz de la tarjeta se suaviza si hace falta según el contraste de los fondos compuestos muestreados. El color del texto general sigue siendo configurable y debe revisarse contra el fondo que elija el cliente.

## Adaptación al cliente

Los prompts piden revisar contenido, estructura, componentes y tokens del proyecto antes de integrar. Una microinteracción se incorpora al botón, enlace o tarjeta que tenga sentido para esa idea. La navegación conserva su enlace real; una acción conserva su botón, formulario, validaciones y respuesta real. Elegir un efecto no obliga a crear una sección de contacto, un formulario, una compra ni una reserva.

Las demos usan botones nativos que únicamente anuncian «Muestra activada… Sin acciones externas». No confirman operaciones. Los textos son literales, sin HTML y con límites: titular/título de tarjeta 64 caracteres, acción 40 y descripción 140. No se añaden imágenes, sectores ni productos de ejemplo al prompt definitivo.

`lib/compose.ts` añade esta regla al prompt compuesto cuando hay microinteracción. `web-assembly.tsx` denomina su región «Microinteracción»; el montaje conserva una demo de muestra, no impone su sección al proyecto real. En desarrollo, el enlace de Microinteracciones del menú lleva a `/revision#paso-microinteracciones`. La publicación sigue reservada al contenido VALIDADO.

## Selector y motor

`components/builder/micro-picker.tsx` sigue el patrón de tarjetas del selector 3D, sin reorganizar la arquitectura: radios nativos, fila horizontal, flechas, teclado, carga próxima a pantalla, estados de carga/error/reintento y reproducción explícita. Usa las previews nuevas en modo tarjeta; para piezas con póster existente muestra ese póster completo y permite elegirlas, conservando la demo en vivo del constructor. Comienza en «Sin microinteracción».

Cada preview incluye HTML propio, motor local y reloj local, sin dependencias. Los eventos de puntero fino se agrupan en un RAF; tacto y teclado conservan el botón nativo. El seguimiento no captura el puntero ni impide el scroll. Las animaciones se limitan a transform/opacity; geometría y textos se actualizan al configurar o medir. Reloj, animaciones, RAF, observadores y listeners se limpian al salir. Hay loop=0, mensajes de parámetros/replay, pausa, capa transparente y reducción de movimiento con fundido tras pulsar Reproducir.

Se detectó por lectura que el reloj local usado en nuestras ocho demos pendientes anteriores (seis 3D y dos fondos) dejaba de muestrear al pausar WAAPI externamente. Se corrige esa condición en sus copias y en las tres nuevas: una pausa externa puede congelar la fase; la pausa del usuario, la pestaña oculta y la salida de pantalla sí paran el RAF. No se ejecutó el validador para comprobar ese caso. No se modifica el validador general ni piezas validadas.

## Revisión y límites

Revisión manual local: tres demos en escritorio, activación con clic/Enter, estado de muestra sin acción externa, render de capas, marcos reales de 390 × 844 y 390 × 244, selector con previews, teclado y reproducción. Se observó una etiqueta de 40 W dentro de un botón de 310 × 104, sin ancho extra, en la miniatura real de 392 × 245. Se revisaron nombre «Archivo Nómada» y etiqueta «Ver mi colección» independientes, la regla de adaptación en el prompt y su demo en el montaje. El selector y montaje observados no mostraron avisos ni errores de consola.

Hay siete comprobaciones propuestas por pieza, veintiuna en total: ciclo/render, geometría específica, teclado/semántica, textos literales, ancho/objetivos, reducción de movimiento y contraste calculado desde estilos reales. **No ejecutadas**. Lint y typecheck terminaron con código 0; contenido copió 52 carpetas. No se ejecutaron tests, build ni validadores.

Pendiente de Claude: auditar las comprobaciones antes de ejecutarlas; comprobar congelación externa del reloj; revisar activación táctil en dispositivo híbrido, teclado completo, lector real, zoom 200 %, colores extremos, Safari/Firefox, múltiples instancias y coste de seguimiento. La geometría radial es una adaptación propia del patrón de estados de BTN-001; no está documentada como tal en esa ficha. Spotlight es una tarjeta autónoma, sin atribuirse mediciones de una rejilla grande. No se declara ninguna pieza validada.
