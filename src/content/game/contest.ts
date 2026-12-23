// Data definitions only (no logic). Words are in ui/contest-text.ts. The order and the limits are also in supabase/contest.sql.
import type { ChestReward, MissionId } from './missions';

/** The six contests: power, battle, making, army, hearts, heroes. */
export type ContestId = 'lakas' | 'digma' | 'gawa' | 'hukbo' | 'puso' | 'aral';
/** What can bring points: everything a mission can count, XP from Aral, and gifts to family or to a people. */
export type ContestSource = MissionId | 'xp' | 'bond';
export interface ContestDef {
  /** Points for one of each. The contest of power also counts every rise of the lasting power. */
  readonly points: Readonly<Partial<Record<ContestSource, number>>>;
  /** Points that open the five chests. */
  readonly goals: readonly [number, number, number, number, number];
  /** More than anyone can win honestly in a week; the server leaves such a score out. */
  readonly limit: number;
}
export interface ContestRules {
  readonly unlockKL: number;
  /** One for each week, in turn: the week's number, divided by the length, leaves the place in this list. */
  readonly order: readonly ContestId[];
  readonly all: Readonly<Record<ContestId, ContestDef>>;
  readonly chests: readonly [ChestReward, ChestReward, ChestReward, ChestReward, ChestReward];
  /** For the place in the ranking when the week is over, best first. `to` null = everyone else with points. */
  readonly prizes: readonly { readonly to: number | null; readonly reward: ChestReward }[];
  /** What each thing adds to the power of the kingdom. */
  readonly power: {
    readonly building: number; readonly stage: number; readonly hero: number; readonly star: number; readonly skill: number; readonly weapon: number; readonly gear: number; readonly animal: number;
    readonly troop: readonly [number, number, number];
  };
}
/** PROVISIONAL - NOT CANON: everything here. */
export const CONTEST_RULES: ContestRules = {
  unlockKL: 2,
  order: ['gawa', 'puso', 'hukbo', 'aral', 'lakas', 'digma'],
  all: {
    lakas: { points: { train: 1 }, goals: [100, 300, 700, 1500, 3000], limit: 60_000 },
    digma: { points: { win: 10 }, goals: [30, 100, 200, 350, 500], limit: 6000 },
    gawa: { points: { upgrade: 25, gear: 10, expedition: 15, trade: 5 }, goals: [30, 80, 160, 280, 420], limit: 20_000 },
    hukbo: { points: { train: 1 }, goals: [30, 100, 250, 500, 900], limit: 20_000 },
    puso: { points: { hatol: 20, bond: 10, envoy: 10 }, goals: [40, 100, 200, 320, 450], limit: 6000 },
    aral: { points: { xp: 0.1 }, goals: [50, 200, 500, 1000, 2000], limit: 300_000 },
  },
  chests: [
    { resources: { ginto: 100, palay: 100 }, items: {} },
    { resources: { ginto: 150 }, items: { aralMedium: 1 } },
    { resources: { dangal: 30 }, items: { husay: 2 } },
    { resources: { ginto: 250 }, items: { aralLarge: 1, bituin: 2 } },
    { resources: { dangal: 60 }, items: { panawagan: 2, perlas: 20 } },
  ],
  prizes: [
    { to: 1, reward: { resources: { ginto: 1500, dangal: 200 }, items: { panawagan: 5, bituin: 6, perlas: 100 } } },
    { to: 3, reward: { resources: { ginto: 1000, dangal: 120 }, items: { panawagan: 3, bituin: 4, perlas: 60 } } },
    { to: 10, reward: { resources: { ginto: 600, dangal: 80 }, items: { panawagan: 2, bituin: 2, perlas: 40 } } },
    { to: 50, reward: { resources: { ginto: 300, dangal: 40 }, items: { panawagan: 1, perlas: 20 } } },
    { to: null, reward: { resources: { ginto: 150 }, items: { husay: 1 } } },
  ],
  power: { building: 12, stage: 100, hero: 12, star: 60, skill: 40, weapon: 50, gear: 25, animal: 15, troop: [2, 4, 6] },
};
