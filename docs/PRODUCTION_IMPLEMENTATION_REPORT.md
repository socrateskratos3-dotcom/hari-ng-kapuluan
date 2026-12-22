# Production Implementation Report — Phase A (Foundation) and Phase B (Core Economy & Settlement)

**Authority:** Authorization C, limited to Phase A and Phase B (user message of this session). Decisions 1–16 and all specifications are unmodified. No battle, hero, army, campaign, mission or UI work was started. D-2 to D-5 remain open and untouched.
`SYS` = `SYSTEMS_SPECIFICATION.md`; `D12/D13/D14/D14A` = Decision documents; `16F` = Decision 16F.

## 1. Plan (executed)
Inspect scaffold + specs → Phase A (ports, persistence, clock, migrations, boundary test) → typecheck/test/build → Phase B (economy rates, settlement, application use case) → deterministic tests → verification → review. The Decision 17 scaffold (Vite 8.4.4, TypeScript 7.1.2, Vitest 5.1.2, strict + `noUncheckedIndexedAccess`) was kept; **no dependency was added or changed.**

## 2. Files
**Created (`src/`):**
- `content/economy/types.ts`, `rules.ts` — typed data constants (SYS §4–§7, D14 §13), no logic.
- `core/time/time.ts` — `resolveElapsed` (backward clock rule).
- `core/economy/types.ts`, `rates.ts`, `initial.ts` — state, production/consumption/cap formulas, `trySpend`, starvation modifier.
- `core/settlement/settle.ts` — the single `settle()` routine.
- `core/index.ts` — barrel export (modified; boundary comment kept).
- `application/ports.ts` (`Clock`, `BlobStore`, `Hasher`), `application/save-document.ts`, `application/commands/settle-kingdom.ts`.
- `infrastructure/clock/system-clock.ts`, `infrastructure/migrations/migrate.ts`, `infrastructure/persistence/{save-generations,sha256-hasher,memory-blob-store}.ts`.
- `platform/web/indexeddb-blob-store.ts`.
- Tests: `tests/fixtures/economy.ts`, `tests/unit/{economy-rates,settlement,settle-kingdom,save-generations,architecture}.test.ts`.
**Removed:** `.gitkeep` files only in directories that now contain files. **Not touched:** `ui/`, `main.ts`, docs other than this report.

## 3. Architecture and responsibilities
- **core** (pure): no DOM/storage/`Date`/`Math.random`/`crypto`; imports `content` as `import type` only; rules are passed in as an `EconomyRules` argument. Time is integer milliseconds supplied by callers.
- **application**: ports; `settleKingdom` (computes elapsed/credited time, applies the backward-clock rule, calls core); save document + strict validation.
- **infrastructure**: `SaveGenerationStore` (generic, injected `validate`/migrations), SHA-256 via WebCrypto, system clock, ordered migrations.
- **platform/web**: IndexedDB `BlobStore`.
- **Boundary enforcement:** `architecture.test.ts` checks per-layer allowed imports (CLAUDE.md), bare-import ban in core/application/content, type-only content imports from core, and banned globals in core. Mutation-checked: a temporary core file importing `application` and calling `Date.now()` made it fail (then removed).

## 4. Phase A — persistence behaviour (16F item 4)
Per generation: envelope `{format, generation, schemaVersion, sha256, payload}`; hash covers the exact payload text. A save always writes a **new** key (never overwrites), read-back verifies it, then prunes: **latest valid + 3 previous valid** kept; older removed; the newest valid is never deleted. Load: newest valid generation wins (corrupt ones skipped); nothing valid → `recovery_required` (no silent reset); `schemaVersion` newer than supported → `unsupported_version`, files kept (SYS §27); ordered migrations. Hash = corruption detection only. No atomicity beyond the `BlobStore`'s is claimed.

## 5. Phase B — implemented behaviour (all citations are to approved text)
| Rule | Implementation |
|---|---|
| Fixed 5-minute steps, one routine online/offline (D14 §13.1 A) | `settle()`; `economySteps = floor((remainder + credited)/300000)` |
| Remainder carry, split independence (A, F) | `remainderMs` in `[0, stepMs)`, persisted as `settleRemainderMs`; tested: arbitrary splits give **exactly equal** states |
| Production first, then consumption as net (B) | Non-Palay resources: production then cap; Palay: `clamp(P + (p−c)·dt, 0, cap)` |
| Starvation = Palay 0 **and** p < c, ends when Palay > 0 (B; D14A §6) | evaluated on the step's net result, `epsilon 1e-6` (D14A §6) |
| Decline `Pop × 0.95^dt_h`, fractional, floor 50 (C) | exact exponent per step; population already below the floor is not raised |
| Growth `+max(1, 3%·Pop)/h`, blocked at Palay 0, clamped to cap, above-cap never removed (D) | as specified; growth only when `Pop < cap` |
| Single starvation combat modifier 0.9, never 0.81 (E) | `starvationCombatModifier` |
| Credited offline duration `min(elapsed, 8 h + 0.5 h × KamaligL)` (D12 §13.1 1) | `offlineCapMs`, `settleKingdom` |
| Food/upkeep only inside credited window; production stops after it; growth continues in real time (D12 §13.1 2–6) | tail handled by growth-only steps; tested |
| Backward clock: zero credit, flag, `lastSavedUtc` never lowered (G; SYS §27) | `resolveElapsed`, `settleKingdom` |
| Production formulas, level multiplier 1.18, bonus cap +100%, Tahanan tax, storage/Dangal caps, housing, food (SYS §4, §6, §7) | `core/economy/rates.ts` |
| Atomic spend validation (SYS §27) | `trySpend` |

## 6. Tests and verification (exact)
- `npm run typecheck` → passed (no errors).
- `npm test` → **6 files, 50 tests, all passed** (Node v22.23.5 on Linux).
- `npm run build` → passed (`tsc --noEmit` + `vite build`, built successfully).
- **Chromium (Playwright, Linux) smoke of the IndexedDB adapter:** the adapter + `SaveGenerationStore` were bundled in a scratch directory (not in the repo) and run in Chromium: 6 saves → 4 keys retained, load returned generation 6. This verifies **only** Chromium on Linux. **Not verified:** Windows, Android/WebView, Safari/Firefox, low-end devices, storage eviction, crash/kill during a save.
- Tests cover: step counts, remainder, split equivalence (several splits incl. 1 ms and sub-step splits, two scenarios), determinism, net-order case (p = c from Palay 0), starvation decline, floor 50, growth/cap/above-cap, recovery, credited window vs real time, overflow loss, Kamalig-L0 refusal, backward clock, validation of inputs and saves, generations (rotation, corruption fallback, recovery mode, never-overwrite, newer-version refusal, migrations), SHA-256 known vector.

## 7. Assumptions made (technical; all isolated and testable — please review)
1. **Cap vs net:** Palay `P' = min(cap, max(0, P + (p−c)·dt))` — SYS §4 ("production stops at cap") and D14 (net amount) do not state how the two combine.
2. **Tail growth granularity:** after the credited window, real-time growth uses whole 5-minute steps plus one exact partial step, and does not use the remainder field (D14 §13.1 fixes the window only). The carried remainder (economy time) is applied by the next settlement.
3. Step inputs (consumption, tax) use the **pre-step** population.
4. Buildings under level 0 produce 0 (unbuilt). Building levels, troops, and bonuses are **constant within one `settle` call** (construction/training completions are real-time systems outside this phase).
5. Bonuses (A, F, R, D) are caller-supplied totals, default 0; core decides none (18C placeholders #6/#7 untouched).
6. `clockChangeFlag` is set on a backward clock; **no rule for clearing it exists**, so nothing clears it.
7. Starting state = SYS §4/§5 values, `troops = 0` (the tutorial 80-troop batch is not implemented).
8. `starving` is stored state evaluated by the last step (D14A §4 "state-based").

## 8. Blockers and unresolved items (not guessed)
- **B-1 Kamalig L0 storage cap is undefined** (SYS §4; 18C placeholder #8). The initial game state has Kamalig L0, so `settle()` throws `UndefinedRuleError` until Kamalig is built. A product/spec decision on the L0 cap is needed before the game can settle from a fresh start.
- **B-2** Reward/earn overflow rule for non-production credits is unspecified, so `earn` was not implemented (only `trySpend`).
- **Spec observations (not contradictions; formula used):** SYS §4 states Kamalig bonus "L5 3,323" but `1000×1.35⁴ = 3,321.5`; SYS §7 states housing "L10 617" but formula gives 618.99. No rule was changed.
- Decision 15: nothing implemented. Settlement needs no mission state; the daily index requires trusted time (no server in MVP) and was out of scope.

## 9. Left outside this authorization / not done
Battle engine and contracts; heroes; army/training/ArmyCap; Campaign/Prep/Battle/Results UI; Sweep/allowance; missions; Founders' Salvage (triggered by a Sanayan build event); building construction timers; the 30 s autosave scheduler, monotonic in-session clock and the "forward jump > 10 min" rule (SYS §27) — these need the runtime loop; composition root/UI wiring; Android persistence; PRNG draw order. `main.ts` and `ui/` unchanged.

## 10. Architecture review
No layer violations (enforced by test). No prototype code was reused. No new dependency. Only undocumented-rule decisions are those in §7, each isolated to one function (`economyStep`, `growthOnlyStep`, `settleKingdom`).
