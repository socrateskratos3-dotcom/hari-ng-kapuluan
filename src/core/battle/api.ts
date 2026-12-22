import type { BattleRules } from '../../content/battle/types';
import type { BattleInput, BattleResult, SideSetup } from './types';
import { buildStageEnemy } from './enemy';
import { resolveBattle } from './simulate';
import { validateBattleInput } from './validate';

/**
 * Public battle entry point (Decision 23.1): validates the input, builds the enemy from the approved stage table,
 * and resolves the battle. Stage and enemy cannot disagree. Throws BattleInputError on invalid input.
 * `seed` handling is unchanged and unvalidated (PRNG seed normalization is PROVISIONAL — NOT CANON).
 */
export function simulate(rules: BattleRules, input: BattleInput, seed: number): BattleResult {
  validateBattleInput(rules, input);
  const enemy = buildStageEnemy(rules, input.stage);
  return resolveBattle(rules, { stage: input.stage, player: input.player, enemy }, seed);
}

/** Two players' armies: `attacker` is shown as the player and `defender` as the enemy. Both are validated. The result's stage is 0. */
export function duel(rules: BattleRules, attacker: SideSetup, defender: SideSetup, seed: number): BattleResult {
  const stage = rules.stages[0]?.stage ?? 1; // validation needs a real stage; it has no other effect
  validateBattleInput(rules, { stage, player: attacker });
  validateBattleInput(rules, { stage, player: defender });
  return resolveBattle(rules, { stage: 0, player: attacker, enemy: defender }, seed);
}
