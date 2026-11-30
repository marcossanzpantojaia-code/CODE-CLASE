# {{title}}

## 1. Objetivo visual

Crea un cartel opaco de color {{color}} que entra desde la esquina inferior derecha con un giro de {{angle}} grados y una escala inicial de 0,86. Al cubrir la pantalla, el cartel se endereza y su titular se lee en tres líneas: {{name}}, «EN» con contorno y «MOVIMIENTO.». Un círculo con dos ejes acompaña la composición. Después del cambio de página, el cartel continúa hacia la esquina superior izquierda. La duración completa es {{duration}} s. Los textos decorativos son ejemplos; adáptalos al negocio real sin crear una sección nueva.

## 2. Stack

HTML, CSS y JavaScript nativo, con un reloj de opacidad Web Animations. Usa solo transform y opacity durante la reproducción. No añadas librerías, fuentes, filtros, recursos de terceros ni sombras animadas. La rotación y el cambio de escala son una adaptación de SECT-001 a una transición temporal; los secundarios toman su coordinación de EDIT-001.

## 3. Estructura

Inspecciona primero layout, navegación y contenido del proyecto. Reutiliza sus mecanismos de carga y una única cobertura.

1. Crea una capa fija decorativa con recorte y pointer-events none. Dentro coloca un cartel centrado que sobresale 4 px por cada borde.
2. Reparte la composición entre antetítulo, titular en tres líneas con recorte propio y pie. Dibuja el círculo y sus ejes con CSS estático.
3. Inserta {{name}} como texto literal, hasta 18 caracteres. Usa una escala fluida en rem, vw y vh. Si una línea excede el ancho, mide el texto al actualizar y reduce el tamaño de las tres líneas proporcionalmente; no deformes las letras con scaleX.
4. Calcula blanco o negro para la tinta según la luminancia de {{color}}. Conserva el contorno de la segunda línea.
<!-- solo: nextjs -->
5. **Next.js App Router:** controlador cliente en el layout, coordinado con la navegación existente y el destino listo. Limpia reloj y listeners al desmontar.
<!-- fin -->
<!-- solo: astro -->
5. **Astro:** integra la cobertura en el layout y enlaza inicialización y limpieza a los eventos de navegación existentes, conservando los enlaces.
<!-- fin -->
<!-- solo: html -->
5. **HTML:** conserva href funcionales. Si cambia el documento, deja el destino cubierto hasta que esté listo.
<!-- fin -->

## 4. Comportamiento paso a paso

1. Usa progreso q de 0 a 1 durante {{duration}} s: entrada hasta 0,42, meseta cubierta de 0,42 a 0,58 y salida hasta 1. La curva guía es smoothstep, limitada entre 0 y 1.
2. El recorrido horizontal de salida o entrada es 1,35 veces la diagonal del viewport; acompáñalo con un 12 % del alto en vertical. En la entrada pasa de escala 0,86 y giro −{{angle}} grados a escala 1 y giro 0. En la salida pasa a escala 0,92 y giro +{{angle}} grados.
3. Las tres líneas entran desde translateY(110%) con inicios en q = 0,10, 0,14 y 0,18 y duración de 0,24 del progreso. Salen hacia −110% con inicios en 0,58, 0,605 y 0,63 y duración 0,19.
4. El círculo gira 110 grados a lo largo del gesto y pasa de escala 0,8 a 1 durante su primera mitad. No cambia la geometría del cartel.
5. Cambia el contenido solo en la meseta y espera al destino. Si un fotograma lento la salta, pinta un estado completamente cubierto antes de avisar.
6. La demo alterna Inicio → Proyectos → Inicio con 0,8 s iniciales, 1 s entre transiciones y 1,8 s finales. Ofrece pausa y continuación. ?loop=0 espera a replay; ?modo=capa oculta maqueta y controles, deja transparencia y emite un kp:covered por replay.
7. Valida tipos y rangos en kp:params. Un kp:replay cancela lo anterior y deja un reloj.

## 5. Parámetros configurables

- Color: {{color}}, hexadecimal de seis dígitos y color de marca.
- Duración: {{duration}} s, de 0,6 a 2 s.
- Giro: {{angle}} grados, de 0 a 12.
- Palabra protagonista: {{name}}, hasta 18 caracteres.

## 6. Responsive

Recalcula recorrido y ajuste tipográfico al redimensionar o modificar el texto. Revisa 390 × 844 y 1440 × 900 px con la palabra más larga admitida. No midas el layout por fotograma. Mantén antetítulo, tres líneas y pie dentro del cartel.

## 7. Accesibilidad

Con prefers-reduced-motion, la demo queda quieta y Reproducir usa un fundido de 320 ms, sin giro, escala ni titulares en movimiento. En modo capa el fundido conserva la cobertura para la navegación. El cartel es decorativo: no anuncia el titular en cada bucle. Solo un clic real permite mover el foco al h1 de destino. El contenido oculto queda inerte.

## 8. Rendimiento

Un reloj y un RAF; solo transform y opacity durante el gesto. Dimensiones, ajuste tipográfico y tinta se calculan al cambiar opciones o ventana. Sin imágenes ni dependencias nuevas. Limpia al terminar o abandonar la página; evita will-change permanente en el cartel grande.

## 9. Criterios de validación

Mide cobertura de las cuatro esquinas en la meseta, escala y giro reales, lectura progresiva de las tres líneas, ajuste del texto y contraste. Comprueba extremos de giro, mensajes, reloj único, cierre, parámetros y movimiento reducido. Son medidas pendientes: conserva IMPLEMENTADO.
