// Data definitions only (no logic). Names are in ui/animal-text.ts, pictures in ui/art.ts.
import type { Attributes } from '../battle/types';
import type { Cost } from './types';

export type CompanionId = 'tiyaga' | 'tilaok' | 'mulat' | 'pilyo' | 'payapa' | 'tanaw';
export interface CompanionRules {
  /** The Kingdom Level at which each animal comes, and the attribute it adds to the hero it walks beside. */
  readonly all: Readonly<Record<CompanionId, { readonly joinsKL: number; readonly attribute: keyof Attributes }>>;
  /** Cost of a meal, times the level of the animal. */
  readonly meal: Cost;
  /** Growth from the one meal and the one game of each day. */
  readonly growth: { readonly meal: number; readonly play: number };
  /** Growth to the next level = this times the level. */
  readonly step: number;
  readonly max: number;
  /** From this level the animal is grown up. */
  readonly grown: number;
  /** Added per level to the attribute. */
  readonly bonus: number;
}
/** PROVISIONAL - NOT CANON: every number. */
export const COMPANION_RULES: CompanionRules = {
  all: { tiyaga: { joinsKL: 2, attribute: 'tatag' }, tilaok: { joinsKL: 4, attribute: 'lakas' }, mulat: { joinsKL: 6, attribute: 'talino' },
    pilyo: { joinsKL: 7, attribute: 'liksi' }, payapa: { joinsKL: 8, attribute: 'tatag' }, tanaw: { joinsKL: 9, attribute: 'pamumuno' } },
  meal: { palay: 30 }, growth: { meal: 2, play: 1 }, step: 3, max: 10, grown: 5, bonus: 2,
};
