import { GAME_RULES } from '../../content/game/rules';
import { ECONOMY_RULES } from '../../content/economy/rules';
import { NO_BONUSES, createInitialEconomyState, type EconomyState } from '../../core/index';

export const H = 3_600_000;
export const MIN = 60_000;

/** Deterministic fixture: initial state with Kamalig built (L0 storage cap is undefined; 18C #8). */
export interface StatePatch {
  resources?: Partial<EconomyState['resources']>;
  population?: number;
  troops?: number;
  starving?: boolean;
  buildings?: Partial<EconomyState['buildings']>;
}
export function baseState(patch: StatePatch = {}): EconomyState {
  const s = createInitialEconomyState(ECONOMY_RULES);
  return {
    ...s,
    population: patch.population ?? s.population,
    troops: patch.troops ?? s.troops,
    starving: patch.starving ?? s.starving,
    resources: { ...s.resources, ...(patch.resources ?? {}) },
    buildings: { ...s.buildings, kamalig: 1, ...(patch.buildings ?? {}) },
  };
}
export { ECONOMY_RULES as rules, GAME_RULES, NO_BONUSES };
