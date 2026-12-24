import type { TroopType } from '../battle/types';
import type { ResourceId } from '../economy/types';
import type { HeroId, HeroRarity } from '../heroes/roster';
import type { Cost } from './types';

/** Bible §6: the five regional factions. All are invented, each inspired by a real culture group. */
export type FactionId = 'ilaya' | 'dagatPulo' | 'hagdanan' | 'kasultanan' | 'amihan';
export type TradeGood = Exclude<ResourceId, 'dangal'>;
export type House = 'tabid' | 'lawa' | 'ilog';
export type RequestId = 'ferry' | 'tools' | 'oathFeast' | 'crews' | 'nails' | 'wager' | 'wall' | 'roofs' | 'seed' | 'ribs' | 'teacher' | 'flood' | 'looms' | 'drought' | 'lamp';
export type TrialId = 'ledger' | 'strength' | 'fairness' | House | 'word';
export interface RequestDef { readonly id: RequestId; readonly house?: House; readonly cost: Cost }
/** A trial is met by paying, by winning a stage, or by judging petitions. */
export interface TrialDef { readonly id: TrialId; readonly house?: House; readonly cost?: Cost; readonly stage?: number; readonly judged?: number }
export interface DiplomacyRules {
  readonly request: { readonly accept: number; readonly decline: number };
  /** Heard in this order, then again from the first. */
  readonly requests: Readonly<Record<FactionId, readonly RequestDef[]>>;
  readonly trials: Readonly<Record<FactionId, { readonly needed: number; readonly list: readonly TrialDef[] }>>;
  readonly pact: { readonly ugnayan: number; readonly dangal: number };
  readonly guest: { readonly dangal: number; readonly rarities: readonly HeroRarity[] };
  readonly aid: { readonly count: number; readonly troops: Readonly<Record<FactionId, TroopType>> };
  readonly unlockKL: number;
  readonly specialty: Readonly<Record<FactionId, ResourceId>>;
  /** Home of the original heroes. Heroes from history belong to no invented faction. */
  readonly homes: Readonly<Partial<Record<HeroId, FactionId>>>;
  readonly limit: number;
  readonly dailyGain: number;
  readonly gift: { readonly ginto: number; readonly perDay: number; readonly specialty: number };
  readonly envoy: { readonly dangal: number; readonly ms: number; readonly base: number; readonly perTalino: number; readonly home: number; readonly perKalakalan: number };
  readonly festival: { readonly dangal: number; readonly gain: number; readonly everyDays: number };
  readonly decay: { readonly above: number; readonly afterDays: number };
  readonly status: { readonly hostileBelow: number; readonly waryBelow: number; readonly friendlyFrom: number };
}
export interface TradeRules {
  /** Pantalan level that opens each trade slot. */
  readonly slotLevels: readonly number[];
  readonly units: Readonly<Record<TradeGood, number>>;
  readonly maxUnits: number;
  readonly dailyUnits: number;
  readonly restMs: number;
  readonly base: number;
  readonly perLevel: number;
  readonly perUgnayan: number;
  readonly specialty: number;
  /** For a faction whose specialty cannot be traded. */
  readonly noSpecialty: number;
  readonly best: number;
}
const HOUR = 3_600_000;

export const DIPLOMACY_RULES: DiplomacyRules = { // SYS §19
  unlockKL: 3,
  specialty: { ilaya: 'ginto', dagatPulo: 'kahoy', hagdanan: 'palay', kasultanan: 'bakal', amihan: 'dangal' },
  homes: { bagwis: 'ilaya', marikit: 'ilaya', habagat: 'dagatPulo', alon: 'dagatPulo', lagud: 'hagdanan', salihah: 'kasultanan', agum: 'amihan', anwar: 'kasultanan', nurjana: 'kasultanan', taray: 'amihan', tambuli: 'dagatPulo', naimas: 'amihan', kuyag: 'hagdanan' }, // Bible §14
  limit: 100, dailyGain: 15,
  gift: { ginto: 50, perDay: 5, specialty: 1.5 },
  envoy: { dangal: 20, ms: 4 * HOUR, base: 4, perTalino: 20, home: 2, perKalakalan: 25 },
  festival: { dangal: 60, gain: 8, everyDays: 3 },
  decay: { above: 40, afterDays: 3 },
  request: { accept: 10, decline: -8 },
  requests: { // PROVISIONAL - NOT CANON: SYS §19 calls them scripted, with costs that vary
    ilaya: [{ id: 'ferry', cost: { kahoy: 200 } }, { id: 'tools', cost: { bakal: 100 } }, { id: 'oathFeast', cost: { palay: 250 } }],
    dagatPulo: [{ id: 'crews', cost: { palay: 250 } }, { id: 'nails', cost: { bakal: 100 } }, { id: 'wager', cost: { ginto: 50 } }],
    hagdanan: [{ id: 'wall', cost: { bakal: 100 } }, { id: 'roofs', cost: { kahoy: 200 } }, { id: 'seed', cost: { palay: 250 } }],
    kasultanan: [{ id: 'ribs', house: 'tabid', cost: { kahoy: 200 } }, { id: 'teacher', house: 'lawa', cost: { ginto: 50 } }, { id: 'flood', house: 'ilog', cost: { palay: 250 } }],
    amihan: [{ id: 'looms', cost: { kahoy: 200 } }, { id: 'drought', cost: { palay: 250 } }, { id: 'lamp', cost: { ginto: 50 } }],
  },
  trials: { // PROVISIONAL - NOT CANON, except that the Kasultanan needs two of its three houses
    ilaya: { needed: 1, list: [{ id: 'ledger', cost: { ginto: 300 } }] },
    dagatPulo: { needed: 1, list: [{ id: 'strength', stage: 5 }] },
    hagdanan: { needed: 1, list: [{ id: 'fairness', judged: 10 }] },
    kasultanan: { needed: 2, list: [{ id: 'tabid', house: 'tabid', cost: { kahoy: 400 } }, { id: 'lawa', house: 'lawa', cost: { ginto: 150 } }, { id: 'ilog', house: 'ilog', cost: { palay: 500 } }] },
    amihan: { needed: 1, list: [{ id: 'word', cost: { palay: 300, kahoy: 250 } }] },
  },
  pact: { ugnayan: 50, dangal: 150 },
  guest: { dangal: 150, rarities: ['karaniwan', 'bihira'] }, // SYS §8
  aid: { count: 100, troops: { ilaya: 'bantay', dagatPulo: 'sagwan', hagdanan: 'bantay', kasultanan: 'talim', amihan: 'mamamana' } }, // Bible §7 troop flavor
  status: { hostileBelow: -50, waryBelow: -10, friendlyFrom: 11 },
};
export const TRADE_RULES: TradeRules = { // SYS §4, §21
  slotLevels: [1, 5, 9],
  units: { palay: 1, kahoy: 1.2, bakal: 2.5, ginto: 5 },
  maxUnits: 1500, dailyUnits: 3000, restMs: 2 * HOUR,
  base: 0.9, perLevel: 0.01, perUgnayan: 0.001, specialty: 1.2, noSpecialty: 1.05, best: 1.1,
};
