// Data definitions only (no logic). Names and words are in ui/ruler-text.ts.
import type { ChestReward } from './missions';
import type { DestinationId } from './sea';

export interface RulerRules {
  /** XP to the next level = [factor, exponent]. */
  readonly curve: readonly [factor: number, exponent: number];
  readonly maxLevel: number;
  /** Added to all production for each level. */
  readonly perLevel: number;
  /** The level that brings the second builder. */
  readonly secondBuilder: number;
  readonly xp: {
    /** Times the new level of the building. */
    readonly build: number;
    readonly firstWin: readonly [base: number, perStage: number];
    readonly repeatWin: number; readonly mission: number; readonly summon: number;
    readonly voyage: Readonly<Record<DestinationId, number>>;
  };
  /** One gift for each new level, and a larger one instead at every `greatEvery` levels. */
  readonly gift: ChestReward; readonly greatGift: ChestReward; readonly greatEvery: number;
  /** The levels that bring a new title and a new frame. They only change how the ruler looks. */
  readonly titles: readonly number[];
}
/** SYS §1. PROVISIONAL - NOT CANON: the gifts and the titles. SYS §1 allows no other lasting perks, so the gifts are given once. */
export const RULER_RULES: RulerRules = {
  curve: [80, 1.5], maxLevel: 30, perLevel: 0.005, secondBuilder: 10,
  xp: { build: 10, firstWin: [40, 10], repeatWin: 10, mission: 30, summon: 5, voyage: { coast: 20, strait: 40, openSea: 60 } },
  gift: { resources: { ginto: 100 }, items: { aralSmall: 3 } },
  greatGift: { resources: { ginto: 500 }, items: { panawagan: 3, husay: 5 } }, greatEvery: 5,
  titles: [1, 5, 10, 15, 20, 25, 30],
};
