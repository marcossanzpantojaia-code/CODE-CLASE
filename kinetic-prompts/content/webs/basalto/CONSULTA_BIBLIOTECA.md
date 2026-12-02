# Consulta de biblioteca · Basalto

## 1. Encargo

Pedido del dueño (2026-12-02): webs premium acabadas de nivel «ultraprofesional»; la tercera, de edificios. Propuesta en `docs/PREMIUM_PROPUESTA.md` (2.3); imágenes generadas por el dueño con el encargo `docs/ENCARGO_IMAGENES_PREMIUM.md` (E1–E6).

## 2. Fichas y decisión creativa

| Ficha | Decisión |
|---|---|
| `ux/ART-001` | Historia en tres actos con verbo (Trazar, Dibujar y Levantar, Habitar) y la parte de estudio después; titulares serif con cursiva de acento; interfaz mínima |
| `architecture/ARCH-001` | Guion → recursos → capas → movimiento → secciones → SEO y accesibilidad |
| `frontend/AIIMG-001` | E2 pedida como edición de E1 para conservar el encuadre (medido: 2 px); el plano sale de la propia maqueta, así los tres estados coinciden. No se inventan vistas que las imágenes no tienen |
| `animations/EDIT-001` y `MOT-002` | Mesetas al principio y al final de cada acto; la línea de obra se detiene un instante en cada forjado (ritmo de obra) sin llegar a parar; el halo crece con la velocidad real del scroll |
| `testing/TEST-003` | Texto grafito sobre cielo y papel claros; la galería de noche lleva viñeta para el texto blanco |

## 3. Opciones descartadas

- **Barrido horizontal del plano a la maqueta:** la mitad del recorrido cruzaría cielo vacío. Se eligió una regla que baja («se dibuja de arriba abajo») frente a la obra que sube («se construye de abajo arriba»): dos verbos, dos ejes.
- **Galería que se vacía al final:** la cámara se detiene ante la última obra (meseta) en lugar de atravesarla.
- **three.js:** sin autorizar; la ciudad es el motor WebGL 1 propio de `scene-city-rise`.

## 4. Pendiente

- Prompts por sección (el camino principal de las webs premium pasa a ser el constructor por selección; ver `docs/PREMIUM_CONSTRUCTOR.md`).
- Validación con un validador de webs completas.
