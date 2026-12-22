# Battle Engine Pure Core — Implementation Report (Authorization G)

## Verification
`npm run typecheck` clean. `npm test`: 9 files, 98 tests passed. `npm run build` succeeded. Not committed.

## Files
- `src/content/battle/{types,rules}.ts`: typed data (troops, formations, counters, skills, stage 1–4 table, enemy constants, provisional block).
- `src/content/heroes/bagwis.ts`: H01 attributes (12/12/8/8/8) and Sugod L1 (18C temporary assumption).
- `src/core/battle/{types,troops,prng,casualties,enemy,simulate,index}.ts`; barrel export added to `src/core/index.ts`.
- Tests: `src/tests/unit/battle.test.ts`, `src/tests/fixtures/battle.ts`. The existing architecture test covers core purity.

## Interface
`simulate(rules: BattleRules, input: BattleInput, seed: number): BattleResult`. Rules are passed in, as with `EconomyRules`. `buildStageEnemy(rules, stage)` builds the Stage 1–4 enemy. Starvation is `SideSetup.starving`, giving Morale 0.9, a single modifier that is never stacked.

## PRNG (PROVISIONAL — NOT CANON)
mulberry32 with `Math.imul` integer arithmetic. Draw order: two draws per round, player roll then enemy roll, always drawn. Roll = 0.95 + 0.10 × draw.

## Content sources
SYS §14 (troops), §15 (counters, formations), §16 (formulas, stars), §11 (skills), §9 (Bagwis), §18 (stages 1–4: 75/165/182/200 troops, S 1.00–1.15, mix 40/40/20/0). Enemy commander attribute is `12 + 2.5 × (stage − 1)`, giving 12 / 14.5 / 17 / 19.5. Stage 5+ is rejected.

## Resolution sequence per round
1. Two rolls are drawn.
2. Active skills trigger in rounds 2 and 6 (commander only).
3. Both sides' damage is computed from start-of-round state, i.e. simultaneously:
   - Raw × Adv per group.
   - DefFactor = 100 / (100 + DEFavg).
   - × roll.
4. Damage is split by HP-pool share. Fractions are carried per group (cap at the group's count).
5. Events are emitted.
6. A side at 0 troops ends the battle.

After round 10 the higher HP% of the starting pool wins. Stars: ★ win; ★★ ≥60% HP; ★★★ ≥60% HP and ≤6 rounds. The worked-example test reproduces damage ≈ 5,523 and ≈ 51 troops lost.

## Casualties (PROVISIONAL)
Wounded = ⌊(lost × 75 + 50) / 100⌋ per troop type (half-up; 22 lost → 17 wounded + 5 dead). Dead is the remainder. All of it is in `casualties.ts`. Recovery timers are not implemented.

## Events and results
Events: `battle_start`, `round_start` (with rolls), `skill`, `attack` (damage, losses, remaining troops, HP%), `round_end` (snapshots), `battle_end` (winner, reason, rounds, stars). `BattleResult` carries winner, reason, rounds, stars, per-side start/remaining/lost/wounded/dead/hpPct, and events. **The schema is a proposal, not a finalized contract.** SYS §16 does not define one, so the event shapes are my derivation and need approval before a renderer depends on them.

## Approved vs provisional
- **Approved** (SYS): formulas, counters, formations, commander and lieutenant terms, scaling, 10 rounds, end rule, stars, troop stats.
- **PROVISIONAL — NOT CANON**:
  - PRNG algorithm and draw order.
  - Casualty rounding and the 75/25 split rounding.
  - Largest-remainder mix allocation (matches the SYS 73/73/36 example).
  - Per-group fraction-carry interpretation.
  - Enemy formation = Hanay.
  - Tie and double-elimination go to the enemy, treated as defender.
  - HP% measured from unit HP, excluding carry.
  - Sugod L1 for Bagwis.
  - Passive HP effects scale unit HP.

  Results from the simulator are not canonical balance evidence.

## Limitations and unresolved specs
- Not implemented: Command-type skills (Pangunguna) and Gamot (restore semantics unspecified).
- Enemy skills, formations and lieutenants for stages 1–4 are unspecified.
- Who is attacker or defender is unspecified.
- T2/T3 stats and Sagwan are in the data but untested in play.
- Wounded troops' deployability is unresolved.
- Per-type troop counts are not in the economy state.

## Excluded systems
UI, prep, heroes UI, army management, campaign, persistence, save v2, rewards, wounded timers, autosave and wiring, economy, settlement and persistence code, and Decisions 1–22 were not touched. The only existing file edited was the `src/core/index.ts` barrel (one export line). No dependencies were added.
