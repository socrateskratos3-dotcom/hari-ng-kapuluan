# Authorization I — Battle Core Implementation Audit

Audit only. No production source, test, spec or decision file was modified, and nothing was committed. Labels: **[Verified]** read in source. **[Observed]** result of a throwaway scratchpad script (not in the repo). **[Assumption]**. **[Recommendation]** (not approved).
Files inspected: `src/core/battle/{api,validate,simulate,casualties,enemy,types,index}.ts`, `src/core/index.ts`, `src/content/battle/{types,rules}.ts`, `src/tests/unit/battle.test.ts`, `src/tests/fixtures/battle.ts`, `docs/DECISION_23_BATTLE_CORE_RULES.md`, SYS §15–§18, `docs/AUTHORIZATION_H_DECISION_23_BATTLE_CORE_IMPLEMENTATION_REPORT.md`.

## 1. Executive summary
The four Decision 23 rules are implemented as specified. The casualty allocation is correct in every combination I checked. One validation defect and two lower risks should be fixed before UI integration: a prototype-key bypass in identifier checks, untyped crashes on malformed shapes, and public access to the unvalidated resolver. Wounded exclusion is assumed rather than enforced. Typecheck, 120 tests and build pass. **Recommendation: ready after specific fixes** (§10).

## 2. Decision 23 compliance matrix
| Rule | Status | Evidence |
|---|---|---|
| 23.3 total half-up 75% | **PASS** | `casualties.ts:5-7` `⌊(total×share+50)/100⌋`; tests include 22 → 17 and 53 → 40 |
| 23.3 largest remainder, tie-break | **PASS** | `casualties.ts:~20-30`: whole units first, then sort by remainder, loss count, canonical index. 35,000 combinations (shares 0, 10, 25, 50, 75, 85, 100; counts up to 9/9/9/4) had 0 violations of sum = `woundedOf(total)`, 0 ≤ wounded ≤ lost, wounded + dead = lost **[Observed]** |
| 23.2 defender, exact tie, mutual elimination | **PASS**, with the float caveat in §3 | `simulate.ts:187` `winner = pHp > eHp ? 'player' : 'enemy'`; eliminated side's `hp()` = 0. Tests: exact tie, mutual elimination, one-sided |
| 23.1 public stage-based enemy | **PARTIAL** | `api.ts:11-15` builds the enemy from the stage table, and a supplied `enemy` is ignored (tested). But `resolveBattle` is reachable from the public barrel (§5) |
| 23.4 star HP on deployed army | **PARTIAL** | Calculation is correct: `hp()` at `simulate.ts:139` is remaining pool ÷ starting deployed pool, and losses this battle reduce it. Exclusion of previously wounded troops is an assumption on the caller (§6) |

## 3. Numerical correctness
- **Exact float tie [Verified]:** `simulate.ts:187` compares two quotients with `>`. Both are `poolOf(remaining)/startPool`.
- **Misclassification risk [Observed, synthetic]:** for mathematically equal ratios built from different multiples and strengths (`n·120/(m·120)` vs `2n·120·S/(2m·120·S)`), 652 of 3,280 pairs were not bit-equal. For the same composition scaled uniformly, 0 of 48 differed. Real ties between *different* armies are rare, because identical sides compute identical floats and give an exact tie. Practical probability is low, but the impact is a wrong defender/attacker outcome when it happens.
- **Cross-runtime determinism [Assumption]:** the battle loop uses only `+ − × ÷`, `Math.floor`, `Math.min` and `Math.imul`, which ECMAScript fixes to IEEE-754 double behavior. `Math.pow` appears only in `enemy.ts:8` (`enemyTroopTotal`); `buildStageEnemy` uses the table's `enemyTroops`, so the simulation path doesn't depend on it. Cross-engine equality was not run.
- **Safer comparison [Recommendation]:** compare with a documented relative tolerance (e.g. 1e-9) or compare cross-multiplied integers. Either defines "exact tie" more precisely than Decision 23 does, so it needs a one-line product confirmation.
- **Allocation edges [Observed]:** zero losses → 0/0; full losses and small counts conserve; equal remainders resolve by loss count then order. A non-integer `woundedSharePercent` would break the integer `% 100` arithmetic **[Assumption]**. It is 75 today.
- **Conservation [Verified/Observed]:** `dead = lost − wounded` (`casualties.ts`), `lost = start − remaining` (`simulate.ts:~192`). Both hold in the tests and the exhaustive run.

## 4. Input validation
| Item | Result |
|---|---|
| NaN/Infinity: troops, attributes, level, rarityScale | Rejected (`validate.ts`) |
| Negative / fractional troops, empty army | Rejected |
| Stage, skill level 1–5, ≤ 2 lieutenants | Rejected as documented (SYS §18, §11, §15) |
| Formation / skill identifiers | **DEFECT:** the `in` operator is used (`validate.ts:48, 58, 63`). `'toString'` and `'constructor'` pass as a formation or skill id [Observed: ACCEPTED]. The simulation then reads an undefined property. Effect on results is unchecked [Assumption: NaN modifiers] |
| Malformed shapes (`player`, `lieutenants`, `passives` missing, null input) | Untyped `TypeError` [Observed], not `BattleInputError`. Types prevent this in TypeScript, but input from JSON or saves would reach it |
| Troop count 1e300 or 2^60 | Accepted [Observed] |
| Negative attribute (e.g. lakas −100000) | Accepted [Observed] |
| `rules` argument | Not validated (trusted) |
| Seed (NaN, aliasing) | Unvalidated by design (PROVISIONAL); NaN behaves as 0 [Observed] |

**Classification**
- *Specified:* stage range, skill level 1–5, lieutenant count.
- *Technical safety:* finite/integer/non-negative counts, known identifiers, typed errors for malformed shapes, safe-integer bound.
- *Needs product approval:* a maximum troop count (ArmyCap, which depends on Pamumuno and Sanayan level), attribute bounds, rarity scales, formation unlock by Kingdom Level, seed range.
- *Undocumented, not invented:* all of the above.

**`player.strength === 1`:** the source is the type comment at `types.ts:15` ("Enemy stage strength S(s)… 1 for the player") and SYS §18, which defines S(s) only for enemies. SYS §16 has no player strength term. The check is therefore a **technical consistency rule of this codebase, not a specified rule**. Rejecting other values is justified because it stops a caller from scaling the player in a way the spec doesn't define. A cleaner alternative is a public player type that has no `strength` field, with the resolver supplying 1 **[Recommendation]**.

## 5. Resolver architecture
- **[Verified]** `resolveBattle` is defined at `simulate.ts:132`. `battle/index.ts` has `export * from './simulate'`, and `core/index.ts` has `export * from './battle'`, so it is public. Along with it, `starsFor`, `commanderAttack` and the other helpers are public too.
- Production importers today: only `api.ts:4`. The architecture test enforces layer direction, not "don't use the resolver", so `application` or `ui` code could call it and skip validation and stage construction.
- **Minimal adjustment [Recommendation]:**
  1. Remove `export * from './simulate'` from `battle/index.ts` and export only `simulate` (from `api.ts`), the types and the content-facing helpers.
  2. Tests import `resolveBattle` by deep path (`core/battle/simulate`).
  3. Add an architecture-test line that only `api.ts` and tests may import `./simulate`.

  Tests keep full access and production gets none. It changes barrel exports only.

## 6. Wounded integration boundary
- **[Verified]** The public input is `{stage, player: SideSetup}`; the deployed army is `player.troops` (`types.ts`). There is no wounded field.
- The API **assumes** the caller passes only available troops. It cannot know about previously wounded troops.
- **Minimum future contract [Recommendation, not ArmyCap]:**
  1. Army Management exposes per-type *available* troops (total minus wounded), and Battle Prep builds `player.troops` from that only.
  2. After the battle, the caller applies `result.player.lost`, `wounded` and `dead` to the kingdom: dead removed, wounded moved to a wounded pool with a 20-minute recovery timestamp.
  3. Whether wounded count toward ArmyCap stays open and is not decided here.

## 7. Diff and restoration integrity
- All battle files are **untracked** (no commit baseline), so `git diff` cannot show line changes in `casualties.ts` **[Verified]**. I compared by reading it.
- `casualties.ts`: the new `woundedOf` and `splitCasualties` match the Authorization H report. `allocateByMix` is logically identical to the Authorization G text recorded in the conversation **[Assumption]**, and its tests (182 → 73/73/36 and 75 → 30/30/15) pass. The file carries the single `PROVISIONAL — NOT CANON` label at `casualties.ts:36`.
- Out-of-scope changes: none found. Tracked-file changes (`src/core/index.ts`, `.gitkeep` deletions, `package*.json`, one earlier SYS §4 line plus four Decision 23 lines in `SYSTEMS_SPECIFICATION.md`) predate this phase. `git diff --stat` reports 17 tracked files with 23 insertions and 6 deletions.
- Report vs source: no discrepancy found. The report's note that `resolveBattle` is exported and its validation list match the source.
- Stale wording: none found in `src/`. `docs/BATTLE_ENGINE_CORE_IMPLEMENTATION_REPORT.md` still describes the pre-Decision-23 behavior. It is historical.

## 8. Verification
`npm run typecheck` clean. `npm test`: 9 files, 120 tests passed. `npm run build` succeeded. No files were modified by these runs.

## 9. Defects and risks (by severity)
1. **Medium — DEFECT:** `in`-operator identifier checks accept prototype keys (`validate.ts:48, 58, 63`).
2. **Medium — risk:** `resolveBattle` is public through the barrel, so callers can bypass validation and stage construction.
3. **Low–Medium — DEFECT:** malformed shapes produce untyped `TypeError`s.
4. **Low — risk:** exact float comparison for ties.
5. **Low — risk:** wounded exclusion is a caller convention. An unbounded troop count (2^60) is accepted, and so are negative attributes. Both limits are undocumented, so they need a product decision before enforcement.
6. **Info:** `player.strength` is a technical rule, and the seed is unvalidated (PROVISIONAL).

## 10. Recommendation
**Ready after specific fixes:**
1. Replace `in` with an own-property check (`Object.hasOwn`) for formations and skill ids.
2. Make malformed shapes throw `BattleInputError`.
3. Restrict `resolveBattle` to tests and `api.ts` as in §5.
4. Decide the tie tolerance.
5. Add `Number.isSafeInteger` for troop counts (technical).

The optional steps are the `strength` field redesign and the wounded contract, which is documentation only. None of this is approved.
