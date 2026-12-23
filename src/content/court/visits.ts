// Data definitions only (no logic). Words are in ui/visit-text.ts, in the same order.
import type { ResourceId } from '../economy/types';
import type { ChestReward, ItemId } from '../game/missions';

type Amounts = Partial<Readonly<Record<ResourceId, number>>>;
export type TownId = 'uhay' | 'agos' | 'laot' | 'sigla' | 'habi' | 'magat' | 'kidlat' | 'dayo' | 'pili' | 'tukod';
/** Costs and gains are for Kingdom 1 and grow with the Kingdom Level; Dangal and items do not. */
export interface VisitOption { readonly cost?: Amounts; readonly gain?: Amounts; readonly items?: Partial<Readonly<Record<ItemId, number>>> }
export interface Townsperson { readonly stories: readonly (readonly [VisitOption, VisitOption])[]; /** Given once, when the last story is told. */ readonly friend: ChestReward }
export interface VisitRules {
  readonly unlockKL: number;
  /** Walks at most, and how long until one comes back. */
  readonly max: number; readonly everyMs: number;
  /** People to choose from at once. */
  readonly atOnce: number;
  readonly people: Readonly<Record<TownId, Townsperson>>;
}
const get = (gain: Amounts, items?: VisitOption['items']): VisitOption => (items ? { gain, items } : { gain });
const pay = (cost: Amounts, gain: Amounts, items?: VisitOption['items']): VisitOption => ({ cost, ...get(gain, items) });
const friend = (items: ChestReward['items'], resources: Amounts = {}): ChestReward => ({ resources, items });
const LESSON = { aralSmall: 1 } as const;

/** PROVISIONAL - NOT CANON: the people, the stories and every number. Each story has a free choice. */
export const VISIT_RULES: VisitRules = {
  unlockKL: 2, max: 5, everyMs: 2 * 3_600_000, atOnce: 3,
  people: {
    uhay: { stories: [[get({ palay: 40 }), get({ dangal: 2 })], [pay({ ginto: 20 }, { palay: 80 }), get({ palay: 40 })], [get({ palay: 50 }), get({}, LESSON)]], friend: friend({ aralMedium: 1 }, { palay: 100 }) },
    agos: { stories: [[get({ dangal: 2 }), get({ ginto: 20 })], [pay({ kahoy: 30 }, { dangal: 4 }), get({ palay: 30 })], [get({}, LESSON), get({ dangal: 2 })]], friend: friend({ husay: 3 }) },
    laot: { stories: [[get({ palay: 40 }), get({ ginto: 25 })], [pay({ kahoy: 30 }, { ginto: 60 }), get({ palay: 35 })], [get({ ginto: 30 }), get({}, LESSON)]], friend: friend({ panawagan: 1 }) },
    sigla: { stories: [[get({}, LESSON), get({ dangal: 2 })], [pay({ palay: 30 }, { dangal: 2 }, LESSON), get({ dangal: 2 })], [get({}, LESSON), get({ dangal: 3 })]], friend: friend({ aralLarge: 1 }) },
    habi: { stories: [[get({ ginto: 25 }), get({ dangal: 2 })], [pay({ ginto: 25 }, { dangal: 5 }), get({ ginto: 20 })], [get({ ginto: 35 }), get({}, LESSON)]], friend: friend({ husay: 3 }) },
    magat: { stories: [[get({ bakal: 20 }), get({}, LESSON)], [pay({ palay: 40 }, { bakal: 40 }), get({ bakal: 20 })], [get({}, LESSON), get({ dangal: 3 })]], friend: friend({ aralMedium: 2 }) },
    kidlat: { stories: [[get({ dangal: 2 }), get({ kahoy: 30 })], [pay({ kahoy: 15 }, { dangal: 4 }), get({}, LESSON)], [get({ dangal: 2 }), get({ palay: 40 })]], friend: friend({ panawagan: 1 }) },
    dayo: { stories: [[get({ ginto: 30 }), get({ bakal: 15 })], [pay({ palay: 40 }, { ginto: 60 }), get({ ginto: 25 })], [pay({ ginto: 20 }, { bakal: 50 }), get({}, LESSON)]], friend: friend({ panawagan: 1 }) },
    pili: { stories: [[get({ palay: 40 }), get({ dangal: 2 })], [pay({ ginto: 20 }, { palay: 40, dangal: 3 }), get({ palay: 35 })], [get({ ginto: 30 }), get({ palay: 50 })]], friend: friend({ aralMedium: 1 }, { ginto: 60 }) },
    tukod: { stories: [[get({ kahoy: 40 }), get({}, LESSON)], [pay({ palay: 30 }, { kahoy: 80 }), get({ kahoy: 40 })], [get({ kahoy: 50 }), get({ dangal: 3 })]], friend: friend({ husay: 3 }) },
  },
};
