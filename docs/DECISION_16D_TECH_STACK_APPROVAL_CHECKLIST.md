# Decision 16D — Technology Architecture Approval Checklist

**Decision 16 status: PROPOSAL — AWAITING USER APPROVAL.** This checklist is not approval. Preparing it authorizes nothing.
Sources: `DECISION_16_TECH_STACK_INVESTIGATION.md`, `DECISION_16A_TECHNICAL_ARCHITECTURE_VALIDATION.md`, `DECISION_16B_TECH_STACK_APPROVAL_RECORD.md`.

## 1. Proposed decisions (approve as a set or item by item)
| # | Proposed decision | Source |
|---|---|---|
| 1 | Strict TypeScript, Vite, web-first development | 16 §11; 16B §1.1 |
| 2 | DOM-based UI; PixiJS excluded from the initial foundation (may be reconsidered if visuals justify it) | 16B §1.1, §1.6 |
| 3 | Pure game-logic `core` (no DOM, engine, storage or direct clock access), separated from `application`, `infrastructure`, `platform`, `ui`, `content`; dependencies point inward only | 16A §4 |
| 4 | Browser MVP persistence: IndexedDB through a shared `BlobStore` abstraction; versioned JSON; SHA-256-verified save generations; last valid generation never overwritten; three previous valid generations kept; recovery mode if none valid; hash detects corruption, not tampering; no universal atomic-write claim | 16A §1 |
| 5 | Capacitor is the planned Android path; Android persistence implementation deferred until device testing | 16A §1.4, §3 |
| 6 | Vitest as proposed test framework, subject to version verification; headless tests for logic, settlement, battles, persistence, migrations, rewards; deterministic battle and crash-recovery tests | 16A §4 |
| 7 | No backend required for MVP | 16 §4 |
| 8 | Pure core receives time inputs; clock adapter handles platform time; daily index, offline credited duration and 5-minute settlement stay consistent with Decisions 2, 12, 14 (no rule changed) | 16A §2 |

## 2. Flexible implementation details (not decided by approval)
Names and layout within the layers; import-boundary enforcement (lint vs test); IndexedDB durability flag; record naming; plain DOM vs a small UI library (any runtime dependency needs approval); lint/format tooling.

## 3. Deferred technical choices (remain unresolved)
Android persistence implementation (Filesystem vs WebView IndexedDB); exact Capacitor version and plugin compatibility; low-end Android performance claims; detailed save-slot implementation; atomicity guarantees of future adapters; exact Vitest/Vite versions; SQLite, desktop packaging, trusted time, future server services.

## 4. Accepted MVP risks
Unverified low-end Android performance; WebView kill during a save (recovers to previous generation); web storage eviction (persistence request, export/import planned); untrusted client clock (D15I limits); hash not anti-tamper; relaxed IndexedDB durability may lose the latest seconds.

## 5. Explicit exclusions from architecture approval
Scaffolding or project setup; folder creation; tool/package installation; game code or prototypes; config or schema files; simulations; Android work; adding runtime dependencies; backend/online services; changes to specifications or Decisions 1–15; confirmation of any unverified claim.

## 6. Separate authorizations
| | Authorization | Effect | Requires |
|---|---|---|---|
| **A** | Architecture approval | Finalizes Decision 16's technology direction; authorizes creating a formal approval record **only** | Your explicit statement approving items 1–8 (or listing exceptions) |
| **B** | Project scaffolding | May initialize the project, create folders/config, install approved dependencies | **Separate** explicit authorization, after A |
| **C** | Game implementation | Must follow the approved architecture and a separately authorized implementation plan | **Separate** explicit authorization, after B and a plan |
Approval of A does not imply B or C; B does not imply C.

## 7. Suggested approval wording (for you to adapt)
"I explicitly approve Decision 16 items 1–8 as written. This authorizes creation of the approval record only (authorization A). It does not authorize scaffolding (B) or implementation (C)."
