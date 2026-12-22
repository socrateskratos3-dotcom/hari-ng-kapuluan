# Production Foundation and Economy — Readiness Review

**Status: REVIEW ONLY.** No production code, specification, decision, dependency or test was modified, and nothing was committed. Evidence used: the repository source and tests as they exist now, the authoritative documents cited, the earlier reports (`PRODUCTION_IMPLEMENTATION_REPORT.md`, `ECONOMY_IMPLEMENTATION_AUDIT.md`, `PRODUCTION_FOUNDATION_DEFECT_REPAIR_REPORT.md`, `INDEXEDDB_AUTOMATED_TEST_COVERAGE_REPORT.md`, `CROSS_INSTANCE_SAVE_CONCURRENCY_REPORT.md`) and **one fresh `npm test` run in this review: 8 files, 78 tests passed**. `typecheck` and `build` were **not** re-run here (taken from the previous reports); a passing build is not treated as runtime evidence.
Evidence labels: **[V]** verified by automated repository tests · **[M]** manual browser check (scratch harness, Chromium on Linux, not in the repo) · **[D]** documented assumption · **[U]** unverified. `SYS` = `SYSTEMS_SPECIFICATION.md`.

## 1. Executive verdict

**The foundation and economy are ready to support a Battle Engine phase that is a pure, headless `simulate(inputs, seed)` core. No defect was found, and nothing in the foundation blocks that work.** The Battle Engine is *not* ready to be integrated end-to-end: the persisted state, content tables, army/commander data, reward crediting and wounded tracking it depends on do not exist yet, and three battle-specific rules remain unresolved (loss-rounding/wounded deployability, PRNG seed/draw order, event-log/result contracts). Those need either your decisions or explicitly labeled temporary treatments, as Decision 18C already allows. Also: the application is not wired (no composition root; `src/main.ts` is still the scaffold), so nothing here has run as a game.

Counts: **A 11 · B 9 · C 9 · D 8 · E 0.**

## 2. Architecture review
- **Layer rules:** `src/tests/unit/architecture.test.ts` enforces per-layer allowed imports (CLAUDE.md), bans bare imports in `core`/`application`/`content`, requires type-only content imports from `core`, and bans `document|window|localStorage|indexedDB|Math.random|Date.now|new Date|performance.now|crypto|process` in `core` **[V]**. It was mutation-checked in Authorization C (a violating file made it fail).
- **Core purity:** time enters as integer milliseconds (`core/time/time.ts`); rules enter as an `EconomyRules` argument (`content/economy/rules.ts`, types-only import from core) **[V]**.
- **Ports:** `application/ports.ts` defines `Clock`, `BlobStore` (now including atomic `putIfAbsent`), `Hasher`. Implementations: `infrastructure/clock/system-clock.ts` (`Date.now`, `performance.now`), `infrastructure/persistence/{sha256-hasher,memory-blob-store,save-generations}.ts`, `platform/web/indexeddb-blob-store.ts` **[V structure; SystemClock has no test, B-1]**.
- **Decision 16F alignment:** strict TypeScript (`noUncheckedIndexedAccess`), Vite, DOM-only (no PixiJS), no backend, `BlobStore` abstraction, SHA-256 generations, deterministic tests, clock port **[V by source and tests]**. Capacitor/Android persistence is deferred by 16F **[D]**.
- **Gap:** no composition root wires clock, store, hasher and `settleKingdom`; the 30 s/commit autosave and monotonic in-session clock (SYS §27) do not exist **[D, see D-4]**.

## 3. Persistence review
| Guarantee | Evidence | Status |
|---|---|---|
| Versioned envelope, SHA-256 over exact payload, hex vector `abc` | `save-generations.ts`, `save-generations.test.ts` | **[V]** |
| Always a new key; never overwrites a generation | sequential tests; `putIfAbsent` atomic create (IndexedDB `add` in one readwrite transaction) | **[V]** |
| Ordering (zero-padded keys, numeric past 9) | `indexeddb-persistence.test.ts` (12 saves → `g9–g12`) | **[V]** |
| Retention: latest valid + 3 previous | unit + integration tests; prune only removes keys older than the fourth-newest valid | **[V]** |
| Corrupt newest → fallback; none valid → `recovery_required`, data kept | unit + integration | **[V]** |
| Newer schema → `unsupported_version`, file kept, later save writes a new key | unit + integration | **[V]** |
| Ordered migrations / missing step error | synthetic migrations only (no real migration exists yet) | **[V mechanism]**, B-3 |
| Save API `{ generation, cleanupError? }`; prune failure ≠ failed save; next save retries | unit + integration | **[V]** |
| Single-instance overlapping saves | per-instance queue; tests with a delayed `keys()` | **[V]** |
| Cross-instance overlapping saves | integration tests with two real adapters on one `fake-indexeddb` database; mutation check | **[V]**; two Chromium tabs: baseline duplicates in 5/5 runs, after the fix 0/5 **[M]** |
| Abort after request success rejects; failed open recovers | integration tests; Chromium forced-abort and `VersionError` reproduction before/after the fix | **[V]** + **[M]** (the abort was forced, not a real quota failure) |
| Crash/kill mid-save, real quota exhaustion, eviction, WebView/Windows/other browsers, multi-tab policy for competing game states | not tested | **[U]**, no crash-safety claim |
| Hash covers corruption only (not tampering) | 16F | **[D]** accepted |

## 4. Economy and settlement review
All behaviors below are covered by `settlement.test.ts` (24), `economy-rates.test.ts` (10) and `settle-kingdom.test.ts` (4) unless noted.
- **Kamalig L0 cap = 1,500** — `core/economy/rates.ts` `storageCap`; Decision 22 and SYS §4; fresh game settles; Kahoy stops at 1,500 **[V]**.
- **Decision 12:** credited = `min(elapsed, 8 h + 0.5 h × KamaligL)`; production credited only inside it; food/upkeep only inside it; growth continues in real time after it; constructions etc. are not modeled **[V]**.
- **Decision 14:** fixed 5-minute steps; remainder carried (`settleRemainderMs` in `[0, 300000)`, validated on load); exact equality across arbitrary session splits; production-then-net-consumption (p = c from Palay 0 does not starve); starvation = Palay 0 and p < c; decline `0.95^dt`, floor 50, fractional; growth blocked at Palay 0, clamped to the cap, above-cap never removed; single 0.9 modifier (`starvationCombatModifier`); backward clock → zero credit, flag, `lastSavedUtc` not lowered **[V]**.
- **Over-cap stock preserved** through settlement, save and load **[V]** (E-1).
- **Consistency with SYS:** formulas, base rates, level multiplier 1.18, +100 % bonus cap, tax `0.08 × Pop`, caps and food match SYS §4, §6, §7 as read. Two table figures remain wrong in the spec (Kamalig L5 "3,323", housing L10 "617"); formulas are used; errata pending **[D]**.
- **Documented assumptions (unchanged since the implementation report §7)** **[D]**: clamp of net Palay to the cap; tail growth uses whole 5-minute steps plus one exact partial step; step inputs use pre-step population; unbuilt buildings produce 0; bonuses are caller-supplied (default 0; 18C placeholders #6–#9 apply); `clockChangeFlag` has no clearing rule; start state has 0 troops; `starving` is stored state.
- **Not implemented, outside past authorizations:** Founders' Salvage and the tutorial 80-troop grant, Decision 15, `earn`, building construction/training timers.

## 5. Test coverage assessment
78 tests / 8 files (`smoke` 1, `architecture` 7 generated, `economy-rates` 10, `settlement` 24, `settle-kingdom` 4, `save-generations` 15, `idb-adapter` 2 stub tests, `indexeddb-persistence` 15). Integration = `src/tests/integration` (real adapter + `fake-indexeddb`); the rest are unit. Scratchpad probes and Chromium runs are **not** counted.
- Regression coverage for earlier defects: S-1, S-2, E-1, A-1, A-2 and cross-instance collision each have tests; the fixes were mutation-checked **[V]**.
- **Gaps relevant to Battle integration:** no test of `SystemClock`; save-document validation has one test with a handful of cases (no NaN/huge/negative-time cases, extra fields are returned unvalidated); production at levels other than 1 and 10 and Dangal/Pantalan inside settlement are lightly covered; split-equivalence uses fixed splits, not randomized ones; allocation-retry exhaustion untested; `idb-adapter.test.ts` stubs only test event wiring (the integration file is the faithful one); no end-to-end test of `settleKingdom` → save → load → `settleKingdom` across a real adapter beyond the over-cap test.

## 6. Battle Engine integration contracts

**Exists today (usable as is):** `EconomyState.troops` (total, incl. wounded) for food; `starvationCombatModifier(rules, state)` → 1 or 0.9 (SYS §16 `Morale`); `resolveElapsed`/`settleKingdom` (settle to "now" before reading state); `SaveGenerationStore` + `SaveDocument` v1 with migration registry; content/rules pattern (`content/*` types + values, injected into `core`); the 4-resource ledger spend (`trySpend`).

**Missing for the Battle Engine (interfaces/data, none invented here):**
1. **Troop composition per type** — the save has only a total `troops`; SYS §15 needs Bantay/Talim/Mamamana/Sagwan counts and ArmyCap `150 + 5×Pamumuno + 50×SanayanL` (not implemented). → C-3.
2. **Content tables:** troop ATK/DEF/HP (SYS §14), formations (SYS §15), enemy scaling `N(s)`, `S(s)`, mix and `EnemyCmdAttr(s) = 12 + 2.5×(s−1)` (SYS §18; stages 1–4 only per 18C); `content/troops` and `content/campaign` are empty. → C-3.
3. **Commander data:** H01 Bagwis attributes (18C fixed values) and Sugod; hero module is empty. → C-3.
4. **Seeded PRNG:** SYS §16 says "mulberry32-style" and §29 "`simulate(inputs, seed) → result`"; seed source and draw order are unspecified (18C #2). → C-1.
5. **Event log and result shapes** (round, HP pools, per-group losses, skill activations, end reason, stars inputs): described only by behavior (SYS §16, BP §12–§13); no schema. → C-2.
6. **Casualty split:** 75 % wounded / 25 % lost is documented (SYS line 307); loss rounding ("carry fractions") and whether wounded may fight are open (D-4). → C-1b.
7. **Persistence of results:** wounded counts and the 20-minute recovery timers, stage clears/stars, first-clear flags, and the `earn` path for rewards (overflow rule undefined, B-2) are not in `SaveDocument` v1; adding them needs a schema v2 with a migration. → C-4.
8. **Starting battle state:** the spec does not say whether a battle first settles economy time or reads the stored `starving` flag; recommended practice is to settle to "now" first (not a documented rule). → C-5.
Inputs/outputs of `simulate` should be defined from SYS §16 only; the pure-function signature itself (no UI/time/RNG globals) is documented in SYS §29.

## 7. Classified findings

| ID | Class | Finding | Evidence | Impact | Blocks Battle Engine? | Next action |
|---|---|---|---|---|---|---|
| A-1 | A | Layer boundaries and core purity enforced | `architecture.test.ts` | none | No | keep |
| A-2 | A | Decision 14 settlement rules incl. split determinism | `settlement.test.ts` | none | No | keep |
| A-3 | A | Decision 12 credited window | `settlement`, `settle-kingdom` tests | none | No | keep |
| A-4 | A | Kamalig L0 = 1,500 | `economy-rates`, `settlement` tests; Decision 22 | none | No | keep |
| A-5 | A | Single starvation modifier | `economy-rates.test.ts` | none | No | keep |
| A-6 | A | Backward clock | `settle-kingdom.test.ts` | none | No | keep |
| A-7 | A | Generation integrity/order/retention/recovery/unsupported-schema | `save-generations`, `indexeddb-persistence` tests | none | No | keep |
| A-8 | A | Cross-instance allocation | integration tests; Chromium two-tab **[M]** | none | No | keep |
| A-9 | A | Abort / failed-open recovery | integration tests; Chromium **[M]** | none | No | keep |
| A-10 | A | Save API and cleanup-error semantics | tests | none | No | keep |
| A-11 | A | Over-cap stock preservation | tests | none | No | keep |
| B-1 | B | `SystemClock` untested; no composition root exercises ports together | `system-clock.ts` | low | No | one small test; wire at the app phase |
| B-2 | B | Save-document validation thin | `parseSaveDocument`, 1 test | corrupt-but-hash-valid or hand-edited saves | No | add edge cases before schema v2 |
| B-3 | B | Migrations tested only with synthetic steps | `save-generations.test.ts` | schema v2 will be the first real one | No (needed for persistence of battle results) | add a real v1→v2 test with that change |
| B-4 | B | Production at levels 2–9 and Dangal/Pantalan only partially covered in settlement | tests | low | No | extend fixtures |
| B-5 | B | Split determinism uses fixed splits | `settlement.test.ts` | low | No | add a seeded randomized-split test |
| B-6 | B | Allocation-retry exhaustion (32 attempts) untested | `save-generations.ts` | low | No | one test |
| B-7 | B | Concurrent pruning across instances reasoned, not directly tested | report | low | No | optional test |
| B-8 | B | `crypto.subtle` availability in insecure contexts **[U]** | `sha256-hasher.ts` | save fails if unavailable | No (Android WebView check later) | verify at the platform phase |
| B-9 | B | Real-browser behavior is only manually checked **[M]** | scratch harness | regression risk | No | convert to a Playwright browser test if approved |
| C-1 | C | PRNG seed source/draw order; loss rounding/carry and wounded deployability (D-4) | SYS §16 lines 311, 5-step loss; 18C #2–#4; SYS line 346 "Open" | determinism/golden tests cannot be canonical | **No** for a pure engine with labeled temporary treatments (18C); **yes** for canonical golden vectors | decide or approve temporary treatments |
| C-2 | C | Event-log and result contracts undefined | SYS §16, BP §12–§13 | UI/Results coupling | No (engineering can define from SYS §16 outputs) | define in the Battle phase, no approval needed unless new fields |
| C-3 | C | Per-type troops, ArmyCap, content tables, commander data absent | `content/troops` empty, `core/heroes` empty | engine inputs | Only for integration, not for the pure engine | supply as test inputs/content in the Battle phase |
| C-4 | C | Reward `earn`/overflow (B-2), wounded persistence, campaign/stars state, save schema v2 | audit B-2; SYS §17 | Results cannot be applied | Blocks integration/Results, not the engine | later phase; decide overflow rule |
| C-5 | C | Which starvation state a battle reads | SYS §7/§16; D14A §4 | modifier correctness | No | adopt "settle first" unless you decide otherwise |
| C-6 | C | Spec errata: Kamalig L5 3,323; housing L10 617 | SYS §4, §7 | none (formulas used) | No | separate docs task |
| C-7 | C | `clockChangeFlag` lifecycle | UI line 401 | notification only | No | decide at the UI phase |
| C-8 | C | Earlier readiness document states enemy commander attributes as `12 + 2.5×stage`; SYS §18 says `(s−1)` | `PRODUCTION_READINESS_DECISION_REVIEW.md` C6 vs SYS §18 | wrong constant if copied | No | use SYS §18; correct that note in a docs task |
| C-9 | C | Starting-state tutorial grants (Founders' Salvage, 80-troop batch) unimplemented | SYS §4, §5 | fresh games lack them | No | schedule with the tutorial/Sanayan phase |
| D-1 | D | Crash safety, real quota/eviction behavior unverified; no claim made | reports | data-loss risk accepted in 16F | No | platform verification later |
| D-2 | D | Competing game states from multiple tabs: newest generation = later-allocated number | `CROSS_INSTANCE…REPORT` | state loss in multi-tab use | No | policy decision when multi-tab matters |
| D-3 | D | Economy balance values unvalidated (−5 %/h, floor 50, caps) | D14 §13.3 | none for engine | No | playtest later |
| D-4 | D | No composition root, autosave cadence, monotonic clock, forward-jump rule (SYS §27) | `main.ts` scaffold | app does not run the economy | No | later application phase |
| D-5 | D | Documented assumptions of §4 (clamp, tail growth, etc.) | implementation report §7 | tiny numeric effects | No | review at next spec alignment |
| D-6 | D | Hash is corruption detection only; client clock untrusted | 16F, D12/D14 | accepted MVP risks | No | none |
| D-7 | D | Decision 15, Sweep/allowance, missions not implemented | 18C | none for battle | No | deferred |
| D-8 | D | Android/Capacitor persistence, Windows verification not done | 16F | deferred | No | platform phase |
| — | E | **No defect found** (no implementation behavior contradicting an approved rule in the reviewed scope). The review is not exhaustive. | — | — | — | — |

## 8. Blocking issues
- **For a pure Battle Engine core: none.** The foundation does not block it.
- **For canonical (golden) battle tests:** C-1 — loss rounding and wounded deployability (D-4) and PRNG draw order; proceed only with the Decision 18C temporary treatments, labeled non-canonical, unless you decide.
- **For integration with save/Results/rewards:** C-3, C-4, C-5 and the schema v2 migration; plus reward-overflow (B-2). These are not needed to start the engine.

## 9. Recommended next authorization boundary (recommendation only)
**"Battle Engine core — pure, headless":** `content` tables for Stages 1–4 (troops SYS §14, formations SYS §15, scaling SYS §18, stars SYS §16), a pure `simulate(inputs, seed) → result` in `core/battle` with commander modifiers, counters, formations, skill hooks only as already documented (Sugod, 18C), seeded PRNG with a documented non-canonical draw order, the 75/25 casualty split with the rounding isolated in one function and the 18C temporary treatment, and engineer-defined log/result types derived only from SYS §16 outputs. Tests: SYS §16 worked examples (Stage 3 and the Stage 2 example), determinism, stars, round limit, counter cycle, formation effects, starvation modifier input. **Excluded:** UI, Results application, rewards/`earn`, wounded timers, save schema v2, army management, campaign progression. **Decisions needed beforehand:** none mandatory if 18C temporary treatments are accepted; D-4 and PRNG order only before the golden vectors are declared canonical. Suggested small prerequisite (optional, same phase): the B-2/B-5 test additions in §7.
