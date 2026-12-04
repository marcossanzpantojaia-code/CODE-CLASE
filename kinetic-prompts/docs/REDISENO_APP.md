# Rediseño de la app: que esté a la altura de lo que crea

Pedido del dueño (2026-12-02): el menú y las pantallas de la app se ven pobres al lado de webs como Corvo y Basalto. Hay que hacerlos más atractivos, con transiciones, animaciones e imágenes con IA.

**Principio:** la app es nuestro mejor escaparate. Usa nuestras propias piezas (verificadas) y el mismo oficio que las webs premium:

- mesetas;
- un protagonista por pantalla;
- movimiento con intención;
- contraste AA;
- respeto al movimiento reducido.

Se mantienen los tokens de `styles/tokens.css`, ampliados donde haga falta y justificados.

## 1. Portada: una bobina de lo que sabemos hacer

- **Escena principal a sangre:** los vídeos de nuestras piezas validadas (hay 50 en bucle, de 4–8 s y menos de 600 KB) pasan uno tras otro. Cada cambio usa una transición nuestra: costura de luz, persianas, salto entre fotos, cortina curva. Así la portada enseña el catálogo en movimiento.
- **Encima, el titular:**
  - revelado por líneas;
  - un contador «57 piezas verificadas»;
  - dos botones: Crear mi web y Ver Premium.
- **Al bajar, tres caminos grandes,** cada uno con su imagen de IA y su vídeo al pasar el ratón: **Biblioteca**, **Crear web** y **Premium**.
- **Una franja de webs premium:** Corvo, Basalto y Altura, con su vídeo y la etiqueta «Incluida en Premium».

## 2. Menú

- **Barra superior mínima:**
  - marca;
  - tres enlaces: Biblioteca, Crear web y Premium;
  - el botón **Menú**.
  - Al bajar, se encoge y gana el desenfoque permitido de 12 px.
- **El botón abre un menú a pantalla completa con la cortina de borde curvo** (`MENU-001`, pieza propia del catálogo):
  - **Columna principal:** los destinos en tipografía grande, numerados.
  - **Segunda columna:** los apartados de la biblioteca, con su icono y su recuento.
  - **Al pasar por cada destino,** su imagen de IA aparece en un marco que sigue al puntero con inercia.
- **Accesibilidad:**
  - foco atrapado dentro del menú;
  - Esc cierra;
  - el foco vuelve al botón;
  - con movimiento reducido, fundido de 100 ms.
- **La barra lateral actual** pasa a ser este menú. En la biblioteca queda como filtro.

## 3. Transiciones entre pantallas

- **View Transitions entre rutas:** una línea del color de acento barre la pantalla y la página nueva entra con un leve ascenso.
  Hecho el 2026-12-04, junto con la entrada de cada apartado: `docs/MOVIMIENTO_APARTADOS.md`.
- **La tarjeta que se convierte en ficha** (ya existe) se mantiene.
- **De una web premium a su constructor,** la portada de la web crece hasta la vista previa con un elemento compartido.

## 4. Biblioteca y Premium

- **Biblioteca:** cada apartado empieza con su imagen de IA en una banda estrecha y su recuento. Las tarjetas reproducen su vídeo al pasar el ratón o al quedar centradas en el móvil.
- **Premium:**
  - una vitrina oscura, el único tramo oscuro de la app, como el acto de noche de Basalto;
  - tarjetas grandes con la bobina de cada web;
  - el botón «Personalizar» lleva al constructor sin prompts;
  - la suscripción se explica en una banda clara.

## 5. Detalles de oficio

- **Botones:** el principal es magnético (`HOV-001`).
- **Lo que no se repite:**
  - números de sección grandes;
  - grano de papel muy suave en las bandas de color;
  - contadores que suben una sola vez.
- **Rendimiento:**
  - solo se reproduce el vídeo visible;
  - pósteres en WebP;
  - nada se anima fuera de pantalla.
- **Comprobación:** capturas a 375, 768, 1280 y 1440 px con la skill `kp-revision-visual`, y los e2e actuales en verde.

## 6. Imágenes de IA

El encargo está en `docs/ENCARGO_IMAGENES_APP.md`:

- **3 imprescindibles:** los tres caminos;
- **12 deseables:** los apartados de la biblioteca.

Mientras no lleguen, se usan los pósteres de nuestras piezas.

## 7. Orden

1. Menú a pantalla completa y barra superior.
2. Portada con la bobina y los tres caminos.
3. Transiciones entre rutas.
4. Vitrina Premium y constructor (`docs/PREMIUM_CONSTRUCTOR.md`).
5. Bandas de la biblioteca con sus imágenes.
