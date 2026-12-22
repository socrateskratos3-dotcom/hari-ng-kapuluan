# IndexedDB Automated Test Coverage Report (Authorization E)

Scope: tests for the existing IndexedDB adapter only. **No production source file was changed**; no defect was found. Nothing committed.

## 1. Dependency
- **`fake-indexeddb` 6.2.9**, exact, `devDependencies` only (`package.json` line added; `package-lock.json` updated). Checked beforehand: Node v22.23.5, npm 10.9.9; the package declares `engines.node >=18` and no peer dependencies; it is `latest` on the registry. Existing: TypeScript 7.1.2, Vite 8.4.4, Vitest 5.1.2 (unchanged). `npm install` reported 0 vulnerabilities. No production dependency or architecture change.

## 2. Files changed
- New: `src/tests/integration/indexeddb-persistence.test.ts`
- Modified: `package.json`, `package-lock.json`
(The other modified files in the working tree, `docs/SYSTEMS_SPECIFICATION.md` and `src/core/index.ts`, come from earlier authorizations.)

## 3. Tests added (11 + 1 todo)
Each test builds its own `new IDBFactory()`, giving an empty, isolated set of databases; nothing is shared, so no cleanup is needed. The adapter under test is the real `IndexedDbBlobStore` (constructed with the fake factory), not a stub.

| # | Test | Verifies |
|---|---|---|
| 1 | creates and reopens | database exists (`factory.databases()`); a new adapter instance reads earlier data |
| 2 | write/overwrite/read/delete/prefix keys | adapter CRUD and sorted prefix listing |
| 3 | invalid key | `DataError` rejects, does not hang |
| 4 | abort after request success | transaction abort → rejection, write not persisted (A-1) |
| 5 | failed open | `VersionError` first, then the same instance works after the cause is removed (A-2) |
| 6 | ordering and retention | 12 saves → keys `g9…g12`, numeric order past 9, latest loads |
| 7 | corrupt newest | falls back to the previous valid generation, `invalidSkipped = 1` |
| 8 | nothing valid | `recovery_required`, data kept |
| 9 | newer schema | `unsupported_version`; envelope untouched; a later save writes a **new** key and does not overwrite it |
| 10 | prune failure | `delete` failing → save still succeeds with `cleanupError`; 5 generations remain; latest loads |
| 11 | over-cap stock | Kahoy/Palay 3,000 (cap 2,500) survive save → load → settlement → save → load |
| – | `it.todo` | documents that multiple instances/tabs are not coordinated |

**Mutation check:** with the `onabort` handler and the failed-open cache reset removed from the adapter, tests 4 and 5 failed (the other 9 passed); production code was restored and all passed again.

## 4. Results
`npm run typecheck` passed · `npm test` → **8 files, 74 passed, 1 todo** · `npm run build` passed.

## 5. Behaviors `fake-indexeddb` cannot verify
Real quota exhaustion and commit-time failures (the abort in test 4 is **forced by patching `put`**, not a real quota error); browser storage eviction and persistence; data surviving process or browser restarts (the fake is in-memory); real browser timing, scheduling and transaction auto-commit differences; WebView/Android/Windows behavior; crash or kill during a write. The earlier manual Chromium checks cover only a real browser's A-1/A-2 behavior; they are not in the repo.

## 6. Remaining limitations
- **Crash safety is not claimed and no crash scenario is tested.**
- **Multiple instances/tabs: unsupported and unresolved.** Investigation (scratchpad probe, not a repo test, no production change): two `SaveGenerationStore` instances over one fake-IndexedDB database saving concurrently both returned generation 1, one overwrote the other, one key remained, and the loaded document was the later writer's. The per-instance queue does not cover this. A fix (for example, atomically allocating the generation inside a single IndexedDB transaction, or a cross-tab lock) would change production behavior and needs separate authorization; I did not make or claim it.
- Hash verification requires `crypto.subtle` (not tested in insecure contexts).
