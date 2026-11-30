# {{title}}

## 1. Objetivo visual

Cierra dos planos en perspectiva 3D como un díptico. El primero tiene color {{color}} y palabra {{name}}; el segundo, color {{paper}} y texto de ejemplo «IDEA.». En el cierre aparece un sello circular en la unión. Cambia de página con ambos planos cerrados y ábrelos para mostrar el destino. La duración total es {{duration}} s y la profundidad {{depth}}×. Adapta las palabras al negocio; no copies una sección temática de la demo.

## 2. Stack

HTML, CSS 3D, JavaScript y Web Animations nativos, sin dependencias. Anima transform y opacity; la perspectiva es geometría estática. SECT-001 aporta el principio de escala y giro para un cambio de escena, aunque su técnica original es 2D: la bisagra rotateY y la perspectiva de esta variante son una adaptación propia. EDIT-001 fundamenta los tiempos distintos de los secundarios.

## 3. Estructura

Primero inspecciona layout, rutas y navegación del proyecto. Integra una sola cobertura usando su coordinación de contenido listo.

1. Crea una capa fija recortada, decorativa y con pointer-events none. Dentro monta un escenario con perspective y perspective-origin en el centro.
2. Cada hoja mide W / 2 + 3 px por H + 4 px. Coloca sus orígenes de transformación en los bordes exteriores, izquierda y derecha respectivamente. Solapa los bordes centrales; usa backface-visibility hidden.
3. Calcula perspective = max(W, H) × (3 − {{depth}}). Es un tamaño estático que se actualiza al redimensionar o cambiar profundidad.
4. Cada hoja contiene antetítulo, palabra grande y pie. Inserta {{name}} como texto, hasta 16 caracteres, y ajusta ambos titulares con el ancho interior real descontando padding. Calcula tinta blanca o negra para cada uno de los dos colores.
5. Coloca un sello decorativo circular en el centro común. Reserva en cada hoja un margen interior mayor que el radio del sello para no tapar las letras. No recibe foco ni eventos.
<!-- solo: nextjs -->
6. **Next.js App Router:** controlador cliente en el layout y coordinación con navegación y destino listo; limpia al desmontar.
<!-- fin -->
<!-- solo: astro -->
6. **Astro:** cobertura en el layout, con inicialización y limpieza en los eventos del sistema de navegación existente. Conserva enlaces normales.
<!-- fin -->
<!-- solo: html -->
6. **HTML:** mantiene los href funcionales. Si cambia de documento, no descubras el destino hasta que esté preparado.
<!-- fin -->

## 4. Comportamiento paso a paso

1. Un reloj de opacidad de 0 a 1 dura {{duration}} s. Reserva hasta q = 0,42 para cerrar y desde 0,58 para abrir. Entre ambos valores, hojas planas y pantalla cubierta.
2. Define A = 88 × (1 − entrada − salida), con entrada = smoothstep(q / 0,42) y salida = smoothstep((q − 0,58) / 0,42), ambas limitadas. La hoja izquierda usa rotateY(−A) y la derecha rotateY(A). Al llegar al cierre, A es cero; en la salida continúan hasta la inclinación opuesta.
3. Las palabras entran con transform y opacity desde q = 0,16 y 0,205 durante 0,21 del progreso. Sus salidas empiezan en 0,58 y 0,61 y duran 0,20.
4. El sello aparece entre 0,29 y 0,42 con una pequeña escala de 0,8 a 1 y giro de −25 a 0 grados; sale entre 0,58 y 0,70 con otro giro de 25 grados. No arranca a la vez que las hojas.
5. Cambia el contenido bajo cobertura total y espera al destino. Si se salta la meseta por un frame lento, fuerza un fotograma cubierto antes de kp:covered.
6. En la demo, alterna Inicio → Proyectos → Inicio: 0,8 s iniciales, 1 s entre transiciones y 1,8 s finales; incluye pausa. ?loop=0 espera, ?modo=capa muestra solo la cobertura y cada replay emite un aviso kp:covered.
7. Acepta kp:params con comprobación de tipos y rangos y kp:replay sin acumular relojes.

## 5. Parámetros configurables

- Primer plano y marca: {{color}}.
- Segundo plano: {{paper}}.
- Duración completa: {{duration}} s, de 0,6 a 2 s.
- Profundidad: {{depth}}×, de 0,8 a 2,2.
- Palabra del primer plano: {{name}}, hasta 16 caracteres.

## 6. Responsive

Recalcula perspectiva, tamaños y ajuste del texto al cambiar ventana, orientación u opciones. Revisa 390 × 844 y 1440 × 900 px con profundidad mínima y máxima. Mantén los planos dentro del recorte y comprueba la unión central a distintos DPR. En móvil, conserva palabras breves y metadatos legibles.

## 7. Accesibilidad

Con prefers-reduced-motion, no animes perspectiva ni titulares. La demo queda quieta y el botón Reproducir hace un fundido de 320 ms; el modo capa conserva su aviso de cobertura en el fundido. No anuncies decoración. Mueve el foco solo tras clic real al titular de destino; deja el contenido oculto inerte. Reacciona a cambios de preferencia cancelando el reloj previo.

## 8. Rendimiento

Dos hojas, dos titulares y un sello con un reloj común. No crees escenas WebGL, sombras, filtros ni imágenes. Calcula geometría y contraste solo al actualizar; por fotograma modifica transform y opacity. Revisa el coste de las superficies 3D en móvil y limpia RAF, reloj y listeners al terminar.

## 9. Criterios de validación

Mide hojas coplanares, cobertura y solape con el díptico cerrado, rotaciones opuestas en estados intermedios y perspectiva distinta al cambiar profundidad. Revisa contraste en ambos colores, ajuste de texto, reloj y mensaje únicos, cierre del bucle y movimiento reducido. Son criterios pendientes: conserva IMPLEMENTADO.
