// Data definitions only (no logic). Words are in ui/samahan-text.ts.
import type { ActiveSkillId } from '../battle/types';
import type { ChestReward } from './missions';

/** The giant beasts that take turns, one each week. */
export type GiantId = 'buwaya' | 'pugita' | 'baboy';
export interface SamahanRules {
  readonly members: number;
  /** Kingdom Level needed to found one. */
  readonly foundKL: number;
  /** Members who may help with one building, and the share of its work each takes over. */
  readonly help: { readonly max: number; readonly each: number };
  readonly giant: {
    readonly order: readonly GiantId[]; readonly skills: Readonly<Record<GiantId, ActiveSkillId>>;
    readonly strikesPerDay: number;
    /** Health shared by all members' battles, and its growth for each level of the giant. */
    readonly hp: number; readonly growth: number; readonly top: number;
    /** The giant in one battle: it outlasts every army, so the damage counts and not the win. */
    readonly body: number; readonly strength: number; readonly attributes: number; readonly hpBonus: number;
    /** One reward for each quarter of its health; resources grow by this share for each level above the first. */
    readonly rewards: readonly ChestReward[]; readonly perLevel: number;
  };
}
/** PROVISIONAL - NOT CANON: everything here. */
export const SAMAHAN_RULES: SamahanRules = {
  members: 20, foundKL: 2, help: { max: 5, each: 0.03 },
  giant: {
    order: ['buwaya', 'pugita', 'baboy'], skills: { buwaya: 'sugod', pugita: 'tuso', baboy: 'daluyong' }, strikesPerDay: 2, hp: 60_000, growth: 1.35, top: 30,
    body: 300, strength: 2, attributes: 40, hpBonus: 40, perLevel: 0.1,
    rewards: [
      { resources: { ginto: 300, palay: 300 }, items: {} },
      { resources: { dangal: 40 }, items: { husay: 3 } },
      { resources: { ginto: 500 }, items: { panawagan: 1 } },
      { resources: { dangal: 60 }, items: { panawagan: 1, bituin: 3, perlas: 30 } },
    ],
  },
};
