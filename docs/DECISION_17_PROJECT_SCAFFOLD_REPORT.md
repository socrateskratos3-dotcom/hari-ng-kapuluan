# Decision 17 — Project Scaffold Report

Authority: Decision 16F (approved); Authorization B only. Infrastructure only — **no gameplay systems implemented**.

## Environment detected
Linux container; Node.js v22.23.5, npm 10.9.9, Git 2.43.0. No Git repository existed (none created; nothing committed). Vite 8 requires Node `^20.19 || >=22.12` and Vitest 5 requires `^22.12 || ^24 || >=26` — satisfied. No environment limitation found. (Note: Decision 16 mentioned Windows for the user's workflow; this scaffold was built and verified on Linux only; Windows not tested.)

## Project location
Project root: `/home/user` (parent of the existing `docs/`). Documentation in `/home/user/docs` untouched except this new report.

## Files created
`package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `.gitignore`, `index.html`, `README.md`, `CLAUDE.md`, `src/main.ts`, `src/ui/styles/main.css`, `src/core/index.ts` (empty export + boundary comment), `src/tests/unit/smoke.test.ts`, `.gitkeep` placeholders in otherwise-empty folders, and this report. `node_modules/` created by install. **Modified:** none (no existing file edited).

## Dependencies (dev only, exact versions)
typescript 7.1.2 (npm `latest`), vite 8.4.4, vitest 5.1.2, @types/node 22.20.8 (Vitest peer requirement). No runtime dependencies. 0 vulnerabilities reported.

## Architecture established
Folders exactly as specified under `src/`: `core/{economy,settlement,battle,heroes,buildings,missions,rewards,progression,time}`, `application/{commands,events,services}`, `infrastructure/{persistence,clock,migrations}`, `platform/web`, `ui/{screens,components,styles}`, `content/{buildings,heroes,troops,campaign,missions}`, `tests/{unit,integration,fixtures}`. Dependency rules documented in `CLAUDE.md`; **not yet enforced by tooling** (flexible detail per Decision 16F). Strict TS (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, etc.).

## Verification results
| Check | Result |
|---|---|
| `npm run typecheck` (strict `tsc --noEmit`) | Pass |
| `npm test` (Vitest, node environment) | Pass — 1 file, 1 test; core imported with no DOM present |
| `npm run build` (typecheck + production build) | Pass — dist built (output removed afterward) |
| Vite dev server | Started; `/` and `/src/main.ts` served HTTP 200; no errors in log; server stopped |
Browser runtime rendering was not tested in a real browser (only HTTP checks).

## Known limitations
Boundary rules unenforced by tooling; no lint/format tools; Windows and Android untested; TypeScript 7.x is a very recent major — if tooling issues appear, 6.0.x is available; Vitest version verified only by peer ranges and a passing smoke test.

## Confirmation
No economy, settlement, save/load, clock, daily-index, battle, hero/troop/building, mission/reward logic, gameplay UI, assets, PixiJS, Capacitor/Android, or backend was implemented. No commit/push. Decisions and approval records unmodified. Awaiting separate Authorization C.
