// Data definitions only (no logic).
import type { ChestReward } from './missions';
import type { Cost } from './types';

/** few: a smaller army; alone: no lieutenants and no ally; guard and rage: how the enemy stands; swift: win in time. */
export type Condition = 'few' | 'alone' | 'guard' | 'rage' | 'swift';
export type ChallengeMode = 'hard' | 'tower' | 'rematch' | 'isle';
export interface ChallengeRules {
  readonly fewShare: number;
  readonly swiftRounds: number;
  readonly hard: {
    /** One for each campaign stage. */
    readonly conditions: readonly Condition[];
    readonly strength: number; readonly troops: number;
    /** Multiples of the first campaign reward. */
    readonly resources: number; readonly heroXp: number;
    readonly items: ChestReward['items']; readonly bossItems: ChestReward['items'];
  };
  readonly tower: {
    /** The campaign stage that opens it. */
    readonly afterStage: number;
    /** Each floor is this many campaign stages stronger than the one below. */
    readonly step: number;
    readonly firstStage: number;
    readonly top: number;
    /** Defeats allowed each day, shared with the rematches. */
    readonly tries: number;
    readonly bossEvery: number;
    readonly resources: Readonly<Record<'palay' | 'kahoy' | 'ginto', readonly [base: number, perFloor: number]>>;
    readonly heroXp: readonly [base: number, perFloor: number];
    readonly bossItems: ChestReward['items'];
    readonly tenthItems: ChestReward['items'];
  };
  readonly rematch: {
    readonly strength: number;
    /** Added for each time this boss has lost a rematch. */
    readonly perWin: number;
    readonly maxPower: number;
    readonly items: ChestReward['items'];
    readonly resources: Cost;
    readonly rewardPerWin: number;
    readonly heroXp: number;
  };
}

/** PROVISIONAL - NOT CANON: everything here. */
export const CHALLENGE_RULES: ChallengeRules = {
  fewShare: 0.7, swiftRounds: 5,
  hard: {
    conditions: ['few', 'guard', 'alone', 'rage', 'swift', 'guard', 'few', 'rage', 'alone', 'swift', 'rage', 'alone', 'guard', 'few', 'swift', 'guard', 'alone', 'rage', 'few', 'swift', 'guard', 'few', 'alone', 'swift', 'rage', 'alone', 'rage', 'few', 'guard', 'swift', 'guard', 'alone', 'swift', 'rage', 'few'],
    strength: 1.25, troops: 1.15, resources: 2, heroXp: 2, items: { husay: 2, aralMedium: 1, panawagan: 1, bituin: 2 }, bossItems: { husay: 5, aralLarge: 1, panawagan: 5, bituin: 5 },
  },
  tower: {
    afterStage: 5, step: 0.6, firstStage: 3, top: 200, tries: 5, bossEvery: 5,
    resources: { palay: [30, 8], kahoy: [30, 8], ginto: [40, 10] }, heroXp: [20, 5], bossItems: { panawagan: 1, husay: 2, bituin: 1 }, tenthItems: { panawagan: 1, husay: 2, aralLarge: 1, bituin: 3 },
  },
  // Resources and hero XP are for the first boss; the second gives twice as much, and so on.
  rematch: { strength: 1.1, perWin: 0.08, maxPower: 25, items: { husay: 3, aralLarge: 1, panawagan: 1, bituin: 4 }, resources: { ginto: 200, dangal: 30 }, rewardPerWin: 0.1, heroXp: 100 },
};
