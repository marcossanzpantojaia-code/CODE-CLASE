<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Kinetic Prompts

Si eres Codex trabajando hoy en local, lee también `docs/CODEX_HOY.md` (tu papel y qué dejar al terminar).

Antes de tocar nada, lee `docs/CONTEXTO_PROYECTO.md`: qué es la app, qué hay hecho, cómo es una pieza, el sistema de diseño y las reglas de la biblioteca de conocimientos (`knowledge/`). El plan completo está en `docs/PLAN.md` y las reglas de cada tarea en `.claude/skills/*/SKILL.md` (sirven a cualquier IA).

Lo esencial:

- **Primordial: todo lo que se añada tiene que funcionar.** Nada se sube ni se da por hecho sin haberlo visto funcionar en la app (con Playwright) y sin la batería del final en verde. Un test nuevo tiene que fallar sin el cambio y pasar con él. Lo que no se haya podido probar queda como propuesta, y se dice.
- Todo en español. El botón de copiar (`CopyButton`) es el cimiento de la app.
- Solo tokens de `styles/tokens.css`; nada de colores ni tamaños sueltos en la interfaz.
- Cada pieza nace de fichas de `knowledge/`: empieza por `knowledge/KNOWLEDGE_INDEX.md`, no modifiques las fichas existentes y no copies código de las fuentes.
- Nunca marques una pieza como VALIDADO a mano: lo hace `node scripts/validar-animacion.mjs <slug>`.
- Antes de terminar: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:e2e` y `npm run build` en verde.
