# {{title}}

## 1. Objetivo visual

Crea una sección de scroll de nivel intermedio con siete fotos de un mismo universo visual. Forma un collage alrededor de una imagen central. Al bajar, amplía la central hasta llenar el viewport y aleja las otras seis a distintas velocidades. Usa {{background}} como fondo y {{accent}} en las superficies de apoyo y el sello. Muestra «{{name}}» como nombre del collage, con un máximo de 48 caracteres. Mantén el texto fuera de las fotografías y desvanece los rótulos al avanzar el primer 30 %.

## 2. Stack

Usa HTML, CSS sticky y JavaScript nativo, sin instalar dependencias. Calcula un progreso lineal del scroll y aplica únicamente `transform` y `opacity`. En la demo repetible usa Web Animations para un reloj de opacidad; no dependas de `Date.now()`, del timestamp de `requestAnimationFrame` ni de temporizadores para el progreso. Es una adaptación propia de ZOOM-001; la implementación y las variantes de integración requieren pruebas en el proyecto receptor.

## 3. Estructura

Antes de escribir código, revisa el proyecto y coloca la sección entre los bloques existentes sin cambiar su arquitectura ni su sistema de diseño. Elige siete fotos o reutiliza distintos encuadres de los recursos disponibles y documenta su origen y licencia.

1. Crea un contenedor de 300vh, con un hijo `position: sticky; top: 0` de 100vh y ancho completo. Recorta el desbordamiento dentro del hijo; ningún ancestro del sticky debe tener `overflow: hidden` ni transformaciones que alteren su contexto.
2. Dentro del sticky, crea siete capas absolutas de ancho y alto completos, centradas con flex y con `transform-origin: 50% 50%`. Coloca cada foto dentro de su capa.
3. La foto central ocupa {{centerSize}} % del ancho y {{centerSize}} % del alto de la escena. Usa `object-fit: cover` y una imagen con resolución suficiente para su tamaño final.
4. Distribuye las otras seis alrededor sin tapar la central: arriba izquierda, arriba centro, arriba derecha, abajo izquierda, abajo centro y abajo derecha. Mantén las posiciones y los tamaños como layout estático; escala las capas completas.
5. Añade un título, una descripción accesible del efecto y un sello. Elige tinta clara u oscura según el contraste con las superficies configuradas.
<!-- solo: nextjs -->
6. **Next.js App Router:** conserva el marcado en el componente existente y aísla la medición y los listeners en un componente cliente pequeño. Inicializa después del montaje y limpia listeners, animaciones y RAF al desmontar. Respeta la versión y las convenciones del proyecto.
<!-- fin -->
<!-- solo: astro -->
6. **Astro:** usa un componente `.astro` con el marcado y un script local. En proyectos con navegación cliente, limpia la instancia antes del cambio de página y vuelve a inicializarla en el evento de carga correspondiente, sin duplicar listeners.
<!-- fin -->
<!-- solo: html -->
6. **HTML:** coloca el marcado en su sección y un script de módulo al final del documento. Encapsula el estado para permitir varias instancias y libera los recursos al retirar la sección.
<!-- fin -->

## 4. Comportamiento paso a paso

1. Mide el comienzo del contenedor en coordenadas del documento y el recorrido útil: altura del contenedor menos altura del sticky. Calcula `p = clamp((scrollY − comienzo) / recorrido, 0, 1)`.
2. Interpola linealmente la escala central de 1 a `100 / {{centerSize}}`. El tamaño inicial y su escala inversa deben dar una cobertura final del 100 % en ambos ejes.
3. Toma como escalas exteriores de referencia 5, 6, 5, 6, 8 y 9. Para cada una, usa `escalaFinal = 1 + (referencia − 1) · {{depth}}` e interpola de 1 a esa escala con el mismo progreso. La intensidad no modifica la cobertura final de la central.
4. Aplica las escalas a las capas de pantalla completa. Sus desplazamientos respecto al centro crecen con ellas. Al retroceder, el mismo progreso debe reconstruir exactamente el mismo estado, sin acumulación ni easing.
5. Recalcula las medidas en resize. Lee geometría fuera del trabajo repetido de cada fotograma y agrupa las escrituras de transformaciones.
6. Para una demo autocontenida, anima solo la opacidad de un elemento `#reloj` mediante Web Animations: reposo de 0,6 s, ida de 3,4 s, meseta de 0,6 s y vuelta de 1,4 s. Lee esa opacidad en RAF para mover el scroll nativo y aplicar el progreso. El ciclo completo dura 6 s y termina en el mismo estado en que empieza.
7. En la demo, `?loop=0` espera sin bucle; `kp:replay` inicia un ciclo único. Sin esa opción, repite. Al recibir rueda, toque o teclas de navegación, cancela el reloj y sigue el scroll real. En la web final, usa directamente el scroll de su sección sin mover automáticamente la página completa.
8. Escucha `{type:"kp:params", params}` y `{type:"kp:replay"}` sin recargar. Valida objetos, tipos y números finitos; limita los rangos, acepta solo colores hexadecimales de seis dígitos e inserta el nombre con `textContent`. En `?modo=capa`, deja el fondo transparente y oculta los rótulos decorativos, conservando el efecto y el control accesible.

## 5. Parámetros configurables

- Fondo: {{background}}.
- Color de marca en las superficies de apoyo y el sello: {{accent}}.
- Ancho y alto iniciales de la central: {{centerSize}} %, entre 22 % y 32 %; recalcula siempre su escala inversa.
- Intensidad de dispersión de las seis fotos exteriores: {{depth}} ×, entre 0,6 × y 1,4 ×.
- Nombre del collage: {{name}}, hasta 48 caracteres; ajusta su envoltura en pantallas estrechas.

## 6. Responsive

Conserva las siete capas con posiciones porcentuales a 390, 768 y 1440 px. Revisa la separación y el encuadre en vertical; la central debe seguir cubriendo ambos ejes al final, también tras cambiar de tamaño. Apila los rótulos en móvil y permite partir nombres largos. Reserva las dimensiones de las imágenes y limita su resolución al tamaño necesario; no descargues siete originales enormes. No añadas scroll horizontal ni captures el desplazamiento de la página receptora.

## 7. Accesibilidad

Respeta `prefers-reduced-motion` al cargar y cuando cambie: elimina el zoom, el scroll automático y el recorrido largo; conserva un collage estático de una pantalla. Ofrece «Reproducir» como botón real con foco visible y objetivo mínimo de 44 px. Solo tras pulsarlo, alterna entre collage e imagen central a pantalla completa mediante un fundido de opacidad de 160 ms; no animes la escala ni desplaces la página. Los mensajes automáticos no activan ese fundido. Conserva el foco en el botón y comunica el estado con `aria-pressed`. Describe las imágenes significativas, deja vacíos los alt de repeticiones decorativas y evita anuncios durante el bucle.

## 8. Rendimiento

Anima únicamente `transform` y `opacity`; no interpoles `top`, `left`, tamaños, filtros ni sombras. Usa posiciones estáticas para componer el collage. No mantengas `will-change` en las siete capas: cualquier promoción opcional debe limitarse al tramo activo y retirarse después. Decodifica los recursos antes del autoplay, reutiliza las mismas imágenes cuando proceda y detén el RAF al pasar a scroll manual. Cancela reloj, fundidos y listeners al desmontar. Mide el coste en móvil real antes de publicar.

## 9. Criterios de validación

Comprueba en el proyecto receptor, sin darlo por probado de antemano:

- Siete capas con origen común; a tamaño central de 25 % e intensidad 1 ×, escalas finales 4, 5, 6, 5, 6, 8 y 9. En p = 0,5 deben ser 2,5; 3; 3,5; 3; 3,5; 4,5 y 5.
- Cobertura central final del 100 % con tolerancia de 2 px, para tamaños de 22 %, 25 % y 32 %, en los tres anchos indicados. Las seis fotos de apoyo deben quedar fuera al final incluso con la intensidad mínima.
- Sticky medido en distintas posiciones del scroll, reversibilidad de las matrices y los rectángulos, continuidad visual del cierre y nitidez de la central.
- Parámetros aplicados sin recarga, mensajes malformados ignorados, `kp:replay` repetible y ausencia de autoplay con `?loop=0`.
- Movimiento reducido quieto al cargar y tras recibir replay; solo el clic en «Reproducir» produce un fundido breve. Revisa también el cambio de preferencia en vivo.
- Ausencia de errores de consola y desbordamiento horizontal; modo capa transparente. Revisa Safari, Firefox, teclado, zoom y dispositivos móviles reales antes de publicar.
