import type { Cost, GameBuildingId } from './types';

/** SYS §24: all twelve. */
export type MissionId = 'collect' | 'upgrade' | 'train' | 'win' | 'hatol' | 'aral' | 'summon' | 'gear' | 'expedition' | 'trade' | 'envoy' | 'gift';
export type ItemId = 'panawagan' | 'aralSmall' | 'aralMedium' | 'aralLarge' | 'husay' | 'perlas';
export interface ChestReward { readonly resources: Cost; readonly items: Readonly<Partial<Record<ItemId, number>>> }
export interface MissionRules {
  readonly unlockKL: number;
  readonly perDay: number;
  readonly pointsEach: number;
  /** `needs` = a building that must stand, and `needsKL` = a Kingdom Level, before this mission can be drawn. */
  readonly pool: Readonly<Record<MissionId, { readonly target: number; readonly needs?: GameBuildingId; readonly needsKL?: number }>>;
  readonly chests: readonly { readonly at: number; readonly reward: ChestReward }[];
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
    { at: 80, reward: { resources: { dangal: 40 }, items: { aralLarge: 1 } } },
    { at: 100, reward: { resources: {}, items: { panawagan: 1, perlas: 20 } } },
  ],
};
