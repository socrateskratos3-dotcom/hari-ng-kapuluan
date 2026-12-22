import type { ProductionBonuses } from '../../content/economy/bonuses';
import type { BuildingId, ResourceId } from '../../content/economy/types';

export interface EconomyState {
  /** Fractional during settlement; the UI rounds for display. */
  readonly resources: Readonly<Record<ResourceId, number>>;
  readonly population: number;
  /** Total troops including wounded (food upkeep, SYS §7). Army management is out of scope. */
  readonly troops: number;
  readonly buildings: Readonly<Record<BuildingId, number>>;
  /** State-based starvation flag from the last settlement step (Decision 14A §4). */
  readonly starving: boolean;
}

export type { ProductionBonuses };

export const NO_BONUSES: ProductionBonuses = {
  palay: 0, kahoy: 0, bakal: 0, ginto: 0, dangal: 0, tahananTax: 0,
};
