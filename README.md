# Hari ng Kapuluan

Filipino precolonial-inspired kingdom-management / hero-collection game. Design docs live in `docs/`.
Architecture: Decision 16F (`docs/DECISION_16F_TECH_STACK_APPROVAL_RECORD.md`). Playable so far: building, training, a four-stage campaign, royal judging, court posts, courtship, heirs and a choice of army leader (redesign: `docs/DECISION_24_COURT_REDESIGN.md`).

## Scripts
- `npm run dev` — Vite dev server
- `npm run build` — type check + production build
- `npm run typecheck` — strict TypeScript check
- `npm test` — Vitest (headless)

Every push to `main` runs the tests and publishes a test version with GitHub Pages (`.github/workflows/pages.yml`).

Requires Node.js >= 22.12.
