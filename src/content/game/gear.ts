import type { Attributes } from '../battle/types';
import type { HeroRarity } from '../heroes/roster';
import type { Cost } from './types';

export type GearSlot = 'sandata' | 'panangga' | 'kasuotan' | 'alahas';
export type GearRarity = Exclude<HeroRarity, 'alamat'>;
export interface GearRules {
  /** The attribute each kind of item mainly raises. */
  readonly slots: Readonly<Record<GearSlot, keyof Attributes>>;
  readonly rarity: Readonly<Record<GearRarity, {
    readonly main: number; readonly minor: number; readonly craftLevel: number; readonly cost: Cost;
    /** Multiplies the cost of improving. */
    readonly costFactor: number;
    /** Chance on the first win of a stage. */
    readonly drop: number;
  }>>;
  readonly growth: number;
  readonly maxLevel: number;
  /** Per level reached. */
  readonly improve: { readonly bakal: number; readonly ginto: number };
  readonly limit: number;
}

export const GEAR_RULES: GearRules = { // SYS §12
  slots: { sandata: 'lakas', panangga: 'tatag', kasuotan: 'pamumuno', alahas: 'talino' },
  rarity: {
    karaniwan: { main: 6, minor: 2, craftLevel: 1, cost: { bakal: 40, kahoy: 30 }, costFactor: 1, drop: 0.3 },
    bihira: { main: 10, minor: 4, craftLevel: 4, cost: { bakal: 150, kahoy: 80, ginto: 120 }, costFactor: 2, drop: 0.08 },
    // SYS §12 gives Dakila items to bosses only, but no chance for them: not built.
    dakila: { main: 16, minor: 7, craftLevel: 8, cost: { bakal: 500, kahoy: 250, ginto: 600 }, costFactor: 4, drop: 0 },
  },
  growth: 0.12, maxLevel: 10, improve: { bakal: 15, ginto: 10 },
  limit: 100, // PROVISIONAL - NOT CANON: keeps the save small
};
