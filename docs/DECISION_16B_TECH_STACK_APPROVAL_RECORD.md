# Decision 16B — Technology Architecture Approval Record (Proposal)

**Status: PROPOSAL — AWAITING USER APPROVAL.**
**Correction (Decision 16C):** the Decision 16B instruction authorized preparation of this record only. It was not final approval of Decision 16, and an earlier version of this record wrongly marked Decision 16 as approved. Decision 16 is **NOT approved**. The architecture below is the proposed direction pending the user's explicit approval. Source reports (unchanged): `DECISION_16_TECH_STACK_INVESTIGATION.md`, `DECISION_16A_TECHNICAL_ARCHITECTURE_VALIDATION.md`. Decisions 1–15 are not reopened; no approved clock rule changes.

## 1. Proposed architecture (pending approval)
**1. Technology foundation:** strict TypeScript; Vite; DOM-based UI; web-first development.
**2. Core architecture:** a pure game-logic `core` with no DOM, engine, storage or direct clock access. Separate `application`, `infrastructure`, `platform`, `ui`, `content` and `tests` layers. Platform adapters supply time and persistence inputs. Dependencies point inward only (16A §4).
**3. Persistence direction:** versioned JSON save document; shared `BlobStore` abstraction; IndexedDB as the browser MVP adapter; SHA-256 verification with recoverable save generations; the last known-valid generation is never overwritten; three previous valid generations retained; recovery mode when no valid generation exists. Hash verification detects corruption, not deliberate tampering. No universal atomic-write guarantee is claimed for any store.
**4. Clock and settlement:** the pure core receives time as input; the clock adapter handles platform time; daily index and offline credited-duration rules stay consistent with Decisions 2, 12 and 14; five-minute settlement unchanged; no server required for MVP.
**5. Testing:** Vitest as the proposed framework, **subject to version verification**; headless tests for game logic, settlement, battles, persistence, migrations and reward transactions; deterministic battle tests and crash-recovery tests.
**6. Platform and rendering:** Capacitor is the planned Android deployment path; PixiJS excluded from the initial foundation (may be reconsidered if visual requirements justify it); no MVP backend.

## 2. Flexible implementation details (not decided here)
Folder/file names within the layer structure; import-boundary enforcement method (lint vs test); IndexedDB durability flag; record naming; plain DOM vs a small UI library (any runtime dependency still needs approval); lint/format tooling choices.

## 3. Deferred technical decisions (remain UNRESOLVED)
- Android persistence implementation (Capacitor Filesystem vs WebView IndexedDB), decided after Android-milestone device testing.
- Exact Capacitor version and plugin compatibility.
- Low-end Android performance claims (unverified; no claim is approved).
- Detailed save-slot implementation.
- Specific atomicity guarantees of future platform adapters.
- Vitest/Vite exact versions (verification pending).
- SQLite, desktop packaging, trusted-time options, future server services.
These are verified at their implementation milestones.

## 4. Accepted MVP risks (from 16A §6)
Unverified low-end Android performance; WebView kill during a save (recovered to the previous generation); web storage eviction (mitigation planned: persistence request, export/import); untrusted client clock (D15I limits); hash not anti-tamper; relaxed IndexedDB durability may lose the most recent seconds.

## 5. What this record does NOT authorize
Project scaffolding, folder creation, repository/engine initialization, tool or package installation, game or prototype code, configuration or schema files, simulations, implementation of any decision, changes to specifications or earlier decisions, adding runtime dependencies, backend or online services, or beginning Android work. Each requires **separate explicit authorization**. Neither this record nor any approval of it is a statement that the stack's unverified items (Section 3) are confirmed.
