# Rediseño del estudio creativo

Fecha: 2026-11-30. Petición expresa del dueño: «no me gusta la estetica de la web, cambia toda la estetica y sigue añadiendo cosas, quiero que sea mas atractiva».

## Dirección

La interfaz pasa de sala oscura a estudio claro: fondo frío suave, tarjetas blancas, marcos oscuros para demostraciones, violeta más profundo y titulares de mayor presencia. Se conservan SF Pro del sistema en Apple e Inter en otros equipos. Se cambia la paleta y los radios mediante tokens, sin añadir dependencias ni recursos externos.

Los valores actuales sustituyen las decisiones visuales anteriores del contexto y de la skill, por la nueva petición del usuario. Se mantienen la disciplina de tokens, los estados de controles, el foco visible y CopyButton como mecanismo de copia.

## Cambios de experiencia

- Portada con composición a dos columnas, demostración destacada reproducible y copia directa del efecto mediante CopyButton.
- Galería con tarjetas más grandes y búsqueda por nombre, descripción o técnica; admite búsquedas sin tildes, combina categoría y nivel y ofrece recuperación de resultados vacíos.
- Constructor con nueva introducción, paneles blancos, navegación horizontal por apartados, resumen de las piezas elegidas y miniatura en vivo.
- Selector de transiciones con búsqueda y filtros de nivel. Filtrar conserva la pieza elegida y coloca el recorrido al principio para evitar tarjetas recortadas fuera de vista. Sin resultados, la opción sin transición sigue accesible.
- Los accesos a crear desde portada y galería llevan a revisión durante desarrollo, para poder ver las piezas nuevas. En producción llevan al constructor publicado. Las rutas de revisión siguen excluidas fuera de desarrollo.
- Se conserva la distinción entre maquetas y contenido del negocio. No se preseleccionan las escenas de café ni se añaden por obligación. Los ejemplos de nombre y sector se cambian por opciones neutras.

## Apariencia de las demos

No se modifican piezas previamente validadas. La web montada conserva una base oscura para que la navegación y sus textos sigan siendo legibles aunque la interfaz de la app sea clara. Las opciones de color y tipografía de cada negocio siguen siendo contenido configurable.

## Contraste calculado de la paleta base

| Par                                         | Relación calculada |
| ------------------------------------------- | -----------------: |
| Texto principal sobre fondo de la app       |            15,79:1 |
| Texto secundario sobre superficie de campos |             4,81:1 |
| Blanco sobre botón violeta                  |             5,78:1 |
| Texto principal sobre marco oscuro          |            16,33:1 |
| Metadatos sobre marco oscuro                |             9,10:1 |

Son cálculos sobre colores base; no sustituyen una revisión completa de estados, transparencias, contenido del usuario o fondos animados.

## Revisión realizada

Se observaron la portada, la galería y el constructor en escritorio, así como la web montada dentro de su vista grande. Se usó la demo destacada y se observó el estado Copiado de su botón. Se buscó «particulas» sin tilde, se observó el efecto correspondiente, se recorrió un resultado vacío y se restauraron los 16 efectos publicados. En el constructor se buscó «diptico», se filtraron las opciones avanzadas, se vaciaron y limpiaron filtros y se observó el desplazamiento reiniciado a cero. Los registros consultados no mostraron errores ni avisos.

Una caché antigua de Tailwind no incorporó las utilidades nuevas al principio. Se detuvo el servidor, se apartó su caché de desarrollo dentro de work/ y se reinició; después se observaron los colores calculados del marco oscuro y su texto.

Lint y typecheck terminaron con código 0. No se ejecutaron tests, build ni validadores. Pendientes: revisión móvil, lector de pantalla, movimiento reducido emulado, todos los estados y contraste del contenido dinámico. Las expectativas de los tests sobre la antigua paleta o distribución requieren revisión de Claude; no se han modificado para hacerlos pasar.

## Continuación: una identidad reconocible

Petición posterior del dueño: mejorarla y hacerla única; después, «SIGUE».

La portada se convierte en un estudio para probar palabras y sensaciones. Su cartel combina texto editable, una K abierta propia y tres composiciones originales. Editorial usa Alegreya, círculos y una diagonal; Digital, Libre Franklin y figuras rectangulares; Esencial, fuentes del sistema y una composición centrada. Las fuentes se reutilizan desde los recursos locales de typography-pairs. Sus colores son contenido editable de la futura web y se guardan en lib/creative-directions.ts. Las medidas, geometría y movimiento de la interfaz se definen en tokens y CSS compartido.

El cartel se muestra quieto inicialmente y solo anima transform y opacity por una elección real o Reproducir. Respeta la opacidad y transformaciones finales de cada figura para evitar saltos al acabar. La preferencia de movimiento reducido propone un fundido; escuchar sus cambios cancela cualquier animación en curso. No se ha completado la revisión de ese modo en el navegador.

Cada dirección llega al constructor por un identificador conocido y texto literal limitado a 80 caracteres. La lectura de la petición está detrás de Suspense. Se preparan tres piezas publicadas: fondo, transición y pareja tipográfica, además del titular propio. El resto de escenas comienza sin seleccionar al entrar desde la portada. No se publican las piezas IMPLEMENTADO por usar una dirección. El constructor normal mantiene su selección original si no recibe una dirección conocida.

Dentro del constructor se puede aplicar otra dirección conservando el texto y las escenas opcionales ya elegidas. Deshacer recupera un único estado anterior de elecciones, valores, presentación del texto y marca. El contenido del texto se conserva incluso si se editó después de aplicar la dirección. No es un historial persistente: recargar parte de la dirección de la URL o de la selección inicial. Se añade navegación por apartados fija y separación de sus destinos para que la barra no oculte los títulos.

Se observaron el cartel en escritorio, la entrada Digital con texto propio, la aplicación Esencial y su deshacer tras editar el texto. El prompt mantuvo el texto nuevo, recuperó pareja y color anteriores y su copia mostró Copiado. No hubo errores o avisos en los registros consultados. Lint y typecheck terminaron con código 0. No se ejecutaron tests, build ni validadores. Siguen pendientes móvil, extremos de texto, todos los estados, movimiento reducido emulado, contraste dinámico y revisión de Claude. Estado: IMPLEMENTADO.

## Continuación: inicio como índice de creación

El dueño aporta una captura de las pastillas y pide un nuevo fondo, un inicio con todos los apartados y Crear web, únicamente como nombres. Se sustituye esa fila por un índice tipográfico. Incluye las nueve categorías de APARTADOS, incluso 3D / WebGL, y el acceso al constructor completo. El avance lateral utiliza los pósteres publicados existentes; al enfocar una categoría o pasar el ratón cambia el ejemplo. Crear web muestra una composición gráfica propia con el conjunto de nombres. Los recursos son decorativos de ejemplo, no contenido obligatorio de una web creada.

La paleta global ahora es papel cálido: fondo #eeeae2, superficie #faf8f3, campos #e5e1d8, borde #ccc7bd, texto #272921 y secundario #626459. Se conserva el acento #7046df. Esta sección sustituye los valores de la primera versión clara del documento. Contrastes base calculados: principal/papel 12,28:1, secundario/papel 5,02:1, secundario/campos 4,62:1 y blanco/violeta 5,78:1. No son una revisión del contraste de todos los estados.

La cabecera cambia a Inicio, Biblioteca y Crear web, como enlaces textuales. Los pasos del constructor también pierden las pastillas. Los controles funcionales de filtrado, elección y copia permanecen en las herramientas. El estudio de direcciones y las demos siguen accesibles bajo el índice inicial.

Referencias consultadas el 2026-11-30:

- [Rauno Freiberg](https://rauno.me/): portada observada en navegador; composición tipográfica grande y geometría simple. Se toma el cuidado de proporciones y espacio, no sus colores o composición literal.
- [Framer](https://www.framer.com/): portada observada en navegador; navegación textual, jerarquía clara y una demostración protagonista. Se adapta la relación entre orientación y avance visual al índice propio.
- [Linear](https://linear.app/): contenido público consultado por web; organización de funciones y presentación del producto. No se observó su composición visual en navegador en este recorrido.

No se copiaron código, textos promocionales, imágenes, vídeos ni fuentes de esas páginas. El índice y sus estilos se escribieron desde cero. La entrada de 3D lleva a la tarjeta existente de próximos apartados; no se declara contenido disponible donde aún no lo hay.

Revisión manual: diez nombres y cero botones dentro del menú, sin desborde de página a 1280 px; avance de teclado de Fondos a Transiciones de página con el póster correspondiente; enlace a 3D / WebGL visible en la galería y Crear web abriendo el constructor. El menú final cabe completo en la captura de escritorio observada. Los registros leídos no mostraron errores o avisos. Lint y typecheck terminaron con código 0. No se ejecutaron tests, build ni validadores. Móvil, tacto, lector de pantalla, todos los enlaces y movimiento reducido emulado siguen pendientes. Estado IMPLEMENTADO, pendiente de Claude.

## Petición posterior: adaptar la portada de Focus Flow, sin el reloj

La captura nueva del dueño sustituye la dirección del índice de nombres y el fondo papel. La versión actual utiliza blanco, tinta oscura y bronce, una barra lateral con iconos funcionales y selección gris, y un titular KINETIC / PROMPTS. grande en dos líneas. No incorpora el reloj, un objeto alternativo ni sus controles. La barra contiene solo herramientas reales de Kinetic. Los contenidos de las demos y su estado no cambian.

Antes de implementarla se consultaron el índice y seis fichas de conocimiento. La relación necesidad → ficha → decisión → archivo está en [CONSULTA_PORTADA.md](CONSULTA_PORTADA.md). Son ARCH-001, UX-002, UI-002, TYPE-001, DS-001 y A11Y-003. Se usa código propio, una estructura de servidor, un menú móvil details/summary y las fuentes ya cargadas. Los iconos responden a la captura más reciente, reemplazando la petición anterior de nombres sin iconos.

La nueva paleta global sustituye los valores anteriores de este documento: blanco #ffffff, campos #f0f1ef, borde #dedfe2, tinta #20251f, secundario #62695f y acento #87653e. Los marcos de demostración conservan su contraste oscuro independiente. Contrastes calculados: texto/blanco 15,60:1, secundario/blanco 5,67:1, secundario/campos 5,00:1, bronce/blanco 5,30:1 y texto/selección gris 13,20:1. Las decisiones y todos los valores viven en los tokens; no se añaden sombras ni imágenes nuevas.

Se observó escritorio a 1280 px con CTA visible, y la portada real en un marco temporal de 390 × 844 px con menú compacto y titular sin desbordar. El menú se abrió y cerró con teclado. No equivale a una revisión en teléfono real. El marco temporal se eliminó antes de la entrega. No aparecieron errores o avisos en los registros consultados. Lint y typecheck terminaron con código 0; tests, build y validadores no se ejecutaron. Quedan pendientes tacto, zoom, lector, revisión completa de enlaces/estados y aprobación visual de Claude. Estado IMPLEMENTADO.
