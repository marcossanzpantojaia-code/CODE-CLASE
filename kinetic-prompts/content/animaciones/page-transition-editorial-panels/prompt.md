# {{title}}

## 1. Objetivo visual

Haz subir tres paneles verticales de borde inclinado {{tilt}} grados, con orden {{order}}. Forma una cobertura editorial con color base {{color}}, un tono un 16 % más oscuro a la izquierda y otro un 20 % más claro a la derecha. En el panel central aparece el rótulo {{name}}. Después del cambio de página, los paneles continúan hacia arriba. La duración completa es {{duration}} s. Usa contenido de la marca receptora; no añadas secciones de una maqueta ni recursos de otro negocio.

## 2. Stack

HTML, CSS y JavaScript nativo con Web Animations, sin librerías adicionales. Anima solo transform y opacity. La paleta es estática durante el gesto; no animes colores ni filtros. Usa un único reloj Web Animations de opacidad para derivar el progreso.

## 3. Estructura

Antes de escribir código, revisa el layout, el contenido y el sistema de navegación del proyecto. Integra una única capa de cobertura con sus mecanismos existentes.

1. Crea una cobertura fija a pantalla completa, decorativa, con pointer-events none y recorte interior. Divide su ancho W en tres ventanas de W / 3 + 1 px, solapadas 1 px y con recorte propio.
2. Cada ventana contiene un panel que mide su ancho más 4 px. Para un ancho de panel B, calcula P = abs(tan({{tilt}} grados)) × B / 2 + 4 px y dale altura H + 2P + 2 px; sitúalo en y = −P. Así el sesgo no descubre esquinas durante la cobertura.
3. En el panel central, escribe {{name}} como texto, máximo 32 caracteres. Contrarresta su inclinación para que las letras queden rectas. Calcula blanco o negro según la luminancia del color base para mantener el contraste.
<!-- solo: nextjs -->
4. **Next.js App Router:** controlador cliente en el layout, coordinado con navegación y destino listo. Limpia listeners, RAF y reloj al desmontar.
<!-- fin -->
<!-- solo: astro -->
4. **Astro:** cobertura del layout y enlaces normales, con inicialización y limpieza en los eventos del sistema de navegación que ya use el proyecto.
<!-- fin -->
<!-- solo: html -->
4. **HTML:** conserva href funcionales. Si cambia el documento, el destino debe conservar cobertura hasta estar preparado; no descubras una página vacía.
<!-- fin -->

## 4. Comportamiento paso a paso

1. Reparte {{duration}} s en progreso q de 0 a 1. El primer 42 % es entrada; el intervalo 42–58 % es cobertura; el último 42 % es salida.
2. Desfasa las columnas por 0, 0,12 y 0,24 del tramo, según {{order}}. El recorrido local ocupa el 76 % restante, para que todas hayan llegado al empezar la meseta.
3. Usa una curva quintica de entrada y salida suave compartida. Cada panel parte por debajo y continúa hacia arriba, sin invertir dirección ni reducir tamaño. Su recorrido debe superar H + 2P más la proyección vertical del sesgo y un margen de 8 px.
4. El rótulo aparece por opacity entre q = 0,28 y 0,42 y desaparece entre q = 0,58 y 0,72: acompaña a los paneles con un tiempo propio.
5. Cambia la página en la meseta completamente cubierta y espera al contenido de destino. Si un fotograma lento salta ese intervalo, pinta un fotograma cubierto antes de emitir kp:covered.
6. La demo alterna Inicio → Proyectos → Inicio con 0,8 s iniciales, dos transiciones separadas por 1 s y 1,8 s finales. Ofrece pausa y continuación. Cierra el bucle en el mismo estado.
7. Acepta kp:params con tipos y rangos comprobados y kp:replay, cancelando el reloj anterior. ?loop=0 espera a replay. ?modo=capa deja el fondo transparente, oculta la maqueta y reproduce un único relevo con un aviso kp:covered por replay.

## 5. Parámetros configurables

- Color principal: {{color}}, hexadecimal de seis dígitos; los tonos laterales se derivan de él.
- Duración total: {{duration}} s, de 0,6 a 2 s.
- Inclinación: {{tilt}} grados, de −12 a 12 grados.
- Orden: {{order}}.
- Rótulo: {{name}}, texto breve de hasta 32 caracteres.

## 6. Responsive

Recalcula la geometría al cambiar el ancho, alto o inclinación; no animes sus dimensiones. Comprueba 390 × 844 y 1440 × 900 px y ambos extremos del sesgo. Mantén tres ventanas proporcionadas y un rótulo fluido con límites en rem, sin recortarlo ni forzar un ancho mayor que su columna.

## 7. Accesibilidad

La cobertura es decorativa y el rótulo no se anuncia en cada bucle. Con prefers-reduced-motion, la demo queda quieta y Reproducir usa un fundido de 320 ms, sin paneles en movimiento. En modo capa el fundido conserva un estado opaco para el cambio. Gestiona foco e inert del destino solo tras acciones reales; un replay o bucle no roba el foco. Reacciona al cambio de preferencia cancelando lo anterior.

## 8. Rendimiento

Tres ventanas, tres paneles y un rótulo, un reloj y un RAF. Dimensiones y paleta fuera del trabajo por fotograma. Escribe únicamente transform y opacity durante la animación. No añadas filtros, sombras, imágenes de terceros ni will-change permanente en superficies grandes. Limpia al terminar o salir de la página.

## 9. Criterios de validación

Mide la cobertura de las cuatro esquinas de cada ventana respecto al panel sesgado, la ausencia de huecos entre ventanas y la salida completa en los extremos. Comprueba desfase y orden, contraste del rótulo al cambiar color, un solo reloj y aviso por replay, cierre del bucle y movimiento reducido. Son criterios pendientes de ejecución; conserva IMPLEMENTADO hasta revisión.
