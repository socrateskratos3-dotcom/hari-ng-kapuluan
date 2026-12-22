# Cross-Instance Save Concurrency Report (Authorization F)

Nothing committed; no dependency added; no save format, schema or `save()` API change (`{ generation, cleanupError? }` kept).

## 1. Root cause (investigated before editing)
`SaveGenerationStore.saveNow` did `keys()` → `max + 1` → `put(key)`. Listing and writing were separate IndexedDB transactions, and `put` overwrites. The per-instance promise queue serializes calls of one object only, so two instances (or tabs) could both read the same listing, choose the same number, and the later `put` replaced the earlier envelope. **Baseline in real Chromium (two tabs of one browser context, same origin, 6 overlapping saves each, 5 runs): duplicate generations in 5 of 5 runs** (for example 6 unique of 12), with the lost saves silently gone.

## 2. Investigation answers
1. **Cause:** non-atomic read-then-overwrite allocation (above).
2. **Can IndexedDB serialization help?** Yes. Readwrite transactions on one object store are serialized per database, across connections and across tabs of the same origin. An `add` (create-only) inside such a transaction fails with `ConstraintError` if the key exists, so "take this number" is atomic.
3. **Approach chosen:** add `putIfAbsent(key, value): Promise<boolean>` to the `BlobStore` port. The IndexedDB adapter implements it as one readwrite transaction with `add`; on `ConstraintError` it prevents the abort and returns `false`. `save()` lists keys, picks `max + 1`, calls `putIfAbsent`, and on `false` re-lists and tries the next number (bounded to 32 attempts, then a clear error). The generation lives in the envelope key and body exactly as before, so format, hashing, verification, retention (four), unsupported-schema protection and load/recovery are unchanged.
4. **Tabs:** the mechanism is a property of IndexedDB transactions, so it applies across tabs of one origin. Verified only as described in §6.
5. **Transaction concerns:** the `add` is issued synchronously after the transaction is created (no auto-commit gap). A failed or aborted transaction commits nothing, so no number stays reserved (tested). Collision is handled by retry rather than by holding a transaction open across `await`s. Pruning is unaffected: it only deletes keys older than the fourth-newest valid generation, so a concurrent newer save cannot be removed by a stale listing.
Considered and rejected: a counter record (extra format/state) and cross-tab locks (Web Locks/BroadcastChannel: more machinery, not needed).

## 3. Files changed
- `src/application/ports.ts` — `BlobStore.putIfAbsent`.
- `src/infrastructure/persistence/memory-blob-store.ts` — `putIfAbsent`.
- `src/platform/web/indexeddb-blob-store.ts` — `putIfAbsent`.
- `src/infrastructure/persistence/save-generations.ts` — allocation loop.
- Tests: `src/tests/integration/indexeddb-persistence.test.ts` (new tests, `it.todo` removed, `FailingDelete` stub gained the method); `src/tests/unit/save-generations.test.ts` (fault-injection points renamed from `put` to `putIfAbsent`, because saves now allocate through it; assertions unchanged).

## 4. Regression tests (real adapter + `fake-indexeddb`)
- `putIfAbsent` creates once, reports an existing key without changing it, and leaves the store usable.
- Two independent instances saving concurrently get distinct generations.
- Six overlapping saves from each of two instances: 12 distinct generations 1–12, keys retained `g9–g12`, both instances load generation 12 with `invalidSkipped = 0`.
- A concurrent transaction forced to abort after success (only for one marked document) rejects that save while two overlapping saves from the other instance succeed; keys are `g1, g2, g3` (no gap, no reserved number), the store loads generation 3, the existing valid generation is intact, and a retry then gets generation 4.
- All earlier tests (single-instance concurrency, S-1/S-2, abort, failed open, corruption, newer schema, over-cap) still pass.
**Mutation check:** replacing the atomic create with a plain `put` makes the three new concurrency tests fail (plus three unit tests whose injection point is `putIfAbsent`); restored afterwards.

## 5. Results
`npm run typecheck` passed · `npm test` → **8 files, 78 tests passed (0 todo)** (was 74 + 1 todo) · `npm run build` passed.

## 6. Verification status
- **Independent instances: verified** by automated tests (above) against `fake-indexeddb`, which implements IndexedDB transaction serialization within one process.
- **Separate browser tabs: manually verified in Chromium on Linux only**, not by an automated repo test: a scratch harness (outside the repo) opened two pages of one browser context on the same origin and ran 6 overlapping saves in each, 5 runs, after the fix: **0 of 5 runs with duplicates**, 12 of 12 unique each time, 4 keys retained, newest generation loads. `fake-indexeddb` cannot model separate tabs or processes, so no tab claim rests on it. **Browser test plan for the repo** (if wanted later): the same two-page scenario in Playwright against a built harness page, plus Firefox/WebKit and Android WebView runs.
- Not verified: crash or kill during a save (**no crash-safety claim**), real quota failures, eviction, WebView/Windows, other browsers.

## 7. Remaining limitations
- Retry bound of 32 attempts: extreme sustained contention would raise an error (the save fails cleanly; nothing is reserved).
- A losing writer's result depends on interleaving: both saves persist as separate generations, but **which state is "newest" is the later-allocated number, not necessarily the later call**; applications with multiple tabs still need a policy for competing game states (out of scope here).
- Retention pruning can run concurrently in two instances; deletes are idempotent and limited to old generations, but this was reasoned and covered by the 12-save test, not exhaustively tested.
- Stored data is unchanged, so existing saves remain loadable.
