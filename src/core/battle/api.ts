import type { BattleRules } from '../../content/battle/types';
import type { BattleInput, BattleResult } from './types';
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
