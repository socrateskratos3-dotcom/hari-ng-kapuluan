import type { LookId } from './shop';
// Data definitions only (no logic). Names and words are in ui/store-text.ts.
export type PackId = 'supot' | 'kabibe' | 'baul' | 'araw';
export interface PackRules { /** Whole Philippine pesos. */ readonly php: number; readonly perlas: number; readonly looks: readonly LookId[]; readonly once: boolean }
export interface StoreRules {
  readonly packs: Readonly<Record<PackId, PackRules>>;
  /** Spending limits the player can choose, in pesos for each `limitDays` days. */
  readonly limits: readonly number[]; readonly firstLimit: number; readonly limitDays: number;
}

/**
 * SYS §28: cosmetics, Perlas and one supporter set. Never strength, chance, a countdown or energy.
 * PROVISIONAL - NOT CANON: the packs, the prices and the limits.
 */
export const STORE_RULES: StoreRules = {
  packs: {
    supot: { php: 49, perlas: 100, looks: [], once: false }, kabibe: { php: 149, perlas: 330, looks: [], once: false }, baul: { php: 299, perlas: 720, looks: [], once: false },
    araw: { php: 199, perlas: 250, looks: ['frameAraw', 'flagAraw'], once: true },
  },
  limits: [300, 1000, 2500], firstLimit: 1000, limitDays: 30,
};
