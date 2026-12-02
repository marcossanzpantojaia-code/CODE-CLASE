# Consulta de biblioteca · Corvo

## 1. Encargo

Pedido del dueño (2026-12-02): apartado premium con webs acabadas de nivel «ultraprofesional»; la primera, de un coche. Propuesta en `docs/PREMIUM_PROPUESTA.md`; imágenes generadas por el dueño con el encargo `docs/ENCARGO_IMAGENES_PREMIUM.md` (C1, C2, C5, C6, C7); referencias reales inspeccionadas en `docs/ANALISIS_WEBS_PREMIUM.md`.

## 2. Fichas y decisión creativa

| Ficha | Decisión |
|---|---|
| `ux/ART-001` | Un protagonista por pantalla, historia en 3 actos con verbo (Revelar, Dibujar, Cortar el aire) y el catálogo después; tipografía de titular de cine; interfaz mínima (4 enlaces + 1 botón) |
| `architecture/ARCH-001` | Orden: guion → recursos → capas → movimiento → comercial → SEO y accesibilidad |
| `architecture/CASE-004` + análisis propio | Referencias R1 medidas (Polestar, Lucid, Rimac…): estudio negro, mesetas largas, configurador con muestras; Lucid demuestra el nivel sin librerías (base técnica de esta web) |
| `animations/DEPTH-001` | Nombre del modelo gigante **detrás** del coche (capas) |
| `frontend/AIIMG-001` | Inspección (fondo con desviación < 1,5), recorte por croma sin halo, luz común; movimientos que solo usan lo que las imágenes permiten (luz, costura, flujo, pintura: nada de giros inventados) |
| `animations/EDIT-001` y `MOT-002` | Mesetas, curvas `smoothstep` sin tirones, brillo y estela que dependen de la velocidad real del scroll |
| `testing/TEST-003` | Texto sobre fotos con velo lateral; contraste por medir en la validación |

## 3. Opciones descartadas

- **Secuencia de fotogramas para el giro del coche (Polestar):** necesita el vídeo opcional V1. Sin él no se inventa un giro; en su lugar va el barrido de luz.
- **three.js o un modelo 3D:** sin autorizar y sin modelo.
- **GSAP y Lenis:** el scroll nativo con escenarios `sticky` da el mismo resultado con menos peso (Lucid).

## 4. Pendiente

- C3 (granate) y C4 (perla) para completar el configurador.
- Validación de la web con un validador propio de webs: Lighthouse no está instalado.
