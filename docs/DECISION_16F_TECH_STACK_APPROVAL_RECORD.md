# Decision 16F — Technology Architecture Approval Record

**Status: DECISION 16 FINALIZED — APPROVED** (limited to the eight architectural decisions below).
**Basis:** the user's explicit statement (Decision 16E): "I explicitly approve Decision 16's proposed technology architecture, covering all eight decisions listed in `DECISION_16D_TECH_STACK_APPROVAL_CHECKLIST.md`." Sources (unchanged): `DECISION_16_TECH_STACK_INVESTIGATION.md`, `DECISION_16A_…`, `DECISION_16B_…` (still marked proposal), `DECISION_16D_…`. Decisions 1–15 are not changed.

## 1. Approved architectural decisions
1. Strict TypeScript, Vite and web-first development.
2. DOM-based UI; PixiJS excluded from the initial foundation.
3. Pure game-logic `core` (no DOM, engine, storage or direct clock access) separated from `application`, `infrastructure`, `platform`, `ui` and `content` layers; tests in a separate layer; dependencies point inward only (16A §4).
4. IndexedDB for browser MVP persistence through a shared `BlobStore` abstraction; versioned JSON; recoverable, SHA-256-verified save generations; last valid generation never overwritten; three previous valid generations retained; recovery mode if none valid; hash detects corruption, not tampering; no universal atomic-write guarantee claimed.
5. Capacitor is the planned Android deployment path; Android persistence implementation deferred until device testing.
6. Vitest as the proposed testing framework, **subject to version verification**; headless tests for logic, settlement, battles, persistence, migrations and rewards; deterministic battle and crash-recovery tests.
7. No backend required for MVP.
8. Pure core receives time inputs; clock adapter handles platform time; daily index, offline credited duration and five-minute settlement remain consistent with Decisions 2, 12 and 14.

## 2. Approval conditions (carried forward)
- **Flexible implementation details preserved:** layout/names within layers; import-boundary enforcement method; IndexedDB durability flag; record naming; plain DOM vs small UI library (any runtime dependency needs approval); lint/format tooling.
- **Deferred technical choices remain UNRESOLVED:** Android persistence implementation; exact Capacitor version and plugin compatibility; low-end Android performance claims; detailed save-slot implementation; atomicity guarantees of future platform adapters; exact Vitest/Vite versions; SQLite, desktop packaging, trusted time, future server services.
- **Accepted MVP risks:** unverified low-end Android performance; WebView kill during a save (recovers to previous generation); web storage eviction (persistence request, export/import planned); untrusted client clock (D15I limits); hash not anti-tamper; relaxed IndexedDB durability may lose the latest seconds.
- Unverified platform capabilities are not established facts and must be verified at their implementation milestones.

## 3. Authorization boundary
Granted: **A** — architecture approval and creation of this record only.
**Not authorized** (each needs separate explicit authorization): **B** project scaffolding/initialization, creating project folders or configuration, installing packages/tools/dependencies; **C** game implementation — code, prototypes, persistence, clock, battle or settlement systems, or any implementation phase (must follow this architecture and a separately authorized plan). Also not authorized: specification changes, new runtime dependencies, backend/online services.
