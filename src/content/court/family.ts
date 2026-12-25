// Data definitions only (no logic). Words are in ui/family-text.ts, in the same order.
import type { Attributes } from '../battle/types';
import type { ResourceId } from '../economy/types';
import type { Aptitude } from './heirs';
import type { ConsortId } from './consorts';

type Amounts = Partial<Readonly<Record<ResourceId, number>>>;
export type DateId = 'river' | 'market' | 'dance';
export type GiftId = 'garland' | 'sweets' | 'cloth' | 'carving' | 'pearl' | 'song';
export type Taste = 'love' | 'like' | 'plain';
export interface MomentOption { readonly bond: number; readonly cost?: Amounts; readonly gain?: Amounts; readonly aptitude?: Aptitude }
export interface Moment {
  readonly id: string;
  /** Who has to be there: a consort, a second consort, or an heir with a name. */
  readonly needs: { readonly consorts: 1 | 2; readonly heir?: true };
  readonly options: readonly MomentOption[];
}
export interface FamilyRules {
  /** Bond points at which each level begins. */
  readonly levels: readonly number[];
  /** Added to a consort's bonus for each level above the first. */
  readonly bonusPerLevel: number;
  readonly points: { readonly scene: number; readonly meal: number; readonly date: readonly [plain: number, liked: number, loved: number]; readonly gift: Readonly<Record<Taste, number>> };
  readonly trust: { readonly date: number; readonly gift: number };
  /** Dates begin after this many scenes of her story. */
  readonly datesAfterScenes: number;
  readonly dateEveryMs: number;
  readonly giftEveryMs: number;
  readonly dates: Readonly<Record<DateId, { readonly level: number; readonly cost: Amounts }>>;
  readonly gifts: Readonly<Record<GiftId, Amounts>>;
  readonly tastes: Readonly<Record<ConsortId, { readonly love: GiftId; readonly like: readonly GiftId[] }>>;
  /** How well she takes each answer (0 to 2), for each evening that can happen in a place. */
  readonly answers: Readonly<Record<ConsortId, Readonly<Record<DateId, readonly (readonly (0 | 1 | 2)[])[]>>>>;
  /** Bond levels at which she tells the king something she tells nobody else. */
  readonly talksAt: readonly number[];
  readonly talkGain: Amounts;
  /** Her own room in the palace. Meals there mean more. */
  readonly room: { readonly level: number; readonly cost: Amounts; readonly meal: number };
  /** Her title at court, given once. */
  readonly title: { readonly level: number; readonly cost: Amounts; readonly bonus: number; readonly support: number };
  /** The hero she stands behind grows stronger: her first attribute in full, her second by half. */
  readonly support: { readonly base: number; readonly perLevel: number; readonly skills: Readonly<Record<ConsortId, readonly [keyof Attributes, keyof Attributes]>> };
  readonly festivalDressLevel: number;
  readonly momentEveryMs: number;
  readonly moments: readonly Moment[];
}
const H = 3_600_000;

/** PROVISIONAL - NOT CANON: everything here. */
export const FAMILY_RULES: FamilyRules = {
  levels: [0, 60, 140, 240, 360, 500, 660, 840, 1040, 1260], bonusPerLevel: 0.005,
  points: { scene: 20, meal: 8, date: [12, 20, 30], gift: { love: 24, like: 14, plain: 7 } },
  trust: { date: 4, gift: 2 },
  datesAfterScenes: 2, dateEveryMs: 20 * H, giftEveryMs: 20 * H,
  dates: { river: { level: 1, cost: { ginto: 60 } }, market: { level: 2, cost: { ginto: 120 } }, dance: { level: 4, cost: { palay: 200, ginto: 100 } } },
  gifts: { garland: { ginto: 40 }, sweets: { palay: 120 }, cloth: { ginto: 90 }, carving: { kahoy: 120 }, pearl: { ginto: 200 }, song: { dangal: 10 } },
  tastes: {
    hiyas: { love: 'song', like: ['garland', 'cloth'] }, ligaya: { love: 'sweets', like: ['song', 'carving'] },
    mayumi: { love: 'carving', like: ['sweets', 'song'] }, sinag: { love: 'garland', like: ['pearl', 'carving'] },
    himig: { love: 'pearl', like: ['song', 'sweets'] }, sidlak: { love: 'cloth', like: ['garland', 'sweets'] },
    marilag: { love: 'carving', like: ['cloth', 'song'] }, luningning: { love: 'sweets', like: ['pearl', 'garland'] },
  },
  answers: {
    hiyas: { river: [[2, 1, 0], [1, 0, 2]], market: [[0, 2, 1], [2, 0, 1]], dance: [[1, 2, 0], [2, 1, 0]] },
    ligaya: { river: [[1, 2, 0], [2, 0, 1]], market: [[2, 1, 0], [0, 1, 2]], dance: [[0, 2, 1], [1, 2, 0]] },
    mayumi: { river: [[2, 0, 1], [0, 2, 1]], market: [[1, 0, 2], [2, 1, 0]], dance: [[2, 1, 0], [1, 0, 2]] },
    sinag: { river: [[0, 1, 2], [2, 1, 0]], market: [[1, 2, 0], [2, 0, 1]], dance: [[2, 0, 1], [0, 2, 1]] },
    himig: { river: [[1, 2, 0], [0, 1, 2]], market: [[2, 0, 1], [1, 2, 0]], dance: [[0, 2, 1], [2, 1, 0]] },
    sidlak: { river: [[2, 0, 1], [1, 2, 0]], market: [[0, 1, 2], [2, 0, 1]], dance: [[1, 2, 0], [2, 0, 1]] },
    marilag: { river: [[0, 2, 1], [2, 1, 0]], market: [[1, 0, 2], [2, 1, 0]], dance: [[2, 0, 1], [1, 2, 0]] },
    luningning: { river: [[1, 0, 2], [2, 1, 0]], market: [[2, 1, 0], [0, 2, 1]], dance: [[1, 2, 0], [2, 0, 1]] },
  },
  talksAt: [3, 6, 9], talkGain: { dangal: 20 },
  room: { level: 2, cost: { kahoy: 400, ginto: 200 }, meal: 6 },
  title: { level: 4, cost: { ginto: 500, dangal: 40 }, bonus: 0.01, support: 0.02 },
  support: { base: 0.03, perLevel: 0.01, skills: {
    hiyas: ['pamumuno', 'talino'], ligaya: ['tatag', 'lakas'], mayumi: ['liksi', 'tatag'], sinag: ['talino', 'liksi'], himig: ['pamumuno', 'liksi'], sidlak: ['lakas', 'liksi'], marilag: ['talino', 'tatag'], luningning: ['liksi', 'pamumuno'],
  } },
  festivalDressLevel: 5,
  momentEveryMs: 44 * H,
  moments: [
    { id: 'roof', needs: { consorts: 1 }, options: [{ bond: 14 }, { bond: 6, cost: { kahoy: 80 }, gain: { dangal: 5 } }, { bond: 10 }] },
    { id: 'kite', needs: { consorts: 1, heir: true }, options: [{ bond: 8, aptitude: 'digma' }, { bond: 8, aptitude: 'pamamahala' }] },
    { id: 'recipe', needs: { consorts: 2 }, options: [{ bond: 12, cost: { palay: 60 } }, { bond: 8 }, { bond: 5, gain: { palay: 80 } }] },
    { id: 'letter', needs: { consorts: 1 }, options: [{ bond: 14, cost: { ginto: 60 } }, { bond: 9 }] },
    { id: 'market', needs: { consorts: 1, heir: true }, options: [{ bond: 8, aptitude: 'kalakalan' }, { bond: 12, cost: { ginto: 40 } }] },
    { id: 'fever', needs: { consorts: 1 }, options: [{ bond: 14 }, { bond: 8, cost: { ginto: 50 } }] },
    { id: 'portrait', needs: { consorts: 2 }, options: [{ bond: 12, cost: { ginto: 80 }, gain: { dangal: 10 } }, { bond: 9 }] },
    { id: 'stars', needs: { consorts: 1, heir: true }, options: [{ bond: 9, aptitude: 'kalakalan' }, { bond: 9, aptitude: 'pamamahala' }] },
  ],
};
