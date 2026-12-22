# Battle Core Product Decisions Proposal

Status: proposal only. Nothing here is approved, and no source, test, spec or decision file was changed. Labels: **[Evidence]** read from a file. **[Observed]** run in a scratchpad script (not committed). **[Assumption]**. **[Recommendation]**.
Sources: `docs/SYSTEMS_SPECIFICATION.md` §15 (l.307), §16 (l.327–335), §17 (l.340–346); `docs/DECISION_18C_ARTIFACT_RELEASE_1_APPROVAL_RECORD.md` (l.11, #4 in the register, l.38); `docs/BATTLE_CORE_RULES_VALIDATION.md`; `docs/BATTLE_EVENT_AND_RESULT_SCHEMA_REVIEW.md`; `src/core/battle/{simulate,casualties,enemy,types}.ts`; `src/content/battle/rules.ts`; `src/tests/unit/battle.test.ts`; `src/tests/fixtures/battle.ts`.

## Executive summary — recommended package

| # | Question | Recommendation |
|---|---|---|
| 1 | Input ownership | **Option C (layered):** a public `simulate(rules, {stage, player}, seed)` that builds the enemy from the stage table, over an internal generic function that accepts arbitrary sides for tests. |
| 2 | Defender and ties | **Enemy is the defender in all campaign battles. One shared rule:** compare final HP% (0 for an eliminated side); the strictly higher side wins; equal goes to the defender. |
| 3 | Casualty rounding | **Total-loss half-up, then largest-remainder allocation across troop types**, with a fixed tie-break order. |
| 4 | Wounded | **Wounded are unavailable until recovered** (as in 18C, now as a rule). **Star HP% is measured only over the troops actually deployed**; wounded from earlier battles are excluded from both sides of the ratio. |

## 1. Battle input ownership

**Specified/approved:** SYS §18 defines the enemy by stage (table l.~340+, scaling). SYS §29 expects a pure `simulate(inputs, seed)`. 18C fixes Release 1 to Stages 1–4. **[Evidence]**
**Current:** `BattleInput = {stage, player, enemy}` (`types.ts:27`). The stage is only echoed (`simulate.ts:199`) and `buildStageEnemy` (`enemy.ts:20`) is optional for callers. **[Observed]** `stage: 4` with the Stage 1 enemy and `stage: 99` were both accepted (validation report §Area 4).
**Undefined:** which side owns stage-to-enemy mapping.

| Option | API simplicity | Testability | Content ownership | Validation | Inconsistency risk |
|---|---|---|---|---|---|
| A. Caller supplies enemy + stage (current) | Simple function, complex callers | Best: any enemy | Spread over callers | Needs a cross-check of stage vs enemy | High |
| B. `simulate` takes stage, builds enemy | Simple for callers | Poor if it is the only entry: tests of symmetric, weak or custom enemies (e.g. `battle.test.ts` tie and round-limit cases) would need stage content | Central | Only stage and player to validate | None for stage |
| C. Layered: public stage-based `simulate`; internal generic resolver over two `SideSetup`s | Simple for callers | Good: mechanics tests use the generic resolver, stage tests use the public one | Central (stage table in `content`) | Validate player once; enemy is trusted | None by construction |

**Recommendation: Option C.** It removes the mismatch at its source rather than detecting it, and it keeps existing mechanics tests meaningful. It does change the public signature (`stage` plus `player` replace the enemy).
**Dependencies:** none on Q2–Q4. Input validation (player side) still applies and is separate. The enemy formation (currently Hanay, PROVISIONAL) would live in the stage table.
**Proposed rule wording:** "A battle is requested by stage and player setup. The enemy configuration is derived solely from the stage table (SYS §18). The result's `stage` is the requested stage."

## 2. Defender identity and tie resolution

**Specified:** "a side at 0 troops loses; after round 10 the side with the higher remaining HP% (of starting pool) wins; tie → defender" (SYS l.327). **[Evidence]**
**Undefined:** who the defender is; both sides at 0 together.
**Current [Evidence]:** `simulate.ts:184-188`; round-10 tie and mutual elimination both go to the enemy (`rules.ts` `provisional.tieWinner`). **[Observed]** Neither occurred in 500 weak-army Stage 4 seeds or in 2000 Stage 2 seeds. Mutual elimination is possible because both sides strike in the same round.

**Alternatives**
- *Defender = enemy, one shared rule:* simplest. The player must beat the enemy outright, and a stalemate or wipe-out counts as defeat with 0 stars.
- *Defender = player:* makes wipe-outs and stalemates player wins, which is exploitable (matching a stage's troop count could farm 1★).
- *Draw state:* needs a new result value, schema, UI and reward semantics, with little benefit for a rare case.
- *Separate rules per case:* more text for the same outcome.

**Recommendation:** enemy is the defender in every campaign battle. One rule: "At battle end each side's remaining HP% is its remaining unit-HP pool divided by its starting pool (0 for a side with no troops). The side with strictly higher HP% wins. If both are equal, including both being 0, the defender wins." A one-sided elimination falls out of the same comparison, and no separate "0 troops loses" branch is needed. Equality means exactly equal after the engine's documented float comparison. **[Assumption]** whether to add a tolerance (e.g. 1e-9) is an implementation detail for the later task, and the proposal does not decide it.
**Dependencies:** a future PvP or async mode (SYS l.560 "defender uses saved army") would have to restate the defender. Stars: a loss gives 0.
**Wording:** "In campaign battles the enemy is the defender."

## 3. Casualty rounding and grouping

**Specified:** 75% of lost troops are wounded, the rest lost (§15 l.307). Examples (l.334–335): 22 lost → ≈17 wounded + 5 dead; ≈53 lost → ≈40 wounded + 13 dead. Both are stated as totals. **[Evidence]**
**Provisional:** half-up rounding and per-type application (`casualties.ts:5-19`, `simulate.ts:196`; 18C #3/#4). **[Evidence]**
**Observed [Observed]:** over 300 Stage 3 seeds, per-type totals differed from total-based totals in 178 seeds: 168 were lower, 10 higher, and 122 equal. Per-type rounding therefore systematically *under*-counts wounded when losses are spread across types.

**Alternatives**
- *A. Per-type half-up (current):* simple, per-type independent, conserved (`wounded + dead = lost`). Biased low: 1/1/1 lost → 3 wounded in this method, but 3×0.75 = 2.25. It also exceeds the exact total in some cases (3 wounded vs 2.25).
- *B. Total half-up, then largest-remainder allocation to types:* the total matches the spec's examples. Conserved. Per-type values stay within each type's lost count. Needs a fixed tie-break.
- *C. Floor wounded, dead = remainder:* conservative, but 1 lost → 0 wounded and 1 dead is harsh at small counts, and it contradicts "75%" at the boundary.

**Worked examples** (B uses ⌊(L×75+50)/100⌋ for the total, then gives the remaining units to the types with the largest fractional remainder, ties by larger lost count, then order bantay, talim, mamamana, sagwan):

| Lost B/T/M | Per-type (current) | Total | B allocation |
|---|---|---|---|
| 1/1/1 | 1/1/1 = 3 | 2 | 1/1/0 |
| 4/4/2 | 3/3/2 = 8 | 8 | 3/3/2 |
| 2/1/0 | 2/1/0 = 3 | 2 | 1/1/0 |
| 3/3/3 | 2/2/2 = 6 | 7 | 3/2/2 |
| 23/23/15 | 17/17/11 = 45 | 46 | 18/17/11 |
| 1/0/0, 5/0/0 | 1; 4 | 1; 4 | 1; 4 |

(3/3/3: total 9 × 0.75 = 6.75 → 7.) The "allocation" column above was computed by a scratchpad script; the tie-break shown there used order only, so the final wording below adds the larger-lost-count step, which changes none of these rows.

**Recommendation: B.** It follows the spec's total-based examples, is deterministic, and keeps per-type results. Its order-based tie-break favors earlier troop types slightly, and this is documented. Exact calculation:
1. `L = Σ lost_t`; `W = ⌊(L × 75 + 50) / 100⌋`.
2. `w_t = ⌊lost_t × 0.75⌋` (integer: `⌊lost_t × 3 / 4⌋`).
3. Distribute the remaining `W − Σ w_t` units one each to types with `lost_t > w_t`, ordered by larger fractional remainder, then larger `lost_t`, then fixed order.
4. `dead_t = lost_t − w_t`.

**Dependencies:** the Pagpapala +10 pp bonus (l.246) would change the percentage input only. Enemy casualties need not be split (decision: drop them from the result or keep them as "lost").
**Wording:** "Wounded troops are the total lost × 75% rounded half up, allocated across troop types in proportion to each type's losses; ties break by troop order."

## 4. Wounded deployability and star HP

**Specified:** wounded are restored after 20 minutes and "still consume food" (l.307). "Whether wounded troops may fight during recovery" is "Open (not decided)" (l.346). 18C #4 assumes they cannot deploy and calls this "not approved". **[Evidence]** The star condition is "≥ 60% of total army HP remaining" (l.327). `hpPct` today is the player's remaining pool over its *starting battle pool* (`simulate.ts:136`). **[Evidence]**

These are two separate questions.

**4a. Deployability**
- *Unavailable until recovered:* simple, and matches 18C. Casualties then have a real cost in time (20 min), army screens show available vs wounded, and Sweep ("current army", l.345) uses available troops.
- *Deployable with restrictions* (e.g. reduced stats, or limited count): needs invented numbers, a new UI and balance. Nothing in the specification supports any value. **[Assumption]** I'd reject it for Release 1.
- *Always deployable:* removes the recovery mechanic's effect and the cost of losing.
**Recommendation:** unavailable until recovered. Recovery of 20 minutes is already specified. Only the engine input changes (an army is the available troops), which matches the existing contract with no change to the battle core.

**4b. Star HP%**
- *Deployed troops only (current):* the ratio compares what you took in with what you kept. It rewards low-loss fights and needs no knowledge of wounded.
- *Total army including wounded at home:* a stricter and murkier measure, and it makes a star depend on earlier battles.
- *Total including this battle's wounded as survivors:* makes ★★ and ★★★ easy, which weakens the 60% threshold.
**Recommendation:** HP% is remaining unit-HP of the deployed army divided by its starting deployed pool. Wounded troops from earlier battles are excluded from both sides, and troops wounded in this battle count as lost. This matches the §16 worked examples (the player's pool is the starting army).
**Dependencies:** ArmyCap (l.297) and whether it includes wounded are not specified (GAP, outside these four questions). Wounded recovery timers need persistence (Authorization excluded so far).
**Wording:** "Wounded troops cannot be deployed until restored. Remaining-army HP% for stars is computed over the deployed army only."

## Dependencies and order
1. Decisions 2 and 3 are independent of each other and of the API change. They alter `winner` and wounded outputs only.
2. Decision 1 changes the public signature and the tests. It precedes UI integration, because the Results screen reads `stage` from the result.
3. Decision 4a affects the army-management and persistence layers, which are outside the battle core. 4b needs no engine change (it is current behavior).
**Suggested implementation order after approval:** casualties rule (Q3) → tie rule (Q2) → input ownership and validation (Q1) → rules version and golden-seed test (from the validation report) → UI integration.

## Remaining provisional rules not covered here
PRNG algorithm, draw order and roll range (18C #2); enemy formation Hanay; largest-remainder enemy troop mix allocation; per-group fraction carry; HP% excluding carry; Sugod level 1; passive HP scaling unit HP; Command skills and Gamot unsupported; float equality for ties; cross-engine float reproducibility; seed validation; enemy wounded/dead fields; ArmyCap vs wounded.
