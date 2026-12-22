import type { ItemId } from './missions';
import type { Cost } from './types';

export type ShipKind = 'balangay' | 'karakoa';
export type DestinationId = 'coast' | 'strait' | 'openSea';
export type Season = 'habagat' | 'amihan';
export interface DestinationDef {
  readonly level: number; readonly ms: number; readonly risk: number;
  readonly resources: Cost; readonly items: Readonly<Partial<Record<ItemId, number>>>;
  /** Extra finds on a successful voyage. */
  readonly bonus?: { readonly chance: number; readonly fragments: number; readonly items: Readonly<Partial<Record<ItemId, number>>> };
}
export interface SeaRules {
  readonly ships: Readonly<Record<ShipKind, { readonly level: number; readonly cost: Cost; readonly buildMs: number; readonly seaworthy: number }>>;
  readonly places: Readonly<Record<DestinationId, DestinationDef>>;
  /** Pantalan level that opens each place for a voyage under way. */
  readonly slotLevels: readonly number[];
  readonly durability: number;
  readonly repairKahoy: number;
  readonly wear: { readonly success: number; readonly failure: number };
  readonly minDurability: number;
  readonly maxShips: number;
  readonly chance: { readonly base: number; readonly perNav: number; readonly perSeaworthy: number; readonly navigator: number; readonly min: number; readonly max: number };
  readonly salvage: number;
  readonly seasonMs: number;
  readonly seasonRisk: Readonly<Record<Season, number>>;
}
const MIN = 60_000;
const HOUR = 60 * MIN;

export const SEA_RULES: SeaRules = { // SYS §22
  ships: {
    balangay: { level: 1, cost: { kahoy: 150, bakal: 20, ginto: 40 }, buildMs: 30 * MIN, seaworthy: 20 },
    karakoa: { level: 6, cost: { kahoy: 600, bakal: 150, ginto: 300 }, buildMs: 2 * HOUR, seaworthy: 45 },
  },
  places: {
    coast: { level: 1, ms: HOUR, risk: 15, resources: { ginto: 120, kahoy: 80 }, items: { aralSmall: 1 } },
    strait: { level: 3, ms: 4 * HOUR, risk: 30, resources: { ginto: 450, bakal: 120, dangal: 15 }, items: { aralMedium: 1 }, bonus: { chance: 0.25, fragments: 3, items: {} } },
    // PROVISIONAL - NOT CANON: SYS §22 "40%: 1 Panawagan Token, 5 fragments" is read as one chance for both.
    openSea: { level: 6, ms: 8 * HOUR, risk: 45, resources: { ginto: 1200, dangal: 40 }, items: { aralLarge: 1 }, bonus: { chance: 0.4, fragments: 5, items: { panawagan: 1 } } },
  },
  slotLevels: [1, 5],
  durability: 100, repairKahoy: 3, wear: { success: 10, failure: 30 },
  minDurability: 30, maxShips: 4, // PROVISIONAL - NOT CANON: enough to survive a failed voyage; keeps the save small
  chance: { base: 0.4, perNav: 0.003, perSeaworthy: 0.004, navigator: 1.25, min: 0.05, max: 0.95 },
  salvage: 0.3,
  seasonMs: 84 * HOUR, seasonRisk: { habagat: 10, amihan: -5 },
};
