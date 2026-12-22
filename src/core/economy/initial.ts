import type { EconomyRules } from '../../content/economy/types';
import type { EconomyState } from './types';

export function createInitialEconomyState(rules: EconomyRules): EconomyState {
  return {
    resources: { ...rules.start.resources },
    population: rules.start.population,
    troops: 0,
    buildings: { ...rules.start.buildings },
    starving: false,
  };
}
