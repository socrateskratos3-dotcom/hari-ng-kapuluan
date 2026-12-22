# Battle Core Rules Validation

Status: investigation and documentation only. No source, test, spec or decision file was changed. No recommendation here is approved.
Evidence labels: **[V]** verified by reading code. **[E]** observed by running throwaway scripts in the scratchpad (outside the repo, not committed). **[R]** recommendation or assumption.
Classes: SPECIFIED, PROVISIONAL, TECHNICAL, GAP.
Files inspected: `src/core/battle/{simulate,casualties,prng,enemy,types}.ts`, `src/content/battle/rules.ts`, `src/tests/unit/battle.test.ts`, `docs/SYSTEMS_SPECIFICATION.md` (§15 l.307, §16 l.327–335, §17 l.346), `docs/DECISION_18C_ARTIFACT_RELEASE_1_APPROVAL_RECORD.md` (l.11, 25, 38), the two battle docs.

## 1. Executive summary

- **Casualties:** the 75% wounded share is SPECIFIED. The rounding, and applying it per troop type, are PROVISIONAL. Applying it per type differs from applying it to the total in 178 of 300 sampled battles [E]. The spec's examples are stated in totals. Whether wounded troops can fight is an open GAP (SYS l.346).
- **Determinism:** the same rules, input and seed reproduce results [V][E]. Nothing records which draw order or algorithm produced a result, so any later change to either silently changes every outcome.
- **Ties:** "tie → defender" is SPECIFIED. Who the defender is, and what happens when both sides reach 0 together, is a GAP. The implementation sends both to the enemy (PROVISIONAL).
- **Input integrity:** `BattleResult.stage` can disagree with the enemy actually supplied, because nothing checks it [E]. Several other inputs (negative, fractional or NaN values) also produce silently wrong results [E].
- **Recommendation:** make four small product decisions (§5), then add input validation and a golden-seed regression test before any UI depends on the engine.

## 2. Findings

### Area 1 — Casualties

**Current behavior [V]**
- `src/core/battle/casualties.ts:5-7`: `woundedOf(lost, share) = ⌊(lost × share + 50) / 100⌋`, half-up on integers.
- `casualties.ts:10-19`: `splitCasualties` applies it per troop type. `dead = lost − wounded`.
- `simulate.ts:196`: called with `rules.provisional.woundedSharePercent` (75).
- `lost[t] = start[t] − remaining[t]` (`simulate.ts:~190-195`), so conservation holds by construction.
- Losses are whole numbers per group: `Math.min(n[t], Math.floor(carry/unit + 1e-9))` at `simulate.ts:107`, with fractional damage carried between rounds.

| Finding | Class |
|---|---|
| 75% of lost troops become wounded, the rest lost (SYS §15, l.307) | SPECIFIED |
| Wounded share +10 pp from the Babaylan *Pagpapala* skill (l.246) | SPECIFIED, not implemented (out of scope) |
| Rounding rule (half-up) | PROVISIONAL (18C placeholders #3/#4) |
| Per-type vs total application | PROVISIONAL / GAP |
| Wounded recovery after 20 min | SPECIFIED, excluded from this phase |
| Whether wounded may fight | GAP (SYS l.346 "Open (not decided)"); 18C #4 assumes they cannot deploy, flagged as not approved |
| Enemy casualties split into wounded/dead | TECHNICAL: computed but meaningless (the enemy has no wounded system) |

**Edge cases [E]**
- `woundedOf(0..8) = 0,1,2,2,3,4,5,5,6`. Zero losses give zero wounded and zero dead. Full losses conserve counts.
- For small counts, rounding favors wounded: 1 lost → 1 wounded, 0 dead. Rounding differs by grouping. In a Stage 3 sample, per-type wounded totals differed from total-based wounded in 178 of 300 seeds (300 seeds is a sample, not the whole space).
- The spec examples (l.334–335: 22 lost → ≈17 wounded, 5 dead; 53 lost → ≈40 wounded, 13 dead) are consistent with rounding on the total, and both examples are "≈". They do not fix per-type behavior.
- Conservation `remaining + lost = start` and `wounded + dead = lost` are tested (`battle.test.ts`, "troops are conserved").
- Fractional or negative start counts are not rejected (see Area 4).

**Minimum product decisions before canon:** (a) rounding mode (half-up, floor or ceil of wounded); (b) per-type vs total rounding; (c) whether wounded can fight during recovery and whether they count for stars' "total army HP"; (d) whether the enemy gets any split.

### Area 2 — Determinism

**Algorithm [V]** (`src/core/battle/prng.ts`): mulberry32. State `a = seed >>> 0`. Each `next()` does `a = (a + 0x6D2B79F5) >>> 0`, applies the standard mulberry32 mixing with `Math.imul`, and returns `(t ^ t>>>14)>>>0 / 2^32`, a value in [0,1).

**Seed handling [E]**
- The seed is truncated by `>>> 0`.
- 0, NaN and 2^32 all give the same stream.
- 1.5 equals 1, and 2^32+1 equals 1.
- −1 is a distinct stream (it wraps to 4294967295).
- So distinct seeds can alias, and there is no seed validation.

**Draw order [V]** (`simulate.ts:149-150`):
1. Per round, draw 1 is the player roll and draw 2 is the enemy roll.
2. Both are always drawn, and roll = 0.95 + 0.10 × draw.
3. No other randomness exists. The loop breaks after round `r` on elimination (`simulate.ts:178`), so the number of draws is 2 × rounds.
4. Skills, targeting and damage splits draw nothing.

**Reproducibility:** same rules, input and seed produce a deep-equal result. This is tested (`battle.test.ts` "same seed gives identical results") and the PRNG test checks the draw order. Floating-point results are deterministic within one engine. Cross-engine equality was not tested [GAP].

**Risk (TECHNICAL):** adding a draw, reordering the two draws, or changing the roll range changes every outcome for existing seeds. `schemaVersion` describes the shape, not the rules. A stored seed therefore does not identify a battle without the engine rules version.

**Minimal approach [R, not implemented]:**
1. Add a `rulesVersion` (or engine version) string to the result and to anything that stores a seed.
2. Add a golden-seed test with fixed inputs and a few asserted outcomes, so a draw-order change fails loudly.
3. Store inputs and seed, not just results, for any replay.
4. Validate the seed as a finite integer in the uint32 range.

### Area 3 — Tie resolution

**Implementation [V]** (`simulate.ts:184-188`):
- On elimination (`reason = 'elimination'`): `winner = enemy has 0 and player has >0 ? 'player' : 'enemy'`.
- After round 10: `pHp > eHp → player`, else `rules.provisional.tieWinner` (`'enemy'`).

**When it applies [V][E]:**
1. Both sides reach 0 troops in the same round. Resolution is simultaneous, so this is theoretically reachable, though 0 of 2000 sampled Stage 2 seeds hit it [E].
2. Exactly equal HP% at round 10. It needs exactly equal floating-point values. Practically it occurs only with symmetric armies (the test at `battle.test.ts:~71`), and none of 500 weak-army Stage 4 seeds even reached round 10 [E].
3. Degenerate input: both sides empty gives enemy, 1 round [E].

**Against the spec:**
- "tie → defender" is SPECIFIED (SYS l.327), but it applies to the round-10 HP% comparison.
- It does not say who the defender is. A player attacking an enemy camp suggests the enemy is the defender, but the spec's "Enemy return" example (l.334) and the PvP candidate (l.560) are ambiguous. GAP.
- "A side at 0 troops loses" gives no answer when both are at 0. GAP.

**Consequences of alternatives [R]:**
- *Enemy wins ties (current):* conservative. The player cannot farm 1★ from draws and mutual wipe-outs are defeats, so exploiting a tie is impossible. Rare and mostly irrelevant in play.
- *Player wins ties:* friendlier, but exploitable by deliberately matching armies.
- *Draw outcome (no winner, no stars):* needs a new result state, which touches the schema and UI.
- *Tie on a mutual wipe-out → defeat, tie at round 10 → defender:* splits the rule in two (this is effectively the current behavior).

**Recommendation [R, not a choice]:** keep "enemy as defender" for both cases and record it as a decision, so the spec's "defender" is defined for Release 1. It requires no schema change.

### Area 4 — Input consistency

**Stage vs enemy [V][E]:**
- `BattleResult.stage` is copied from `input.stage` (`simulate.ts:199`). Nothing compares it to the enemy.
- A run with `stage: 4` and `buildStageEnemy(rules, 1)` returned `stage: 4` with a 75-troop enemy. `stage: 99` was accepted too. TECHNICAL.
- `buildStageEnemy` throws for stages outside 1–4 (`enemy.ts:22`), but only when called. Hand-built enemies bypass it.

**Other mismatches and bad inputs [E]:**
- Negative start counts (`bantay: −5`): accepted. The side was reported with 0 remaining and lost.
- Fractional counts (10.5): `lost.bantay = 10.5`, a non-integer casualty count.
- `strength: NaN`: silently produced a defeat with `hpPct` 0.
- Skill level below 1: Sugod level −9 gave a negative effect (−0.15) instead of an error.
- Both sides empty: valid output, enemy wins, 0 stars.
- Unsupported skills (`gamot`-type) are not in the types, so they are rejected at compile time only.
- Player with a lieutenant in `lieutenants` but `commander` mismatched to the class skill, `formation` with an unavailable Kingdom Level, troops above ArmyCap, or tier-2 stats: no validation of any of these. The engine does not know the ArmyCap (SYS §15) and ArmyCap is not part of its input.
- `rules.stages` vs `strength` vs `troops` vs `commander` attributes in an enemy `SideSetup` can all disagree, since the enemy is just a `SideSetup`.

**Recommended validation [R, not implemented]:**
1. A `validateBattleInput` that returns typed errors, and no thrown exceptions inside `simulate`.
2. Checks: finite integer troop counts ≥ 0; total troops > 0 per side; uint32 seed; skill level ≥ 1 and rarityScale > 0; strength finite and > 0; stage ∈ Release 1 stages.
3. Stage consistency: if the enemy is stage-built, compare troops, strength and commander attributes with the stage table; or change the API so `simulate` takes the stage and builds the enemy itself (a product/API decision).
4. Tests: one per rejection, plus a "stage 4 with stage 1 enemy" test, a seed-aliasing test, and a golden-seed regression.

## 3. Conflicts and gaps against approved decisions
- No conflict with approved text was found. The implementation follows SYS §15–§16 where they are specific.
- Gaps: defender identity, mutual elimination, wounded deployability, whether wounded count in the "total army HP" star condition, rounding mode and grouping, cross-engine float reproducibility.

## 4. Minimum product decisions required
1. Defender identity, and tie behavior for both a round-10 tie and a mutual wipe-out.
2. Casualty rounding mode, and per-type vs total grouping.
3. Wounded deployability, and whether wounded count in the star HP% condition.
4. Whether `simulate` accepts a stage and builds the enemy (API shape), or the input stays free-form with validation.

(PRNG algorithm and draw order are 18C placeholder #2. They can stay provisional, but they should be approved or versioned before saved replays exist.)

## 5. Recommended order [R]
1. Decide items 1–4 above.
2. Add input validation and its tests (smallest change, no gameplay effect).
3. Add `rulesVersion` and a golden-seed test.
4. Only then authorize UI integration.

## 6. Still provisional (unchanged)
PRNG algorithm and draw order; roll range handling; wounded rounding and per-type grouping; tie → enemy, including mutual elimination; enemy formation Hanay; Sugod level 1; largest-remainder mix allocation; per-group fraction carry; HP% excluding carry; wounded deployability; passive HP scaling unit HP; no handling of Command skills and Gamot.
