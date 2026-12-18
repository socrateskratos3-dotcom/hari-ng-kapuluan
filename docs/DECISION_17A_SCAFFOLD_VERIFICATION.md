# Decision 17A — Scaffold Verification and Development Baseline

Labels: **Verified** (executed here) · **Documented** (from package metadata/lockfile, not executed) · **Unverified**.

## 1. Environment verification
Linux container; Node 22.23.5, npm 10.9.9, Git 2.43.0. Installed: typescript 7.1.2, vite 8.4.4, vitest 5.1.2, @types/node 22.20.8 (exact-pinned). `npm ls` shows a consistent tree (single deduped vite; no invalid/missing packages).

## 2. Windows compatibility — **UNVERIFIED (no Windows access)**
No computer was available to the session (`list_computer_folders` returned no folders).
- **Documented:** Vite 8 needs Node `^20.19 || >=22.12`; Vitest 5 needs `^22.12 || ^24 || >=26`; project `engines` is `>=22.12.0`. TypeScript 7.1.2 ships native per-platform packages as optional dependencies including `win32-x64`/`win32-arm64`; the lockfile (generated on Linux) contains `win32` entries for `@typescript/typescript-*`, `@rolldown/binding-*` and `lightningcss-*`, so a Windows `npm ci` should find its binaries.
- **Verified (static):** no absolute paths, backslashes or shell-specific syntax in `package.json` scripts or configs; scripts are plain `vite`, `tsc`, `vitest run`. CRLF handling is a Git setting, not a project assumption.
- **Remaining Linux-only evidence:** all execution results above are Linux.
**Reproducible Windows procedure** (PowerShell, Node ≥ 22.12 installed): `git clone`/copy repo → `npm ci` → `npm run typecheck` → `npm test` → `npm run build` → `npm run dev` and open the printed URL. Report any failure with the full output. Do not claim Windows support until this passes.

## 3. Browser verification — **VERIFIED in real Chromium (Playwright, headless)**
Vite dev server; viewports 1280×800 and 390×844: page loads, title "Hari ng Kapuluan", `#app` text "Hari ng Kapuluan — project scaffold", **0** console errors/warnings, **0** page errors, **0** failed or ≥400 requests, no horizontal overflow (scrollWidth = viewport width). No gameplay UI created. Test scripts were temporary (scratchpad), not added to the project.

## 4. Architecture boundary findings
- `core` contains only `index.ts` (`export {}`); the smoke test imports it in the Node environment with `document` undefined — **Verified**.
- No imports exist between layers yet (only `main.ts` → UI stylesheet), so leakage is currently impossible; no violations.
- Folders match the approved structure; `src/content` is the content layer; `infrastructure/clock` and `platform/web` are separated by folder; roles documented in `CLAUDE.md`.
- Documentation gaps: rules are prose only and unenforced. TypeScript `lib` includes `DOM` project-wide, so `core` could compile code using `document`/`Date`; nothing prevents it.
- **Enforcement recommendation (not installed):** *Cheapest, no dependency:* a Vitest test that reads `src/core/**` and fails on imports of other layers or on `document|window|localStorage|indexedDB|Date.now|Math.random` — add when the first core file lands. *If stricter needed later:* ESLint `no-restricted-imports`/`import/no-restricted-paths`, or dependency-cruiser (adds a dependency; justify then). A separate `tsconfig` for `core` without the `DOM` lib is another zero-dependency option. Needs separate approval to implement.

## 5. Dependency compatibility
Peer/engine ranges satisfied (Vitest 5.1.2 → vite ^8 ok; @types/node 22.x ok). Smoke test, strict type check and build pass with TS 7.1.2 — **no compatibility problem demonstrated, so TypeScript 7 stays; no fallback needed.** Concerns: TS 7 is a new native-compiler major (ecosystem tools that use the old TS API, e.g. some ESLint plugins, may lag — relevant if linting is added later); npm 12 is available but not needed; nothing upgraded.

## 6. Git baseline
No repository existed; `git init -b main` at `/home/user`. `.gitignore` excludes `node_modules/`, `dist/`, `coverage/`, `*.log`, `.env`, `.env.*`, `.DS_Store`; dry run showed 0 `node_modules` files and no secrets/env files. Identity was already configured globally (`Claude <noreply@anthropic.com>`; not set by me) and was used as-is — change it before pushing under your own name if desired. Baseline commit made with all docs and scaffold; no remote, no push. (The commit hash is in the final chat report; a file cannot contain its own commit hash.)

## 7. Final verification (compare with Decision 17 report)
| Check | Result | vs 17 |
|---|---|---|
| Strict type check | Pass | same |
| Vitest | 1 file / 1 test pass | same |
| Production build | Pass (dist removed) | same |
| Core import without DOM | Pass | same |
| Dev server | Pass | same |
| Real browser | **Pass (new)** | was unverified |
| Windows | Unverified | unchanged |

## 8. Files changed
Created: `docs/DECISION_17A_SCAFFOLD_VERIFICATION.md`; `.git/` (repository). No existing file modified; no source or config changes needed.

## 9. Remaining blockers before Authorization C
None technical for starting implementation on Linux. Open, non-blocking-but-recommended: (1) run the Windows procedure on the user's machine; (2) decide on boundary enforcement (§4) before the first `core` code; (3) Git identity confirmation. Gameplay implementation not begun; awaiting separate explicit Authorization C.
