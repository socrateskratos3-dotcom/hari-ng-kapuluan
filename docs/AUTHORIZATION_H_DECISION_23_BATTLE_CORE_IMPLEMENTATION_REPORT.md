# Authorization H — Decision 23 Battle Core Implementation Report

## Verification
`npm run typecheck`: clean. `npm test`: 9 files, 120 tests passed (was 100). `npm run build`: succeeded. Not committed. No spec or decision file was modified in this phase.

## 1. Files changed (this phase)
- `src/content/battle/types.ts` and `rules.ts`: `woundedSharePercent` moved from the provisional block to a top-level approved rule. `tieWinner` removed. Added `minSkillLevel` 1, `maxSkillLevel` 5 and `maxLieutenants` 2.
- `src/core/battle/casualties.ts`: new total-based allocation. `allocateByMix` is untouched.
- `src/core/battle/simulate.ts`: the old `simulate` is now the internal `resolveBattle`, with the new end rule.
- `src/core/battle/types.ts`: `BattleInput` is `{stage, player}`; new `ResolverInput`; comments updated.
- New: `src/core/battle/validate.ts`, `src/core/battle/api.ts`. `src/core/battle/index.ts` exports both.
- Tests: `src/tests/unit/battle.test.ts` (updated and extended), `src/tests/fixtures/battle.ts` (now returns `ResolverInput`).
- This report.

## 2. Implemented behavior
- **23.3 Casualties:** `woundedOf(total, share) = ⌊(total × share + 50)/100⌋`. `splitCasualties` gives each type `⌊lost × 75/100⌋`, then distributes the remaining units by largest integer remainder (`lost×75 mod 100`), ties by larger loss count, then Bantay → Talim → Mamamana → Sagwan. `dead = lost − wounded`. The old per-type rounding is removed. An exhaustive small-count test checks the total equals `woundedOf(total)` and that wounded + dead = lost.
- **23.2 Resolution:** `winner = playerHp% > enemyHp% ? player : enemy` for every ending. An eliminated side has 0%. Exact ties and mutual elimination go to the enemy, with 0 stars. There is no draw state. `reason` (`elimination` or `round_limit`) is unchanged. The comparison uses exact float equality. No tolerance was added.
- **23.1 API:** `simulate(rules, {stage, player}, seed)` validates, builds the enemy with `buildStageEnemy`, then calls `resolveBattle`. A supplied `enemy` property is ignored (tested).
- **23.4 Star HP:** the HP% basis was already the deployed army at the start of the battle (`player.troops`). The public input has no field for previously wounded troops, so they are excluded from both sides by construction. Troops lost this battle (including those that become wounded) reduce HP%. A test checks `hpPct` against the pool ratio. Other star conditions and formulas are unchanged.

## 3. API and resolver design
- `resolveBattle(rules, {stage, player, enemy}, seed)` is internal. It accepts independently configured sides, does no validation, and is used for symmetric, tie and round-limit tests. It is exported from `core/battle`, so "internal" is by convention only (no barrel separation).
- Distinction: validation is public-boundary only. The resolver has no precondition checks beyond what the caller provides. Invalid input to it can still give nonsense, as documented earlier.

## 4. Validation (`BattleInputError`, with `code` and `field`)
- Stage must be an integer in the Release 1 stage table (1–4): `INVALID_STAGE`.
- Troop counts must be finite, whole and ≥ 0: `NON_FINITE_VALUE` or `INVALID_TROOP_COUNT`. The deployed army must be non-empty: `EMPTY_ARMY`.
- Commander and lieutenant attributes must be finite.
- Skill level must be an integer 1–5 (SYS §11); `rarityScale` must be positive: `INVALID_SKILL`. NaN gives `NON_FINITE_VALUE`.
- Lieutenants ≤ 2 (SYS §15); formation known; `player.strength` must be 1; passive holder `lieutenant` needs a lieutenant; skill ids known: `INVALID_CONFIGURATION`.
- **Undocumented ranges, reported, not guessed:**
  - the maximum troop count (ArmyCap needs Pamumuno and Sanayan level, which are not battle inputs);
  - negative attribute values;
  - rarity scales other than Karaniwan 1.00;
  - formation unlocks by Kingdom Level (Sibat KL2);
  - seed range and normalization (deliberately not validated, PRNG is provisional);
  - whether an empty deployed army should be an error (my engineering requirement, not a spec rule).

## 5. Tests
Added or updated: total rounding, proposal worked examples, tie-break by remainder, loss count and order, zero and full loss, exhaustive small mixed counts, exact HP tie, mutual elimination (symmetric armies with huge commander attributes), one-sided elimination, round-limit winner, stage-built enemies, extra `enemy` ignored, each validation rejection, deployed-army HP%, determinism (the PRNG test and draw-order test still pass unchanged). Existing mechanics tests now call `resolveBattle`.

## 6. Results
Typecheck, 120 tests and build all pass.

## 7. Still provisional or open — `PROVISIONAL — NOT CANON`
PRNG algorithm, seed normalization and draw order; enemy wounded/dead reporting; Hanay as the enemy formation; largest-remainder enemy mix allocation; per-group fraction carry; HP% excluding carry; Sugod level 1; passive HP scaling; Command skills and Gamot unsupported; float-equality ties; cross-engine float reproducibility. **ArmyCap and wounded troops remain unresolved.** I did not touch them. No rules version or save-schema change was made.

## 8. Deviations and limitations
- `resolveBattle` is exported, not hidden. A caller could bypass the public checks.
- The tie comparison is exact float equality, which Decision 23 does not specify beyond "exact tie".
- Wounded exclusion in 23.4 relies on the caller passing only available troops. Nothing enforces it at the engine level, and no wounded-state integration exists yet.
- I accidentally truncated `casualties.ts` mid-edit and restored it in full. `allocateByMix` is byte-equivalent to the earlier version, and the tests pass.
- Not touched: UI, rewards, persistence, economy, heroes, campaign, specs, decisions, dependencies.
