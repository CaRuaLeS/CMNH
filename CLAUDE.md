# CMNH / CazaManager

Offline-first PWA (Preact + Vite + Tailwind) that one operator uses on a phone in the field to run a partridge driven-hunt day. `SPEC-cazamanager.md` is the source of truth for business rules; read it before changing any calculation.

## Commands
- Tests: `npm test` (Vitest, Node env, no jsdom)
- One file: `npx vitest run src/tests/calculations.test.ts` (add `-t "<name>"` for one test)
- Typecheck: `npx tsc --noEmit` (strict, with `noUnusedLocals`/`noUnusedParameters`)
- Build: `npm run build` (tsc, then `vite build` to `dist/`)
- Dev server: `npm run dev`, served under `/CMNH/`, not `/`

## Gotchas
- Pushing to `main` deploys to production (GitHub Pages) via `.github/workflows/deploy.yml`. Work on a branch; a failing test or type error blocks the deploy.
- `base: '/CMNH/'` in `vite.config.ts` must match the repo name, or the deployed PWA loads blank.
- Real users have sessions saved in `localStorage` on their phones. Changing `SesionCaza` or the other stored types needs a back-fill in `cargarSesionActiva` or a new key version in `src/services/storage.ts`.
- `README.md` is UTF-16 encoded; rewrite it as UTF-8 if you edit it.
- `tasks/` and `docs/walkthrough.md` record the original build and are not kept up to date.

## Conventions
- Identifiers, UI text, receipts and CSV are Spanish, using driven-hunt terms (Manos, Tapete, Derrama, Secretarios, Bote, Comida, Peladas, Vacío; "Peladas" replaced "Desplumado" and "Derrama" replaced "Excedente" in all user-facing text, while identifiers such as `desplumadas` and `excedente*` keep the old names because they are stored data). Commit messages are English, conventional-commit style.
- Ask before adding an npm dependency or changing the data model. The spec targets a bundle under 60 KB, with 100 KB as the hard ceiling.
- To check UI work, run the dev server and look at it at a phone viewport (the `chrome-devtools` MCP server in `.mcp.json` can do this).

Area-specific rules live in `.claude/rules/` and load only when you touch those files.
