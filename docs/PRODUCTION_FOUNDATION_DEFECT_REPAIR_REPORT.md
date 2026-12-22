# Production Foundation Defect Repair Report (Authorization D)

Scope: only the items authorized (Kamalig L0 cap, S-1, S-2, E-1, A-1/A-2 investigation, two partial-step tests). Nothing committed. No dependency installed. `docs/PRODUCTION_IMPLEMENTATION_REPORT.md` and `docs/ECONOMY_IMPLEMENTATION_AUDIT.md` are left as historical records (their B-1 / defect lists are superseded by this report).

## 1. Files changed
**Documentation:** `docs/DECISION_22_KAMALIG_L0_STORAGE_CAP.md` (new approved-decision record); `docs/SYSTEMS_SPECIFICATION.md` §4 (one sentence added to the Storage line). The L5 "3,323" and L10 "617" table figures were **not** touched.
**Source:** `src/core/economy/rates.ts`, `src/core/settlement/settle.ts`, `src/infrastructure/persistence/save-generations.ts`, `src/platform/web/indexeddb-blob-store.ts`.
**Tests:** `src/tests/unit/{economy-rates,settlement,save-generations}.test.ts` (updated/extended), `src/tests/unit/idb-adapter.test.ts` (new).

## 2. Root cause and change per item
| Item | Root cause | Change |
|---|---|---|
| **Kamalig L0 cap** | `storageCap` threw for level 0 because SYS §4 gave no value | Level 0 → `KamaligBonus = 0`, cap = 1,500 (Decision 22). The now-unused `UndefinedRuleError` was removed. A fresh game settles. |
| **S-1** | `save()` read `keys()` then wrote, with no serialization, so overlapping calls chose the same generation and the second overwrote the first | `save()` now runs through a per-instance promise queue (call order); one failed save does not block later ones. |
| **S-2** | `prune()` ran inside `save()`; a delete failure rejected an already-verified save | Prune errors are caught: `save()` returns `{ generation, cleanupError? }`; nothing valid is deleted; the next save retries cleanup. (API change: `save()` now returns an object, not a number.) |
| **E-1** | `Math.min(cap, …)` clipped stock already above the cap | Per resource, ceiling = `max(cap, current stock)`: future accumulation stops at the cap; existing stock is never reduced by the cap. Palay can still be lowered by consumption. Order (production, then net consumption, then starvation test) is unchanged. |
| **A-1** | `put`/`delete` listened for `complete`/`error` only | Shared `committed(tx)` also handles `abort`. |
| **A-2** | A rejected open promise stayed cached | Cache is cleared on failed open; `onversionchange` closes the connection and clears the cache. `IndexedDbBlobStore` now takes an optional `IDBFactory` (default `indexedDB`) so the wiring is testable. |

## 3. Tests and results (automated)
`npm run typecheck` → passed. `npm test` → **7 files, 63 tests, all passed** (was 50). `npm run build` → passed.
New/changed regression tests:
- Kamalig L0: `storageCap(0) = 1500`; fresh state settles (12 steps/hour) and Kahoy stops at 1,500.
- **S-1:** five overlapping `save()` calls with a delayed `keys()` get generations 1–5 in order, latest loads, retention = 4 keys; a failed save does not block queued saves.
- **S-2:** with `delete` failing, a save still resolves with its generation plus `cleanupError`, all generations remain, latest loads; the next save prunes to the four newest.
- Fault cases (not new defects, now in the repo): failed `put` leaves earlier generations intact; truncated write fails verification and load falls back.
- **E-1:** over-cap Kahoy/Palay (3,000 vs cap 2,500) unchanged after settlement and after a second settlement; consumption still lowers over-cap Palay; stock under the cap still accumulates to the cap; under-cap results unchanged.
- **Partial steps:** a 7-minute tail = one 5-minute growth step + one exact 2-minute step (to 12 decimals); window/tail boundary keeps the 2-minute remainder and the next 3 minutes complete exactly one step.
- **A-1/A-2 wiring (stub factory):** abort after a successful request rejects instead of hanging; a failed open is retried.
- **Mutation check:** I temporarily reverted each fix; 5 tests failed (E-1, S-1, S-2, A-1, A-2 wiring), then restored the fixes and all 63 passed. (The S-2 mutation was a crude forced rejection after prune, not the original code.)

## 4. A-1 / A-2 findings (real Chromium, Linux; scratch harness, not in the repo)
Before the fix, run in Chromium via Playwright against the bundled adapter:
- **A-1 CONFIRMED:** after a `put` request succeeded and the transaction was then aborted (the shape of a commit-time failure), the adapter promise stayed **pending** (no settle in 1,500 ms). After the fix: rejects with an Error. *Caveat:* I forced the abort programmatically; I did not trigger a real quota failure.
- **A-2 CONFIRMED:** with a database created at version 2, the adapter's `open(…, 1)` failed with `VersionError`; after deleting that database the **same instance kept failing** (cached rejection) while a new instance worked. After the fix: the same instance recovers.
- After the fix, the earlier success-path smoke (6 saves → 4 retained, loads generation 6) still passes in Chromium.
Both were reproduced with a native browser, so **no dependency is needed for these two**.

## 5. Dependency requirements
None installed. The repo's Node test environment has no IndexedDB, so the adapter's **real** semantics (transactions, versioning, quota) cannot be unit-tested there. The added `idb-adapter.test.ts` uses hand-written stubs and only checks event wiring. A faithful automated adapter suite would need `fake-indexeddb` (proposed; exact version to be pinned at install from the registry — I did not look it up, so no version is claimed) as a dev dependency, covering: abort/quota handling, open failure/retry, version change, and `keys()` prefix behavior. A practical native alternative is a Chromium run via Playwright (not a repo dependency; pre-installed only in this session), which I used manually. **Separate approval is required before installing anything.**

## 6. Remaining limitations (not verified / not done)
- **Automated tests cover** logic against `MemoryBlobStore` and stubs. **Scratchpad probes/Chromium checks** are manual and not in the repo. **Not verified:** crash/kill during a save (no such failure was tested; crash safety is **not claimed**), real quota exhaustion, eviction, Android WebView, Windows, other browsers, multi-tab/multi-instance coordination (the S-1 queue serializes one `SaveGenerationStore` instance only), `crypto.subtle` in insecure contexts.
- `onblocked` on open is still unhandled (not part of the authorization).
- `clockChangeFlag` still has no lifecycle (not invented). Reward/earn overflow remains unspecified (E-1 only preserves existing stock; it does not define reward behavior).
- The tail partial step remains an implementation choice (unchanged; tests now document it).
- Documentation errata (L5 3,323; housing L10 617) remain a separate task.

## 7. Verification summary
`npm run typecheck` passed · `npm test` 63/63 passed · `npm run build` passed · Chromium manual checks as in §4.
