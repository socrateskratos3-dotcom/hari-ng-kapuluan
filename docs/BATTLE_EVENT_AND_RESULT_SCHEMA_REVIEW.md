# Battle Event and Result Schema — Review and Proposal

Status: investigation only. No production source, tests or specs were changed. Sources inspected: `docs/BATTLE_ENGINE_CORE_IMPLEMENTATION_REPORT.md`, `src/core/battle/{types,simulate,casualties,enemy,prng,troops}.ts`, `src/content/battle/{types,rules}.ts`, `src/content/heroes/bagwis.ts`, `src/tests/unit/battle.test.ts`, `src/tests/fixtures/battle.ts`, `docs/SYSTEMS_SPECIFICATION.md` §9, §11, §14–§18 (§16 in particular).

## A. Current schema (verbatim from `src/core/battle/types.ts`)

```ts
type Side = 'player' | 'enemy';
type TroopType = 'bantay' | 'talim' | 'mamamana' | 'sagwan';
type TroopCounts = Readonly<Record<TroopType, number>>;
type EndReason = 'elimination' | 'round_limit';

interface SkillSetup { level: number; rarityScale: number }
interface ActiveSetup extends SkillSetup { id: 'sugod'|'daluyong'|'hasik'|'tuso' }
interface PassiveSetup extends SkillSetup { id: 'tapang'|'bihasa'|'panalangin'|'matibay'|'mapanuri'; holder: 'commander'|'lieutenant' }

interface SideSetup {
  troops: TroopCounts;
  commander: Attributes;            // {lakas, tatag, liksi, talino, pamumuno}
  lieutenants: readonly Attributes[];
  formation: 'hanay'|'pader'|'sibat';
  strength: number;                 // enemy S(s); 1 for player
  starving: boolean;
  active?: ActiveSetup;
  passives: readonly PassiveSetup[];
}
interface BattleInput { player: SideSetup; enemy: SideSetup }
// simulate(rules: BattleRules, input: BattleInput, seed: number): BattleResult

interface SideSnapshot { troops: TroopCounts; hpPct: number }

type BattleEvent =
 | { type:'battle_start'; player: SideSnapshot; enemy: SideSnapshot }
 | { type:'round_start'; round:number; playerRoll:number; enemyRoll:number }
 | { type:'skill'; round:number; side:Side; skill:ActiveSkillId; effect:number }
 | { type:'attack'; round:number; side:Side /*attacker*/; damage:number;
     losses:TroopCounts /*suffered by the other side*/; targetRemaining:TroopCounts; targetHpPct:number }
 | { type:'round_end'; round:number; player:SideSnapshot; enemy:SideSnapshot }
 | { type:'battle_end'; winner:Side; reason:EndReason; rounds:number; stars:number };

interface SideResult {
  startTroops: TroopCounts; remainingTroops: TroopCounts;
  lost: TroopCounts; wounded: TroopCounts; dead: TroopCounts;   // lost = wounded + dead per type
  hpPct: number;
}
interface BattleResult {
  winner: Side; reason: EndReason; rounds: number; stars: 0|1|2|3;
  player: SideResult; enemy: SideResult; events: readonly BattleEvent[];
}
```

Victory, defeat and stars are `winner` (`'player'` is victory), `reason`, and `stars`. Stars come from `starsFor`: 0 on defeat; 3 if win, `hpPct ≥ 0.6` and `rounds ≤ 6`; 2 if win and `hpPct ≥ 0.6`; else 1. `hpPct` is the player's remaining unit-HP pool over its starting pool, which excludes fractional carry.

Notes on the actual implementation:
- `battle_end.stars` is typed `number`, while `BattleResult.stars` is `0|1|2|3`.
- The enemy's `wounded` and `dead` are computed by the same split, but the enemy has no wounded system.
- The attack event is emitted for both sides in every round, including the round that ends the battle.

## B. Example logs (real `simulate` output, not fabricated)

Both come from a throwaway script (scratchpad, not in the repo) calling `simulate(BATTLE_RULES, …, seed 42)`. Player: Bagwis (12/12/8/8/8), Hanay, Sugod L1, no lieutenants or passives. Enemy: `buildStageEnemy(rules, 3)`, i.e. 73/73/36. Numeric values are rounded to 4 decimals for display only. The stage and the player troop counts are my scenario choices (illustrative inputs). The outputs are real.

### B1. Successful battle: 150/150/100 player troops, seed 42

Result: winner player, `elimination`, 5 rounds, 3★. Player remaining 127/127/85, lost 23/23/15, wounded 17/17/11, dead 6/6/4, hpPct 0.8473. Enemy remaining 0.

Execution order (rounds 3–4 follow the same four-event pattern; their values are in the log output but omitted here):
1. `battle_start`: player 150/150/100 hp 1; enemy 73/73/36 hp 1.
2. `round_start` r1: playerRoll 1.0101, enemyRoll 0.9948.
3. `attack` r1 player: damage 4191.2071, losses 15/15/7/0, targetRemaining 58/58/29, targetHpPct 0.7961.
4. `attack` r1 enemy: damage 2146.1804, losses 8/8/5/0, targetRemaining 142/142/95, targetHpPct 0.9473.
5. `round_end` r1: player 142/142/95 hp 0.9473; enemy 58/58/29 hp 0.7961.
6. `round_start` r2: 1.0352 / 1.017.
7. `skill` r2 player sugod effect 0.3.
8. `attack` r2 player: damage 5293.5028, losses 20/20/10, targetHpPct 0.5216.
9. `attack` r2 enemy: damage 1748.1147, losses 7/7/5, targetHpPct 0.9.
10. `round_end` r2.
11. Rounds 3–4 follow the same four-event pattern: `round_start`, 2×`attack`, `round_end`.
12. `round_start` r5: 1.0365 / 0.9972.
13. `attack` r5 player: damage 3678.9797, losses 12/12/6, targetRemaining 0/0/0, targetHpPct 0.
14. `attack` r5 enemy: damage 354.7194, losses 1/1/1, targetRemaining 127/127/85, targetHpPct 0.8473. The enemy still strikes in the same round, because resolution is simultaneous.
15. `round_end` r5.
16. `battle_end`: winner player, elimination, rounds 5, stars 3.

### B2. Defeated battle: 40/30/20 player troops, seed 42

Result: winner enemy, `elimination`, 5 rounds, 0★. Player remaining 0, lost 40/30/20, wounded 30/23/15, dead 10/7/5, hpPct 0. Enemy remaining 63/63/31, hpPct 0.8627.

Execution order: `battle_start`; then for rounds 1–5 `round_start`, optional `skill` (round 2 only), `attack` (player), `attack` (enemy), `round_end`; then `battle_end`.
- r1: player damage 920.9687, enemy damage 2111.4084.
- r5: player damage 107.647, enemy damage 1870.8718, enemy `targetRemaining` 0/0/0.
- `battle_end`: winner enemy, elimination, rounds 5, stars 0.

Not demonstrated: a `round_limit` ending. It is covered only by a test using symmetric armies with `damageRoll` fixed at 1. Loser `hpPct` is 0 and winner values are as shown, so no illustrative values are used above.

## C. Result completeness for a Results screen

| Needed | In `BattleResult`? |
|---|---|
| Victory or defeat | Yes (`winner`) |
| Stars | Yes |
| Rounds completed | Yes |
| Final army condition | Yes (`player.hpPct`, `remainingTroops`) |
| Per-type survivors | Yes |
| Wounded, permanently lost | Yes (PROVISIONAL split) |
| Battle stage | **No.** The result does not echo stage, seed or input. |
| Enemy defeated count | Yes (`enemy.lost`) |
| Rewards, first-clear, wounded recovery time | **Outside the schema.** The spec and exclusions put them in other systems (SYS §17; 20 min in §15). |
| Schema version | **No** |

The result is self-sufficient for a Results screen except for stage and seed identity. The caller knows the stage, but the result isn't self-describing. Whether the screen should show the stage name from the result or from the caller is a decision for you.

## D. Source classification

| Field | Class | Reference |
|---|---|---|
| `winner`, `reason: elimination` | SPECIFIED | SYS §16 End ("a side at 0 troops loses") |
| `reason: round_limit`, `rounds ≤ 10` | SPECIFIED | SYS §16 (max 10 rounds; higher HP% wins) |
| Tie → enemy | PROVISIONAL | SYS §16 says the defender; who is the defender is not specified |
| Same-round double elimination → enemy | PROVISIONAL | Not specified |
| `stars` | SPECIFIED | SYS §16 stars (★, ★★ ≥60% HP, ★★★ all three within 6 rounds) |
| `hpPct` (unit-HP pool, carry excluded) | DERIVED / PROVISIONAL | SYS §16 "HP%"; the carry exclusion is mine |
| `startTroops`, `remainingTroops`, `lost` | DERIVED | SYS §16 steps 4–5 |
| `wounded`, `dead` | PROVISIONAL | SYS §15 (75% wounded); the rounding is an 18C placeholder (#3/#4) |
| `damage` (float), `losses` | DERIVED | SYS §16 steps 1–5 |
| `targetRemaining`, `targetHpPct`, snapshots | DERIVED | SYS §16 |
| `playerRoll`, `enemyRoll` | PROVISIONAL | Rand range in §16; the draw order is 18C placeholder #2 |
| `skill` event (`effect`) | SPECIFIED + PROVISIONAL | SYS §11; Sugod L1 comes from 18C |
| `side` on `attack` | DERIVED | Needed to attribute the strike |
| `SideSetup.strength`, `starving` | SPECIFIED | SYS §18 S(s); §16 Morale / Decision 14 |
| `SideSetup.formation` for the enemy | PROVISIONAL | Hanay assumed |
| Event ordering | DERIVED | §16 "simultaneous" |
| Stage, seed, schema version, event ids, per-skill target info | UNSUPPORTED / PROPOSED | See §F |
| Wounded recovery timer, rewards | UNSUPPORTED | Excluded by Authorization G |

## E. Renderer contract

A renderer can consume, without recomputing:
- **Damage:** `attack.damage` per side per round. It is an unrounded float, so display rounding is a presentation decision.
- **HP changes:** `targetHpPct` and `round_end` snapshots.
- **Casualties:** `attack.losses` per type per round, plus `result.*.lost`, `wounded` and `dead`.
- **Survivors:** `targetRemaining` and `round_end.troops`.
- **Victory, defeat and stars:** `battle_end` and the result.

Gaps that would force reconstruction:
1. **`attack` does not say which skill modifiers were active**, so a UI cannot label a damage spike as Sugod unless it correlates the `skill` event with the same round. This is a minor correlation, not a recalculation.
2. **Hasik-style multi-round effects have a single `skill` event** and no expiry event. The renderer would need the skill definitions. Release 1 only uses Sugod (one round), so this does not bite yet.
3. **Round-limit HP comparison is not explicit in the log**: `battle_end` has `reason` but no HP% of both sides. They are available from the last `round_end`, so no recalculation is needed.
4. **No damage-per-group breakdown** (per attacker troop type). A renderer wanting "Talim dealt X" would have to calculate it. SYS does not require this.
5. **No carry value**, so exact partial-HP bars within a group cannot be drawn. A group bar can only show whole troops.

Nothing in the current events forces the renderer to run counter, formation or casualty logic.

## F. Determinism and versioning

- **Ordering:** fixed per round: `round_start`, optional `skill` (player then enemy), `attack` player, `attack` enemy, `round_end`. Events end with `battle_end`. Array position is a de facto sequence, but there is no explicit sequence number or id.
- **Reproducibility:** identical rules, input and seed give an identical result and event log (tested with `toEqual`). The event log holds floats from IEEE arithmetic. This is deterministic on the same engine, and cross-engine behavior was not tested.
- **Provisional leakage:** yes.
  - `playerRoll` and `enemyRoll` expose the PRNG draw order.
  - `wounded` and `dead` expose the casualty rounding.
  - The tie → enemy rule affects `winner`.

  A UI should not treat these as canon. Note that `rules.provisional` is the only place they are labeled in code; the public types carry no marking.
- **Schema version:** recommended. Save data and replays that outlive a code change would otherwise be ambiguous. This is a PROPOSED field.

Smallest practical contract: keep the current types, and add the fields listed below.

## Recommendation: **Approve with changes**

The schema is sufficient for the renderer and Results needs listed in §C and §E, and nothing blocks it.

### Required changes (exact)
1. Add `schemaVersion: 1` to `BattleResult` (PROPOSED).
2. Add `stage` (number) to `BattleInput`/`BattleResult` so the result is self-describing (PROPOSED). Alternatively keep it at the caller; your decision.
3. Change `battle_end.stars` to the `0|1|2|3` type.
4. Mark in the type documentation, and in the contract wording, that `playerRoll`, `enemyRoll`, `wounded`, `dead` and the tie rule are PROVISIONAL.

### Optional improvements
- A `seq` index per event.
- `battle_end` carrying both sides' `hpPct`.
- Rounded integer damage alongside the float.
- An enemy-wounded exclusion (omit the enemy wounded/dead fields).
- A `seed` echo in the result.

### Not decided here
Wounded rounding, PRNG draw order, enemy formation and tie handling remain provisional until a decision is made on them. I have not finalized any of them.

Awaiting explicit approval before changing the schema or implementation.

---

## Implementation record — approved changes applied (schema v1)

1. `BattleResult.schemaVersion: 1`, from the exported constant `BATTLE_SCHEMA_VERSION` (`as const`, so the type is the literal `1`).
2. `BattleResult.stage`: `BattleInput` now has a required `stage: number`. `simulate` copies it unchanged into the result. It is not used in any calculation, and the enemy comes from `buildStageEnemy`.
3. `battle_end.stars` is now typed `0 | 1 | 2 | 3`.
4. Explicit `PROVISIONAL — NOT CANON` labeling:
   - `src/core/battle/types.ts`:
     - the `BattleResult` contract comment lists all three rules;
     - the `round_start` rolls comment covers the PRNG algorithm and draw/roll behavior;
     - the `SideResult.wounded/dead` comment covers the casualty split.
   - Tie resolution is labeled in the `BattleResult` comment.
   - `src/content/battle/types.ts` and `rules.ts` already labeled `tieWinner`, the PRNG and the wounded share as provisional.
   - `docs/BATTLE_ENGINE_CORE_IMPLEMENTATION_REPORT.md` already listed them under provisional rules.

No formula, PRNG, casualty or tie behavior was changed. The optional improvements were not implemented. The test fixture helper `input()` now takes an optional `stage` (default 1).
