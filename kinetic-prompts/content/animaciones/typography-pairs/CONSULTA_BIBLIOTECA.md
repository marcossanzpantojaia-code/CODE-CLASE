# CONSULTA_BIBLIOTECA — Pareja de tipografías (`typography-pairs`)

## 1. Encargo

- Descripción breve: pieza de nivel básico del apartado Tipografía. Una pareja de fuentes para toda la web (títulos y texto), con cuatro opciones gratuitas y cargadas desde la propia web. La demo es un espécimen editorial que entra con un fundido.
- Perfil (A/B) y motivo: ambos. La tipografía es la base de cualquier web.
- Versión de la biblioteca: 0.32.0 + fichas añadidas desde Kinetic Prompts (FONDO-001–003 y TYPE-003).
- Stack y versiones: CSS y WOFF2 de Fontsource 5.3.0 (subconjunto latino, sin modificar). Comprobado en Chromium (Playwright 1.63.0).

## 2. Necesidades → fichas

| Necesidad | Ficha (ID) | Ruta | Estado de la ficha | Versiones ficha vs proyecto |
|---|---|---|---|---|
| Elegir dos familias que casen | TYPE-003 (nueva) | knowledge/frontend/TYPE-003-parejas-tipograficas.md | IMPLEMENTADO | — |
| Tamaños con zoom, medida de línea, carga de fuentes | TYPE-001 | knowledge/frontend/TYPE-001-tipografia-web.md | INVESTIGADO | — |
| Escala fluida | TYPE-002 | knowledge/frontend/TYPE-002-escala-tipografica-fluida-utopia.md | INVESTIGADO | — |
| Movimiento reducido | A11Y-001 | knowledge/accessibility/A11Y-001-reduced-motion.md | INVESTIGADO | — |

La biblioteca explicaba cómo cargar fuentes (TYPE-001), pero no cómo elegir una pareja. Por eso se añadió TYPE-003, a partir de Butterick, Google Design y la documentación de Next.js y de Astro, leídas el 2026-11-28. La lección «Pairing typefaces» de Google Fonts Knowledge no se pudo leer: su texto se pinta con JavaScript.

## 3. Aplicación

| Ficha | Decisión tomada | Archivo:línea | ¿Copia código de la fuente? (licencia) | Adaptación propia (sí/no) |
|---|---|---|---|---|
| TYPE-003 §5 y §8 | Cuatro parejas, cada una con un criterio distinto: contraste, superfamilia, display + texto, y sistema (sin descargas) | preview/fuentes/fuentes.css | No | Sí |
| TYPE-003 §5 (un papel fijo) | Una fuente para los títulos y la «Aa» de títulos; otra para todo lo demás. Ningún párrafo mezcla dos fuentes | preview/index.html | No | — |
| TYPE-003 §5 (cobertura) | La muestra incluye «Ññ Áé Íó Úü ¿? ¡!», y `validar.mjs` comprueba que las fuentes los cubren | preview/index.html, validar.mjs | No | Sí |
| TYPE-001 (lote 15) | WOFF2 latino, `font-display: swap`, precarga con `crossorigin` solo de la pareja por defecto; la cursiva se descarga solo si se ve (en móvil, no) | preview/index.html, fuentes.css | No | — |
| TYPE-001 §3 | Texto en `rem` dentro de `clamp()`: el validador detectó que los límites en px frenaban el zoom (56,9 → 60,8 px) y se corrigió (→ 84,3 px) | preview/index.html (`--cuerpo`) | No | — |
| A11Y-001 | Con movimiento reducido, el espécimen queda quieto; «Reproducir» lo muestra con un fundido de 200 ms | preview/index.html | No | — |

## 4. Fichas consultadas y descartadas

| Ficha | Motivo |
|---|---|
| TXT-001–003 | Animaciones de titular: siguen en el apartado Letras. La pareja es la base sobre la que se animan |
| LEGAL-001 (citada en TYPE-001, no leída) | Enviar la IP a Google con el CDN de Google Fonts. El prompt pide autoalojar |

## 5. Verificaciones en documentación oficial

| Afirmación | Fuente consultada | Resultado |
|---|---|---|
| `display` vale `'swap'` por defecto en `next/font` | Next.js 16.4.6, font.md («display») | Confirmado |
| `adjustFontFallback` está activado por defecto en `next/font/google` y reduce el CLS | Next.js 16.4.6, font.md | Confirmado |
| `variable: '--mi-fuente'` declara una variable CSS | Next.js 16.4.6, font.md | Confirmado |
| API `fonts` de Astro con `fontProviders.fontsource()`, `<Font cssVariable preload />` y fuentes servidas desde la propia web | Astro, «Using custom fonts» | Confirmado (la página no indica versión) |
| Las seis familias tienen licencia OFL-1.1 | `package.json` y `LICENSE` de Fontsource 5.3.0 | Confirmado; las licencias van en preview/fuentes/ |
| Las fuentes se piden con CORS (en un iframe con `sandbox` necesitan `Access-Control-Allow-Origin`) | Observado en Chromium; resuelto con `headers()` en next.config.ts | Comprobado en la app; especificación no consultada |

## 6. Pruebas

| Prueba | Herramienta | Resultado | Artefacto |
|---|---|---|---|
| Cada pareja carga sus fuentes y cubre la ñ, los acentos y ¿ ¡ | validar.mjs | ✓ (6/6 familias) | VALIDACION.md |
| Solo se descargan los archivos de la pareja (3 a 1280 px, 2 en móvil) | validar.mjs | ✓ | VALIDACION.md |
| «Fuentes del sistema» no descarga nada | validar.mjs | ✓ | VALIDACION.md |
| El titular crece con el zoom del texto al 200 % | validar.mjs | ✓ (56,9 → 84,3 px) | VALIDACION.md |
| Consola, anchos, cinco parámetros, repetición, bucle, movimiento reducido, vídeo y póster | scripts/validar-animacion.mjs | 25/25 | VALIDACION.md |
| Las fuentes cargan dentro del iframe con `sandbox` del panel | tests/e2e/animaciones.spec.ts | Ver el test | — |
| El código de Next.js y Astro del prompt | — | Sin ejecutar: basado en su documentación | Pendiente |
| CLS en una web real, Safari y Firefox | — | No probado | Pendiente |

## 7. Propuestas para la biblioteca

- TYPE-003 creada (IMPLEMENTADO por esta demo).
- TYPE-001 podría avisar de que los límites de `clamp()` también deben ir en `rem`, no solo el término central.
