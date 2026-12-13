# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## CMNH / CazaManager

Offline-first PWA (Preact + Vite + Tailwind) that one operator uses on a phone in the field to run a partridge driven-hunt day. `SPEC-cazamanager.md` is the source of truth for business rules; read it before changing any calculation.

## Commands
- Tests: `npm test` (Vitest, Node env, no jsdom)
- One file: `npx vitest run src/tests/calculations.test.ts` (add `-t "<name>"` for one test)
- Typecheck: `npx tsc --noEmit` (strict, with `noUnusedLocals`/`noUnusedParameters`)
- Build: `npm run build` (tsc, then `vite build` to `dist/`)
- Dev server: `npm run dev`, served under `/CMNH/`, not `/`

## Architecture
- `src/app.tsx` holds the only state: one `SesionCaza`, saved to localStorage on every change, plus the tapete `conciliacion` derived with `useMemo`. The three tabs (Manos, Despiece, Cuentas) and the Ajustes modal receive data and `onActualizar*` callbacks; components never touch storage.
- Money flows one way through pure functions in `src/services/calculations.ts`: `calcularConciliacionTapete` → `calcularLiquidacionCazador` (per hunter) → `calcularCierreEmpresa` (from those liquidaciones). `ticket.ts` (hunter ticket, `formatearEuros` / `formatearPiezas`) and `export.ts` (CSV) only format those results and never recompute.
- Bote is collected and passed on to staff, so it is outside the margen. Comida is company income, so it is inside the margen.
- Season prices have their own storage key and are copied into each new session (`sesion.ajustes`), which is what the calculations read. localStorage keys (`cazamanager_*_v1`): session, hunter catalogue, season prices, and `preferencias` (table size: an operator preference kept outside the session).

## Gotchas
- Pushing to `main` deploys to production (GitHub Pages) via `.github/workflows/deploy.yml`. Work on a branch; a failing test or type error blocks the deploy.
- `base: '/CMNH/'` in `vite.config.ts` must match the repo name, or the deployed PWA loads blank.
- Real users have sessions saved in `localStorage` on their phones. Changing `SesionCaza` or the other stored types needs a back-fill in `cargarSesionActiva` or a new key version in `src/services/storage.ts`.
- `README.md` is UTF-16 encoded; rewrite it as UTF-8 if you edit it.
- `tasks/`, `docs/walkthrough.md` and `CAPABILITY-MAP.md` record the original build and are not kept up to date (they still use old terms such as desplumado and excedente).
- The 60 KB bundle target is measured as gzipped JS + CSS (as the `/deploy` skill reports it), not Vite's raw size.
- A Stop hook (`.claude/hooks/verify-on-stop.mjs`) runs `tsc` and the tests whenever `src/` has uncommitted changes; the turn can't end while they fail.
- `/deploy` (user-run only) merges the branch into `main`, which publishes to production.
- On Windows, stopping a background `npm run dev` can leave Vite's `node` process holding the port; find it by port (`Get-NetTCPConnection -LocalPort <port>`) and stop that PID.

## Conventions
- Identifiers, UI text, receipts and CSV are Spanish, using driven-hunt terms (Manos, Tapete, Derrama, Secretarios, Bote, Comida, Peladas, Vacío; "Peladas" replaced "Desplumado" and "Derrama" replaced "Excedente" in all user-facing text, while identifiers such as `desplumadas` and `excedente*` keep the old names because they are stored data). Commit messages are English, conventional-commit style.
- Ask before adding an npm dependency or changing the data model. The spec targets a bundle under 60 KB, with 100 KB as the hard ceiling.
- To check UI work, run the dev server and look at it at a phone viewport (the `chrome-devtools` MCP server in `.mcp.json` can do this). There are no routes: tabs are buttons in the bottom `nav`. To seed test data, write a `SesionCaza` JSON to `localStorage['cazamanager_sesion_activa_v1']` and reload.

Area-specific rules live in `.claude/rules/` and load only when you touch those files.
