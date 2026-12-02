# {{title}}

## 1. Objetivo visual

Héroe de viaje: la pared de la cabina de un avión, del color {{base}}, con una ventanilla ovalada de bisel ancho y un borde de luz del color {{color}}, y al otro lado el paisaje ({{photo}}). La cámara amaga hacia atrás y atraviesa la ventanilla hasta que el paisaje llena la pantalla y se asienta con un contrazoom. Después vuelve a la cabina, la persiana baja y sube con un amago, y el ciclo empieza otra vez con la ventanilla abierta. El titular «{{name}}» es HTML real y se lee en todo momento.

## 2. Stack

Revisa y reutiliza el proyecto. La técnica necesita un `<canvas>` 2D y JavaScript propio, sin librerías ni WebGL.
<!-- solo: nextjs -->
En Next.js App Router, pon el lienzo y su motor en un componente cliente (`"use client"`), la foto en `public/` y el titular en HTML. Cancela el bucle al desmontar.
<!-- fin -->
<!-- solo: astro -->
En Astro, deja el titular en HTML y monta el motor en un `<script>` del componente, con limpieza en `astro:before-swap` si hay transiciones de vista.
<!-- fin -->
<!-- solo: html -->
En HTML, carga el motor con un `<script>` local al final del `<body>` y cancela el bucle en `pagehide`.
<!-- fin -->

## 3. Estructura

Mira primero cómo está organizado el proyecto e intégralo en la sección que corresponda, sin romper lo que ya existe.

- **Lienzo decorativo** (`aria-hidden="true"`) a toda la sección.
- **Encima, el texto en HTML:** etiqueta, titular, descripción y botones Reproducir y Pausar.
- **Respaldo:** una `<img>` con la foto.
- **Ventanilla:**
  - **Escritorio:** al 64 % del ancho y centrada en vertical, para dejar la pared libre a la izquierda.
  - **Vertical:** centrada, en la mitad inferior.
- **Foto del exterior:** declara su punto de interés (x e y de 0 a 1). Ese punto se ancla al centro de la ventanilla.

## 4. Comportamiento paso a paso

1. **Reloj:** una sola fase `u` de 0 a 1 en {{duration}} s, en bucle, sin estado acumulado.
2. **Capas por fotograma**, en este orden:
   1. **El exterior:** cubre el lienzo con su punto de interés en el centro de la ventanilla, por la escala del contrazoom.
   2. **Un velo del color de la pared**, a la izquierda: solo cuando la cámara está fuera, para el contraste del texto.
   3. **La pared:** un rectángulo con la ventanilla recortada (`evenodd`), escalada alrededor del centro de la ventanilla.
   4. **El bisel:** un anillo con degradado, más claro arriba.
   5. **La persiana:** recortada a la ventanilla, con un borde inferior del color {{color}}.
   6. **El borde de luz {{color}}:** se intensifica al acercarse.
3. **Escala de la pared, en logaritmo** (así el paso se percibe a velocidad constante, ExpoScale):

   | `u` | Escala |
   |---|---|
   | 0–0,12 | reposo |
   | 0,12–0,17 | amago a 0,97 |
   | 0,17–0,34 | zambullida hasta {{depth}} × con `x³` (velocidad máxima al salir) |
   | 0,34–0,56 | fuera |
   | 0,56–0,74 | vuelta con `(1 − x)³` (arranca rápido, frena largo) |
   | 0,74–1 | reposo |

4. **Exterior, con otra duración (pistas desfasadas):**
   - contrazoom de 1,35 a 1 entre 0,17 y 0,44, más largo que la zambullida;
   - deriva lenta a 1,03 fuera;
   - vuelta a 1,35 en la retirada.
5. **Persiana:**
   - baja entre 0,80 y 0,88 y queda cerrada hasta 0,92;
   - al subir, primero tira un 4 % hacia abajo (el borde de color se esconde) y después sube con velocidad continua.
6. **Cambios en vivo:** acepta los parámetros sin recargar. Al cambiar de paisaje, el anterior sigue hasta que el nuevo ha cargado.

## 5. Parámetros configurables

- Color de la pared: {{base}}.
- Color del marco (borde de luz y persiana): {{color}}.
- Duración del ciclo: {{duration}} s.
- Paisaje de ejemplo: {{photo}} (sustitúyelo por la foto del negocio, con el horizonte bajo).
- Profundidad del paso: {{depth}} ×.
- Titular de ejemplo: {{name}}.

Valida cada valor (colores hexadecimales, números finitos dentro del rango, opciones cerradas, texto con `textContent` y como mucho 64 caracteres).

## 6. Responsive

- **Lienzo:** sigue el tamaño CSS por `devicePixelRatio` (hasta 2), con un tope de 2 500 000 píxeles.
- **A 390 px:** la ventanilla va centrada en la mitad inferior y el titular arriba.
- **Por debajo de 520 px de alto:** el texto se reduce.

## 7. Accesibilidad

- **Movimiento reducido:** con `prefers-reduced-motion: reduce` queda la ventanilla abierta, quieta. Un clic real en Reproducir solo hace un fundido corto.
- **Contraste:** el titular se mide sobre el paisaje con el velo, en su peor momento (TEST-003): 3:1 para el titular y 4,5:1 para la descripción.
- **Controles:** botones de 44 px como mínimo, con foco visible.

## 8. Rendimiento

- **Coste por fotograma:** una foto, dos degradados y unas formas en canvas 2D. Sin filtros ni `mix-blend-mode`.
- **Pausa:** el dibujo se detiene fuera de pantalla y con la pestaña oculta.
- **Al salir** (`pagehide` o desmontaje): desconecta el observador y cancela el `requestAnimationFrame`.
- **Carga:** solo se descarga la foto elegida.

## 9. Criterios de validación

- El ciclo cierra con la ventanilla abierta.
- La persiana pasa de 1,03 (amago) antes de abrirse del todo.
- La escala llega a {{depth}} × al salir, con el exterior aún sin asentar (por encima de 1,005), y el exterior se asienta en u = 0,44.
- A mitad de la zambullida, el logaritmo de la escala va cerca del 12,5 % (curva cúbica).
- Contraste en el percentil 10: ≥ 3:1 en el titular y ≥ 4,5:1 en la descripción, con las dos fotos.
- Al cambiar de paisaje no queda un hueco.
- Al salir se detiene el dibujo.
- Revisa a 390 y 1 440 px y con movimiento reducido.
