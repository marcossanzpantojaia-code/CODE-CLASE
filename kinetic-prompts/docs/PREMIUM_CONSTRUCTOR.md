# Constructor premium: crear una web eligiendo, sin prompts

Pedido del dueño (2026-12-02): las webs premium van en un apartado de pago de la app. Cualquier persona, sin saber de código ni de prompts, crea una web como Corvo o Basalto **solo eligiendo**: letra, colores, fondos, transiciones, textos, secciones e imágenes. Cada opción que se ofrece tiene que estar **verificada**: si se puede elegir, funciona.

## 1. Recorrido de quien compra

1. **Elige una plantilla** en `/premium` (Corvo, Basalto, Altura…). Ve la web funcionando y puede recorrerla.
2. **La personaliza** en `/premium/<plantilla>/crear`, por pasos, con la vista previa en vivo y los botones Escritorio, Tablet y Móvil:
   1. **Marca y textos:** nombre, ciudad, titulares y párrafos. Cada campo tiene un máximo de caracteres medido para que nunca rompa el diseño.
   2. **Letra:** parejas de tipografías en tarjetas que se ven con su propio texto.
   3. **Color:** paletas pensadas para la plantilla y un «color propio». El color propio se comprueba al momento y no se acepta si el texto no se lee (contraste AA).
   4. **Fondo:** papel con grano, retícula de plano, liso…
   5. **Transiciones:** para cada acto, las variantes que esa plantilla admite, con un vídeo corto de cada una. Lo mismo para el paso entre páginas.
   6. **Secciones:** activar, desactivar y ordenar las que no sostienen la historia.
   7. **Imágenes:** las suyas, en huecos con su proporción. Si una transición necesita dos imágenes alineadas (maqueta y obra) y no las tiene, el constructor ofrece solo variantes de una imagen.
3. **Revisa** un resumen y la web completa.
4. **Paga** (ver punto 5).
5. **Descarga** la web lista para subir a cualquier alojamiento: HTML, CSS, JS, fuentes e imágenes. Incluye una guía de un minuto para publicarla.

En ningún paso aparece un prompt. Los prompts siguen existiendo para quien programa con IA, pero no forman parte de este recorrido.

## 2. Cómo funciona por dentro

| Pieza | Qué es |
| --- | --- |
| `content/webs/<slug>/plantilla.json` | Las opciones de la plantilla: textos (con su máximo), tipografías, paletas con sus papeles (fondo, texto, acento, tenue), fondos, variantes de transición por acto, secciones opcionales y huecos de imagen |
| Motor de configuración en cada web | Lee un objeto de configuración y lo aplica: variables CSS, fuentes, textos (`data-kp-texto`), secciones, variantes de transición e imágenes. **Es el mismo código en la vista previa (`kp:config` por `postMessage`) y en la web descargada** (configuración incrustada), así que lo que se ve es lo que se descarga |
| Constructor en la app | Pasos con tarjetas visuales, vista previa en un iframe aislado (`sandbox`) y estado guardado en la URL y en el navegador |
| Verificador de plantillas | `scripts/verificar-plantilla.mjs <slug>`: recorre las opciones (punto 3) y escribe `verificacion.json`. El constructor solo muestra lo que está en verde |
| Exportación | Ruta del servidor que monta el ZIP con la configuración incrustada. Sin dependencias nuevas: ZIP sin compresión con CRC32 propio |

## 3. Qué se verifica antes de ofrecer una opción

Para cada plantilla, con Playwright, a 375, 768, 1280 y 1440 px:

- **Cada tipografía con cada paleta;** cada variante de transición; cada sección activada y desactivada; los textos con su longitud máxima.
- **Sin errores de consola, sin desborde horizontal y sin texto cortado:** el contenido de cada titular cabe en su caja.
- **Contraste AA** de cada papel de texto sobre su fondo real, también sobre fotos (TEST-003).
- **Movimiento reducido:** composición final estática y legible.
- **Sin WebGL:** se ve la imagen de respaldo.
- **Recursos y navegación:** todas las imágenes y fuentes cargan, y los enlaces entre páginas funcionan.
- **Rendimiento medido:** peso total, tiempo hasta el primer dibujo y fotogramas por segundo al recorrer cada acto.

Una opción que falla no se publica. La plantilla pasa a VALIDADO solo si pasan todas sus opciones.

## 4. Orden de trabajo

1. **Motor de configuración y `plantilla.json` en Basalto,** con dos o tres opciones reales por paso.
2. **Apartado Premium en la app:** galería, ficha y constructor con vista previa en vivo; descarga del ZIP todavía sin cobro.
3. **Verificador de plantillas** y estados en verde y en rojo en el constructor.
4. **Corvo al mismo contrato;** Altura cuando lleguen sus imágenes.
5. **Cuentas y pagos** (Fases 6 y 7 de `docs/PLAN.md`): Supabase para las cuentas y las compras; el proveedor de pago que elija el dueño; webhook firmado; la descarga se autoriza en el servidor.

## 5. Pagos

**Decisión del dueño (2026-12-02):** una **suscripción** da acceso a todas las webs premium. Mientras está activa, se pueden configurar y descargar todas las que se quiera. Las webs ya descargadas siguen siendo de quien las descargó aunque cancele: un ZIP no se puede retirar. Así funcionan las licencias de este tipo de planes.

Lo que no se ha contestado queda con la opción prevista, y se puede cambiar:
- **Entrega:** descarga en ZIP.
- **Proveedor:** Stripe, como prevé `docs/PLAN.md`. Queda detrás de una interfaz propia, por si se cambia a un proveedor que actúe como vendedor registrado.

### Decisiones abiertas

- **Qué recibe quien compra:** el ZIP para alojarla donde quiera (sin coste de alojamiento para nosotros), una web publicada por nosotros, o las dos.
- **Proveedor:**
  - **Stripe,** ya previsto en el plan. El IVA de las ventas digitales en la UE corre por nuestra cuenta.
  - **Un proveedor que actúa como vendedor registrado.** Gestiona ese IVA, a cambio de más comisión.
- **Lo que hará falta del dueño:**
  - una cuenta del proveedor y una de Supabase (planes gratuitos, sin cuota fija);
  - las claves, que se guardan como secretos del entorno y nunca en el repositorio;
  - los precios;
  - los textos legales revisados.

**Límite honesto:** la vista previa se ejecuta en el navegador, así que alguien con conocimientos podría copiar su código. Lo que se vende es:
- la web configurada y verificada, lista para publicar;
- las imágenes y las variantes;
- las actualizaciones.

La descarga completa solo se entrega tras el pago, comprobado en el servidor.
