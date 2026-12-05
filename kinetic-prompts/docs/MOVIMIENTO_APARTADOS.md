# Movimiento de los apartados

Encargo del dueño (2026-12-04): «en cada apartado quiero animaciones y transiciones». Cada apartado de la app
(Inicio, Biblioteca, Crear web y Premium) tiene su entrada, y al pasar de uno a otro hay una transición. Sigue
lo pedido en `docs/REDISENO_APP.md`:

- §3: una línea del color de acento barre la pantalla y la página nueva entra con un leve ascenso;
- §5: los contadores suben una sola vez y nada se anima fuera de pantalla.

## Reglas

- Solo tokens de `styles/tokens.css` (sección Movimiento), un único easing (`--ease`) y solo `transform` y
  `opacity`. El contador anima un entero registrado con `@property`, que solo cambia su texto.
- Nada de JavaScript para la entrada: es CSS y empieza con la primera pintura. Sin JavaScript, todo se ve.
- Lo que nace por debajo de la pantalla espera oculto y se anima al llegar.
- Movimiento reducido: fundidos de 100 ms sin desplazamientos (ver más abajo).
- Nada se anima por animar: cada movimiento acompaña algo que aparece, cambia o se elige.

## Piezas

| Archivo                         | Qué hace                                                                                                    |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `styles/movimiento.css`         | Las variantes de entrada, la espera por debajo de la pantalla y el paso entre rutas.                        |
| `components/site/movimiento.ts` | `mov(tipo, i)`: los atributos `data-mov` y el orden `--i` de un elemento.                                   |
| `components/site/lineas.tsx`    | `<Lineas>`: un titular partido en líneas que suben desde su máscara.                                        |
| `components/site/cifra.tsx`     | `<Cifra>`: un número que sube desde 0; el lector de pantalla lee el número final.                           |
| `components/site/revelador.tsx` | Marca con `data-mov-espera` lo que nace por debajo de la pantalla y lo suelta al llegar. Vive en el layout. |
| `components/site/recolocar.ts`  | `useRecolocar`: al filtrar, lo que sigue se desliza a su sitio nuevo (técnica FLIP).                        |
| `components/site/paso.tsx`      | `<Paso>` (la página) y `<Ancla>` (la cabecera) para el paso entre apartados.                                |

## Variantes de entrada (`data-mov`)

| Variante  | Movimiento                                                                                                                                                                                                                               | Dónde                                |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `sube`    | Aparece subiendo `--mov-sube`.                                                                                                                                                                                                           | Antetítulos, textos, tarjetas, pie   |
| `lineas`  | Cada línea del titular sube desde detrás de su máscara.                                                                                                                                                                                  | Titulares de cada apartado           |
| `filo`    | La raya superior se traza de izquierda a derecha y el contenido sube detrás.                                                                                                                                                             | Cabeceras de la biblioteca           |
| `telon`   | Un telón del color del fondo se retira hacia arriba y la imagen se asienta.                                                                                                                                                              | Imágenes de Premium                  |
| `cifra`   | El número cuenta desde 0 una sola vez (`--mov-cifra`).                                                                                                                                                                                   | Recuentos de Biblioteca y Premium    |
| `desliza` | Entra de lado; `--sentido` (1 o -1) dice si se avanza o se vuelve. El `<main>` que lo lleva recorta en horizontal (`overflow-x: clip`): en el móvil, lo que se sale un instante agrandaba el viewport y cortaba el paso entre apartados. | Pasos del constructor y su recorrido |

El orden dentro de un grupo es `--i` (o `--mov-lote`, que pone el revelador según el orden de llegada) ×
`--mov-escalon`, con un tope de 8 pasos. La cruz de lo elegido en el constructor (`SelectionMark`) aparece con
un pequeño salto (`--mov-salta`).

## Qué se mueve en cada apartado

- **Inicio:** la pantalla de carga solo en la primera visita. El cierre («Creemos tu web.») sube línea a línea
  y las columnas del pie suben en orden al llegar.
- **Biblioteca:** el titular aparece línea a línea, el recuento de efectos sube y el panel de filtros entra
  después. Cada apartado traza su raya y sus tarjetas suben escalonadas. Al filtrar, las tarjetas que siguen se
  deslizan a su sitio y las nuevas suben.
- **Crear web:** el titular entra línea a línea y el recorrido «De la idea a tu próxima web» se desliza paso a
  paso. En el constructor, cada apartado entra por la derecha si se avanza y por la izquierda si se vuelve, y
  la cruz de lo elegido salta.
- **Premium:** el recuento de webs sube, el titular entra línea a línea, las tarjetas suben y sus imágenes se
  descubren tras un telón. La banda de suscripción sube al llegar.

## Paso entre apartados

Con las View Transitions de React (`<ViewTransition>` de `react`), sin dependencias:

- **La página** (`<Paso>` alrededor de cada `<main>`): la que se va sube la mitad de `--paso-sube` y se funde
  en `--dur-ui`; la nueva sube `--paso-sube` en `--dur-paso` y aparece.
- **La línea:** una raya de `--paso-filo` en `--accent` barre la pantalla de abajo arriba.
- **La cabecera** (`<Ancla>`): la nueva sustituye a la anterior sin moverse y queda por encima.

Tres detalles que explican cómo está hecho:

1. **Parejas con nombre.** Con Cache Components, Next guarda la página anterior oculta en un `<Activity>` y
   React no anima la entrada de la nueva por separado. Por eso las dos páginas comparten nombre (`kp-pagina`,
   `share="kp-paso"`) y se animan como pareja. Si la otra ruta no tiene `<Paso>`, la que se va se funde igual
   (`exit="kp-sale"`).
2. **Nada fijo por encima de la pantalla.** Al navegar, Next mide los hijos de la página nueva; si alguno queda
   por encima del borde superior, desplaza la página. La línea espera justo bajo el borde inferior y solo tiene
   color mientras dura un paso (`:active-view-transition`): así no aparece en una captura de página completa
   ni al imprimir.
3. **Atrás y adelante del navegador** no hacen paso: Next recupera la página guardada al instante y la deja
   donde estaba. Al volver a mostrarse, sus entradas CSS se repiten.

### Inicio y su escena 3D

Navegar desde Inicio y volver a él puso a prueba la escena 3D. Se ha ajustado así:

- **La pantalla de carga sale una vez por visita.** Al volver a Inicio, o al llegar con un paso en marcha
  (`:active-view-transition`), no sale: el contenido entra con el paso y la escena aparece al estar lista.
- **Sus cifras no pasan por React.** Se escriben en el DOM en cada fotograma, sin volver a pintar la precarga ni
  la portada: ese trabajo ya no compite con la página nueva si se navega mientras carga.
- **La escena se pausa al pulsar un enlace a otro apartado,** también si aún está cargando. En un equipo lento,
  sus fotogramas retrasaban la página nueva hasta 5 s; ahora tarda menos de 1 s. Si la navegación no llega, la
  escena vuelve a pintar a los 3 s.
- **El contexto WebGL no se pierde al salir.** Next guarda la página oculta y, al volver, el motor nuevo usa el
  mismo lienzo. Antes, el contexto se perdía y la escena se quedaba en blanco. Lo que ocupa memoria (texturas,
  mallas y destinos) se sigue liberando.
- **El lienzo cambia de tamaño justo antes de pintar.** Si la escena baja su resolución en un equipo lento, ya no
  se ve un fotograma en negro.

### Premium y sus portadas

Las portadas son el LCP de Premium y el telón las descubre al llegar, así que tienen que estar listas antes del
paso. Están hechas así:

- **Se pintan desde el cliente** (`app/premium/_components/imagen-portada.tsx`). Desde un Server Component,
  React mete en el payload de la ruta una pista de precarga por cada `<img>` sin `loading="lazy"`, y Next la
  aplica también cuando solo precarga `/premium` desde el menú o el pie de Inicio. Allí nadie usaba las
  portadas y Chrome avisaba a los pocos segundos («preloaded using link preload but not used»). En la carga
  directa, la respuesta sigue precargándolas (cabecera `Link`).
- **Inicio las calienta** con `useCalentarRuta` (`components/site/calentar.ts`) cuando un enlace a Premium se
  acerca a la pantalla, con el mismo margen de 200 px con el que Next precarga la ruta. Las pide con
  `new Image()`, sin `<link rel="preload">`: si no se navega, no hay aviso; si se navega, el paso las encuentra
  listas.
- **Ni `loading="lazy"` ni `fetchPriority="low"`** en las portadas que se ven al llegar: React no las precargaría
  y el LCP llegaría más tarde.

## Movimiento reducido

Los tokens dejan los desplazamientos en 0 y las duraciones en 100 ms, sin escalonado. Además:

- el telón, la raya de las cabeceras y la cruz de lo elegido pasan a un fundido;
- el contador muestra el número final;
- el paso entre apartados es un fundido cruzado de 100 ms, sin la línea;
- al filtrar, nada se desliza.

## Cómo añadir movimiento a algo nuevo

- **Un elemento:** `<p {...mov("sube", 2)}>`. El número es su orden en el grupo.
- **Un titular:** `<h2 {...mov("lineas", 1)}><Lineas lineas={["Primera línea", "segunda."]} /></h2>`.
- **Un número:** `<Cifra valor={n} />`.
- **Una lista que se filtra:** `data-recolocar="clave"` en cada pieza, y `medir()` de `useRecolocar` antes de
  cambiar el filtro.
- **Una página nueva:** `<Ancla>` alrededor de su cabecera y `<Paso>` alrededor de su `<main>`.

No pongas `data-mov` en un elemento que ya tenga su propia animación de `transform`: las dos se pisan.

## Comprobación (2026-12-04)

Probado con Playwright contra el servidor de desarrollo, a 1280 y 375 px y con movimiento reducido:

- fotogramas de cada entrada, con las animaciones congeladas y llevadas a cada instante;
- los pasos entre todos los apartados, más lentos para verlos: sin saltos de desplazamiento y sin errores ni
  avisos en la consola;
- el filtrado de la biblioteca (22 tarjetas recolocándose), los pasos del constructor en los dos sentidos y la
  cruz de lo elegido;
- con movimiento reducido, ninguna entrada dura más de 100 ms ni se desplaza;
- de Inicio a la biblioteca con la pantalla de carga aún puesta: el test e2e «el inicio lleva a la galería»
  fallaba antes 2 de cada 4 veces y ahora pasa 8 de 8;
- atrás a Inicio: la escena vuelve, sin pantalla de carga y sin fotogramas en negro (30 capturas seguidas).
