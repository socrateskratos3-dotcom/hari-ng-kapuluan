# Decision 16A — Technical Architecture and Persistence Validation

**Status: INVESTIGATION — Decision 16 remains NOT APPROVED.** No project, code, package or other file was created/modified. Decisions 1–15 not reopened; no clock rule changed.
Labels: **[V]** verified from official/primary docs this session · **[K]** background knowledge, not verified now (verify at implementation) · **[A]** assumption · **[R]** recommendation.

## 1. Persistence

### 1.1 What the platforms actually guarantee
| Mechanism | Documented guarantee | Not guaranteed | Fit |
|---|---|---|---|
| **IndexedDB** | A transaction is atomic: all writes in it commit or none. Durability hint: `strict` asks the browser to flush to disk before `complete`; **default is `relaxed` (Chrome since 121; Firefox since 40)**; even `strict` does not guarantee an immediate disk write [V: MDN IDBTransaction.durability; Chrome blog] | Durability of the latest commit across power loss/OS kill (relaxed); data is **best-effort storage** and can be evicted unless `navigator.storage.persist()` is granted, which the browser may refuse [V: MDN storage quotas/eviction] | Good web store: atomic multi-key writes in one transaction |
| **Capacitor Filesystem** | API has `writeFile`, `rename`, etc. [V: Capacitor docs] | **No documented atomic write, no documented fsync, no documented atomic-rename semantics** [V by absence in docs reviewed] | Usable only with a protocol that tolerates torn writes |
| **Capacitor Preferences** | Key/value store (SharedPreferences on Android, UserDefaults on iOS); cleared on uninstall; PWA fallback uses `localStorage`, which mobile OSs may clear; docs say it is **not a database** and recommend SQLite for larger/demanding workloads [V] | Large documents, transactional multi-key updates | **Reject for the save document** |
| **SQLite** | ACID: atomic commit across crash; Android WAL default sync NORMAL on API 28+, so the last commits can be lost on power loss though the DB stays consistent [V: sqlite.org atomic commit; Android docs] | Needs a Capacitor SQLite plugin (third-party community plugin; compatibility with the chosen Capacitor major unverified [K]); web needs WASM SQLite | Only if a real need appears; not justified for one JSON document |

**Key finding [R]:** write-then-rename is **not** a documented atomic guarantee in the Capacitor Filesystem API, so it must not be the correctness mechanism. Correctness should come from a protocol that is safe even if any single write is torn.

### 1.2 Can one versioned JSON save be safe?
Yes, **if recoverability comes from the protocol, not the store**, [R]:
1. **Generation ring.** Each commit writes a *new* record (`save.<gen>`), never overwriting the latest valid one. Record = `{formatVersion, schemaVersion, generation, writtenAtUtc, payload, sha256(payload)}`.
2. **Commit rule.** A save is considered committed only after it is written and read back/verified by hash (best effort; read-back after write confirms the app-visible bytes, not physical durability).
3. **Load rule.** Enumerate records; pick the **highest generation whose hash verifies**; torn/invalid records are ignored. This is the "3 rolling backups" (SYS §27): keep latest 3 valid generations, delete older ones **only after** a newer one verifies.
4. **Failure outcomes.** Crash mid-write ⇒ latest record fails hash ⇒ previous generation loads (loses at most the last unsaved command batch). All records invalid ⇒ recovery dialog (SYS §27). Hash detects accidental corruption, not tampering (SYS already states this).
5. **Migrations.** Run in memory on the loaded payload (ordered `v→v+1` pure functions); the migrated state is written as a new generation; the old generation stays until the new verifies.
6. **Idempotency link to Decision 15.** The settled-index marker, claim flags and ledger live inside the same payload, so a replay after a crash re-reads the previous generation consistently (no half-state across records).

### 1.3 Storage quota, eviction, interruption
- Web: one document (~tens–hundreds of KB [A]) is far below quota [V quotas are percentage-of-disk in Chromium]; the real risk is **eviction of best-effort storage** [V]. Mitigations [R]: request `navigator.storage.persist()` and handle refusal; offer manual **export/import save** (also the clock-forward and backup-restore story); show a warning when persistence is not granted.
- Android: app-private native files are not subject to browser eviction [K]; cleared on uninstall/"Clear data" [K].
- Interruption: Capacitor `appStateChange` on Android fires with Activity `onPause` [V]; the **WebView can be killed while the native process survives**, and activities can be killed under memory pressure [V: Ionic sources]. Therefore a pause-time save is **best effort only**. Primary save points remain: after each committed command + 30 s autosave (SYS §27). A save in flight may be torn — handled by 1.2.

### 1.4 One abstraction, different adapters? **Yes** [R]
Single port: `BlobStore { put(key, text), get(key), list(), delete(key) }` plus an optional `atomicBatch(ops)` capability flag. The save protocol (ring, hashing, migrations, recovery) lives once in `infrastructure` and is tested against an in-memory fake with fault injection. Adapters:
- **Web:** IndexedDB, one object store, each `put`/`delete` batch in one `readwrite` transaction (`durability:"strict"` for saves where supported); can write the new generation and prune old ones atomically.
- **Android (MVP candidate):** Capacitor Filesystem to app-private storage using the same ring (needs no atomic rename). **Alternative:** run the web IndexedDB adapter inside the WebView on Android; simpler (one adapter) but relies on WebView storage behavior I could not verify — decide at the Android milestone with a kill-during-write device test.
- **Future desktop:** the same `BlobStore` over files (Node/Electron/Tauri) — nothing to decide now.
- **Recommended MVP persistence:** versioned JSON + generation ring over `BlobStore`; IndexedDB for web; Filesystem (or WebView IndexedDB after device testing) for Android. SQLite deferred; Preferences not used for saves.

## 2. Clock and settlement architecture (pure core)
Consistent with D2 (daily index, ≤1 reset per launch for unverified forward jumps, `max(wall, lastSeen)`), D12 (offline consumption paused after the credited window — Option C) and D14 §13 (5-min steps, `settleRemainderMs`, backward clock = zero credit + flag, `lastSavedUtc` never lowered). No rule changed; values (window length etc.) are read from the approved docs/content, not restated here.
| Component | Responsibility | Lives in |
|---|---|---|
| **Clock adapter** | Supplies `wallUtcMs` and a monotonic `monotonicMs`; supplies `anchorOffsetMin` once at game start; **no logic** | `platform` |
| **Time input** | `TimeInput {wallUtcMs, monotonicMs}` passed into every core command that needs time; core never reads a clock/`Date`/`Math.random` | `core` |
| **Effective now** | `now = max(wallUtcMs, sweep.lastSeenUtc)` (D2 rollback rule); sets the "clock moved backward" flag when wall < lastSeen/lastSaved | `core` |
| **Daily index** | One pure function `dayIndex(nowUtc, anchorOffsetMin)` used by Sweep and missions (D15); forward-jump reset limiter (≤1 per launch) sits in the same module | `core` |
| **Credited duration** | `credited = clamp(now − lastSavedUtc, 0, creditedWindow per D12)`; backward ⇒ 0 + flag; `lastSavedUtc` only increases | `core` |
| **5-min settlement** | Loop of whole 5-min steps over `credited + settleRemainderMs`; carry remainder; production before consumption; identical code for online ticks and offline catch-up (equivalence test) | `core` |
| **Persist** | Single save of all settlement results + new `lastSavedUtc` | `application` → `infrastructure` |
Limits stated honestly: client clock is untrusted (accepted MVP limitations from D15I); trusted time would only replace the clock adapter and is **out of MVP scope**. The monotonic clock only governs in-session ticks; after a WebView kill/restart the monotonic reference is lost, so the first tick after resume must be treated as an offline settlement from `lastSavedUtc` [R].

## 3. Android / Capacitor risks
| Topic | Finding | Status |
|---|---|---|
| WebView lifecycle | `appStateChange` tied to Activity `onPause`; WebView-only termination can occur while the process lives; a community plugin exists to detect it [V] | Design for save-anytime + resume-from-saved-state |
| Background suspension | JS timers are not reliable while backgrounded [K]; all progress must come from timestamps, which D14 already does | Consistent with approved design |
| Termination during save | Not preventable; handled by generation ring (§1.2) | Mitigated |
| Local storage reliability | See §1.1; `localStorage` may be cleared by mobile OSs [V], so never use it for saves | Mitigated |
| Plugin compatibility | Official Filesystem/Preferences/App plugins are versioned per Capacitor major [V: per-version docs]; third-party plugins (SQLite, WebView guardian) are riskier [K] | Keep plugin count minimal (Filesystem, App) |
| Low-end performance | No verified data. DOM UI with lists is light; risk is unknown WebView version on old devices [A] | Accept; test on one low-end device before MVP lock |
| Windows workflow | Node + Vite for 95% of work in a desktop browser; Android Studio, JDK, SDK and `cap sync/run`; WebView debugging through Chrome remote inspect [K] | Verify during the Android milestone; not needed for initialization |

## 4. Architecture boundaries
Dependency rule: arrows point inward only. No cycles.
| Layer | May import | Must NOT import | Contains |
|---|---|---|---|
| `core` | itself, `content` **types only** | everything else; DOM, Node, Date/`Math.random`, I/O | State types, rules, settlement, battle `simulate`, missions, ledger/`apply`, daily index, save schema + migrations (pure) |
| `application` | `core` | `ui`, `platform`, `infrastructure` implementations (ports only) | Command handlers, use cases (claim, reset, settle-on-load), orchestration, port interfaces (`Clock`, `BlobStore`) |
| `infrastructure` | `core`, `application` ports | `ui`, `platform` | Save protocol (ring, hash, recovery), content loader/validator, adapter-independent logic |
| `platform` | `application` ports | `core` internals, `ui` | IndexedDB / Capacitor / system clock adapters |
| `ui` | `application` (commands/queries), view models | `core` mutation, `infrastructure`, `platform` directly | DOM screens |
| `content` | none (data + schemas) | code | JSON data files and schemas |
| `tests` | any layer, including fakes | — | Unit, integration, golden, fault-injection |
Minimal structure [R]: `src/core`, `src/application`, `src/infrastructure`, `src/platform`, `src/ui`, `content/`, `tests/`, `docs/` (existing). Enforce with a lint rule or a small import-boundary test (a dependency checker is optional; a simple Vitest test scanning imports needs no package).
**Headless testing:** battle = `simulate(inputs, seed)` against golden logs; settlement = `settle(state, timeInput)` with fake times (split-session equivalence, backward/forward clock); missions = feed event sequences to the reducer, assert progress/claim; rewards = `apply(claim)` twice ⇒ once, token cap 999; reset = idempotent under replay; persistence = in-memory `BlobStore` with injected torn writes. None needs UI or a browser.

## 5. The six Decision 16 approval items
| # | Original item | Evidence | Remaining uncertainty | Recommended final wording | When |
|---|---|---|---|---|---|
| 1 | TypeScript + web-first + Capacitor stack | §Decision 16 matrix; Godot C# web limit [V]; Capacitor guide [V] | Android WebView performance on low-end devices (unverified) | "The MVP is built in strict TypeScript with Vite and a DOM-based UI. Capacitor is the intended Android packaging path and is validated at the Android milestone; the stack may be revisited only if the low-end-device test fails." | Before init (language/build tool); Capacitor can stay flexible |
| 2 | Pure core + adapters, no server in MVP | Pure functions needed by SYS §16/§29; §2, §4 above | None material | "Game rules live in a dependency-free `core`; time, storage and UI are accessed through ports; the MVP has no server." | Before init |
| 3 | Persistence approach and Vitest testing | §1; Vitest not re-verified [K] | Android adapter (Filesystem vs WebView IndexedDB) | "Saves are one versioned JSON document stored as a hash-verified generation ring behind a `BlobStore` port. Atomicity of individual platform writes is not assumed. IndexedDB for web; Android adapter chosen at the Android milestone. Tests use Vitest." | Protocol and test tool before init; Android adapter flexible |
| 4 | Scaffold authorization | Separate from stack approval | None | "Project scaffolding requires a separate explicit authorization after Decision 16 is approved." | Procedural — decide when ready; not a technical decision |
| 5 | No dependencies without approval | Reduces supply-chain/maintenance risk | Where to draw the line for dev tooling | "Runtime dependencies need approval; the initial toolchain is TypeScript, Vite and Vitest (plus Capacitor when Android work starts)." | Before init |
| 6 | Re-verify [K] items | This report verified IndexedDB, Filesystem/Preferences, SQLite and lifecycle claims; **still unverified:** Vitest/Vite specifics, Capacitor–Android-Studio version requirements, Defold, Unity terms | Listed | "Remaining [K] claims are verified during implementation, not before approval." | Can remain flexible (drop as a standalone approval item) |

## 6. Final recommendation
**Ready for approval with the clarifications above.** Nothing found invalidates the stack.
- **Approve now:** (a) strict TypeScript + Vite + DOM UI; (b) pure `core` with ports for clock/storage, application/infrastructure/platform/ui layering and dependency rules; (c) persistence protocol (versioned JSON, hash-verified generation ring, no reliance on atomic rename), `BlobStore` abstraction; (d) Vitest; (e) no server in MVP; (f) approval gate for runtime dependencies.
- **Implementation-level choices (do not approve now):** Android adapter (Filesystem vs WebView IndexedDB), IndexedDB durability flag, exact record naming, lint vs test for import boundaries, UI framework (plain DOM vs small library — flag if a runtime dependency is wanted), PixiJS (excluded from foundation), SQLite (deferred).
- **Risks acceptable for MVP:** unverified low-end Android performance; WebView kill during save (recovered to previous generation); web storage eviction (persist request + export/import); client clock untrusted (D15I limits); hash is not anti-tamper; relaxed durability can lose the last few seconds of progress.
- **Genuine blockers to initialization:** none technical. Only procedural: your explicit approval of Decision 16 and a separate scaffold authorization.

### Sources
[MDN IDBTransaction.durability](https://developer.mozilla.org/docs/Web/API/IDBTransaction/durability) · [Chrome: IndexedDB durability default relaxed](https://developer.chrome.com/blog/indexeddb-durability-mode-now-defaults-to-relaxed/) · [MDN storage quotas and eviction](https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) · [MDN StorageManager.persist](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist) · [Capacitor Filesystem](https://capacitorjs.com/docs/apis/filesystem) · [Capacitor Preferences](https://capacitorjs.com/docs/apis/preferences) · [Capacitor App API](https://capacitorjs.com/docs/apis/app) · [SQLite atomic commit](https://www.sqlite.org/atomiccommit.html) · [Android SQLite performance](https://developer.android.com/topic/performance/sqlite-performance-best-practices) · [Ionic: Capacitor app state](https://ionic.io/blog/take-control-of-your-capacitor-app-state)
