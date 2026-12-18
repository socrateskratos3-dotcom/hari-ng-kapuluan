# CLAUDE.md

Game: Hari ng Kapuluan. Design canon is in `docs/` (SYSTEMS_SPECIFICATION.md, UI_UX_BLUEPRINT.md, DECISION_*.md). Approved stack: DECISION_16F (strict TypeScript, Vite, DOM UI, Vitest, offline-first, no backend in MVP).

## Layers (`src/`) and dependency rules (inward only, no cycles)
- `core` — pure game rules. May import only itself (and `content` types). NO DOM, Node, storage, `Date`, `Math.random`, or I/O. Time and seeds are passed in.
- `application` — commands/use cases; imports `core`; depends on ports, not adapters.
- `infrastructure` — technical adapters/protocols (persistence, clock, migrations); imports `core`/`application` ports.
- `platform` — platform-specific integrations (`web`); implements ports.
- `ui` — presentation; talks to `application` only.
- `content` — data-driven definitions; no logic.
- `tests` — unit/integration/fixtures; headless.

## Safe development
- Do not change finalized decisions or specs; implementation requires separate explicit authorization per phase.
- Add no dependency without approval. No backend, PixiJS or Capacitor until authorized.
- Keep core deterministic and testable without the UI; add tests with rule changes.
- Do not commit/push unless asked. Never commit secrets.
- Commands: `npm run typecheck`, `npm test`, `npm run build`.
