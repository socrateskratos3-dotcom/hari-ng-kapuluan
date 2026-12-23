import type { Cost, GameBuildingId } from './types';

/** SYS §24: all twelve. */
export type MissionId = 'collect' | 'upgrade' | 'train' | 'win' | 'hatol' | 'aral' | 'summon' | 'gear' | 'expedition' | 'trade' | 'envoy' | 'gift';
/** SYS §24: win battles, complete expeditions, raise Ugnayan with any one people. */
export type WeeklyId = 'win' | 'expedition' | 'bond';
export type ItemId = 'panawagan' | 'aralSmall' | 'aralMedium' | 'aralLarge' | 'husay' | 'perlas' | 'bituin';
export interface ChestReward { readonly resources: Cost; readonly items: Readonly<Partial<Record<ItemId, number>>> }
export interface MissionRules {
  readonly unlockKL: number;
  readonly perDay: number;
  readonly pointsEach: number;
  /** `needs` = a building that must stand, and `needsKL` = a Kingdom Level, before this mission can be drawn. */
  readonly pool: Readonly<Record<MissionId, { readonly target: number; readonly needs?: GameBuildingId; readonly needsKL?: number }>>;
  readonly chests: readonly { readonly at: number; readonly reward: ChestReward }[];
  readonly weekly: { readonly pool: Readonly<Record<WeeklyId, { readonly target: number; readonly needsKL: number; readonly needs?: GameBuildingId }>>; readonly reward: ChestReward };
  /** The login calendar, one gift for each day. */
  readonly login: readonly ChestReward[];
}

export const MISSION_RULES: MissionRules = { // SYS §2, §24
  unlockKL: 2, perDay: 5, pointsEach: 20,
  pool: {
    collect: { target: 500, needs: 'palayan' }, upgrade: { target: 1 }, train: { target: 50, needs: 'sanayan' }, win: { target: 2 },
    hatol: { target: 1, needs: 'bulwagan' }, aral: { target: 1 }, summon: { target: 1 }, gear: { target: 1, needs: 'pandayan' }, expedition: { target: 1, needs: 'pantalan' },
    trade: { target: 1, needs: 'pantalan' }, envoy: { target: 1, needsKL: 3 }, gift: { target: 1, needsKL: 3 },
  },
  chests: [
    { at: 20, reward: { resources: { ginto: 200 }, items: { aralMedium: 1 } } },
    { at: 40, reward: { resources: { palay: 100 }, items: { husay: 2 } } },
    { at: 60, reward: { resources: {}, items: { panawagan: 1 } } },
    { at: 80, reward: { resources: { dangal: 40 }, items: { aralLarge: 1, bituin: 2 } } },
    { at: 100, reward: { resources: {}, items: { panawagan: 1, perlas: 20 } } },
  ],
  weekly: {
    pool: { win: { target: 15, needsKL: 2 }, expedition: { target: 10, needsKL: 2, needs: 'pantalan' }, bond: { target: 20, needsKL: 3 } },
    reward: { resources: { dangal: 100 }, items: { panawagan: 1, bituin: 3 } },
  },
  login: [ // SYS §24 fixes Day 7. PROVISIONAL - NOT CANON: the gifts of the first six days.
    { resources: { ginto: 200 }, items: {} }, { resources: { palay: 300 }, items: {} }, { resources: {}, items: { aralMedium: 1 } },
    { resources: { kahoy: 200 }, items: {} }, { resources: {}, items: { husay: 2 } }, { resources: {}, items: { aralLarge: 1 } },
    { resources: {}, items: { panawagan: 1 } },
  ],
};
