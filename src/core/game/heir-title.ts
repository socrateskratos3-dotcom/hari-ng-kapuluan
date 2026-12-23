import type { GameRules } from '../../content/game/types';
import type { GameState, Heir } from './state';

/** 0 = no title yet. */
export const titleOf = (rules: GameRules, h: Heir): number => rules.deeds.titles.filter((n) => h.renown >= n).length;
/** What the chosen successor adds to all production. */
export const successorBonus = (rules: GameRules, s: GameState): number => {
  const h = s.successor === null ? undefined : s.heirs[s.successor];
  return h ? titleOf(rules, h) * rules.deeds.successorPerTitle : 0;
};
