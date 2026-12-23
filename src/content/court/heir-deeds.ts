// Data definitions only (no logic). Words are in ui/heir-text.ts, in the same order.
import type { ResourceId } from '../economy/types';
import type { ChestReward } from '../game/missions';
import type { TroopType } from '../battle/types';
import type { Aptitude } from './heirs';

export type JourneyId = 'fields' | 'watch' | 'market' | 'highlands' | 'coast' | 'islands';
export interface JourneyOption { readonly aptitude: Aptitude; readonly renown: number; readonly gain?: Partial<Readonly<Record<ResourceId, number>>> }
export interface HeirDeedRules {
  readonly journeys: Readonly<Record<JourneyId, {
    /** Youths may go where nothing can harm them; the rest is for adults. */
    readonly from: 'youth' | 'adult';
    readonly ms: number;
    readonly cost: Partial<Readonly<Record<ResourceId, number>>>;
    /** What can happen there, and the ways the heir can answer. */
    readonly stories: readonly (readonly JourneyOption[])[];
  }>>;
  /** Respect at which each title begins; none before the first. */
  readonly titles: readonly number[];
  /** Added to all production for each title of the chosen successor. */
  readonly successorPerTitle: number;
  readonly border: {
    /** Troops an heir may lead: a base, for each point of Digma, and for each title. */
    readonly cap: { readonly base: number; readonly perDigma: number; readonly perTitle: number };
    /** Turns aptitudes and titles into the attributes of a commander. */
    readonly attribute: number; readonly perTitle: number;
    readonly restMs: number;
    /** The raiders: troops at the first battle and their growth, and how fast they get better, in campaign stages. */
    readonly troops: number; readonly growth: number; readonly rise: number; readonly top: number;
    /** In percent. */
    readonly mixes: readonly Readonly<Record<TroopType, number>>[];
    readonly renown: number;
    readonly resources: Readonly<Record<'palay' | 'kahoy' | 'ginto', readonly [base: number, perWin: number]>>;
    readonly every: number; readonly items: ChestReward['items'];
  };
}
const H = 3_600_000;

/** PROVISIONAL - NOT CANON: everything here. */
export const HEIR_DEEDS: HeirDeedRules = {
  journeys: {
    fields: { from: 'youth', ms: 4 * H, cost: { palay: 60 }, stories: [
      [{ aptitude: 'pamamahala', renown: 2 }, { aptitude: 'digma', renown: 1, gain: { palay: 80 } }],
      [{ aptitude: 'pamamahala', renown: 1, gain: { palay: 120 } }, { aptitude: 'kalakalan', renown: 2 }],
    ] },
    watch: { from: 'youth', ms: 4 * H, cost: { palay: 60 }, stories: [
      [{ aptitude: 'digma', renown: 2 }, { aptitude: 'pamamahala', renown: 1, gain: { dangal: 5 } }],
      [{ aptitude: 'digma', renown: 1, gain: { kahoy: 80 } }, { aptitude: 'kalakalan', renown: 2 }],
    ] },
    market: { from: 'youth', ms: 4 * H, cost: { ginto: 40 }, stories: [
      [{ aptitude: 'kalakalan', renown: 1, gain: { ginto: 80 } }, { aptitude: 'pamamahala', renown: 2 }],
      [{ aptitude: 'kalakalan', renown: 2 }, { aptitude: 'digma', renown: 1, gain: { dangal: 5 } }],
    ] },
    highlands: { from: 'adult', ms: 8 * H, cost: { palay: 150, ginto: 60 }, stories: [
      [{ aptitude: 'pamamahala', renown: 4 }, { aptitude: 'kalakalan', renown: 3, gain: { kahoy: 150 } }],
      [{ aptitude: 'pamamahala', renown: 3, gain: { dangal: 10 } }, { aptitude: 'digma', renown: 4 }],
    ] },
    coast: { from: 'adult', ms: 8 * H, cost: { palay: 150, kahoy: 60 }, stories: [
      [{ aptitude: 'digma', renown: 4 }, { aptitude: 'pamamahala', renown: 3, gain: { dangal: 10 } }],
      [{ aptitude: 'digma', renown: 3, gain: { bakal: 60 } }, { aptitude: 'kalakalan', renown: 4 }],
    ] },
    islands: { from: 'adult', ms: 8 * H, cost: { palay: 100, ginto: 100 }, stories: [
      [{ aptitude: 'kalakalan', renown: 3, gain: { ginto: 200 } }, { aptitude: 'pamamahala', renown: 4 }],
      [{ aptitude: 'kalakalan', renown: 4 }, { aptitude: 'digma', renown: 3, gain: { ginto: 120 } }],
    ] },
  },
  titles: [6, 20, 45, 80], successorPerTitle: 0.01,
  border: {
    cap: { base: 60, perDigma: 1, perTitle: 20 }, attribute: 0.4, perTitle: 4, restMs: 20 * H,
    troops: 70, growth: 1.045, rise: 0.4, top: 100,
    mixes: [{ bantay: 40, talim: 40, mamamana: 20, sagwan: 0 }, { bantay: 20, talim: 50, mamamana: 30, sagwan: 0 }, { bantay: 30, talim: 20, mamamana: 30, sagwan: 20 }],
    renown: 3, resources: { palay: [60, 10], kahoy: [60, 10], ginto: [60, 12] }, every: 5, items: { husay: 1, aralMedium: 1 },
  },
};
