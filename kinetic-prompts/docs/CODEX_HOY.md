# Para Codex: cómo trabajar hoy en Kinetic Prompts

Hoy trabajas como **ayudante**. El arquitecto principal del proyecto es Claude: él revisa tu trabajo y lo integra después. Lee primero `docs/CONTEXTO_PROYECTO.md` (qué es la app, cómo es una pieza y las reglas de la biblioteca).

## Qué puedes hacer

- Las tareas concretas que te pida el dueño (por ejemplo, una pieza nueva siguiendo el §6 del contexto).
- Arreglar lo que rompas y lo que te pidan arreglar.

## Qué no debes hacer sin que el dueño te lo pida expresamente

- Reorganizar carpetas, renombrar archivos o cambiar la arquitectura (`lib/`, `components/`, el constructor, la web montada).
- Cambiar el sistema de diseño (`styles/tokens.css`, `app/globals.css`, `components/ui/`).
- Añadir, quitar o actualizar dependencias (`package.json`).
- Cambiar el validador (`scripts/validar-animacion.mjs`) o los tests que ya existen para que pasen.
- Modificar fichas existentes de `knowledge/` o piezas que ya están en VALIDADO.
- Marcar una pieza como VALIDADO a mano.

## Cómo trabajar

- Todo en español, también los mensajes de commit.
- Un commit por cada cosa terminada, pequeño y con un mensaje que diga qué y por qué.
- Antes de dar algo por hecho: `npm run lint`, `npm run typecheck`, `npm run test` y, si tocas piezas, `npm run contenido` y `node scripts/validar-animacion.mjs <slug>`. Si puedes, también `npm run test:e2e` y `npm run build`.
- Si algo no se puede probar (por ejemplo, falta un navegador), dilo; no lo des por bueno.

## Al terminar

1. Escribe `CAMBIOS_CODEX.md` en la raíz del proyecto con:
   - qué has hecho y por qué;
   - los archivos que has tocado;
   - qué has probado (comando y resultado) y qué no;
   - lo que te ha quedado a medias y las dudas para Claude.
2. Haz commit de todo.
3. Crea el paquete para Claude: `git bundle create cambios-codex.bundle --all`. Ese archivo es lo que el dueño le sube a Claude.
