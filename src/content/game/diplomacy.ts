import type { ResourceId } from '../economy/types';
import type { HeroId } from '../heroes/roster';

/** Bible §6: the five regional factions. All are invented, each inspired by a real culture group. */
export type FactionId = 'ilaya' | 'dagatPulo' | 'hagdanan' | 'kasultanan' | 'amihan';
export type TradeGood = Exclude<ResourceId, 'dangal'>;
export interface DiplomacyRules {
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
  homes: { bagwis: 'ilaya', marikit: 'ilaya', habagat: 'dagatPulo', alon: 'dagatPulo', lagud: 'hagdanan' }, // Bible §14
  limit: 100, dailyGain: 15,
  gift: { ginto: 50, perDay: 5, specialty: 1.5 },
  envoy: { dangal: 20, ms: 4 * HOUR, base: 4, perTalino: 20, home: 2, perKalakalan: 25 },
  festival: { dangal: 60, gain: 8, everyDays: 3 },
  decay: { above: 40, afterDays: 3 },
  status: { hostileBelow: -50, waryBelow: -10, friendlyFrom: 11 },
};
export const TRADE_RULES: TradeRules = { // SYS §4, §21
  slotLevels: [1, 5, 9],
  units: { palay: 1, kahoy: 1.2, bakal: 2.5, ginto: 5 },
  maxUnits: 1500, dailyUnits: 3000, restMs: 2 * HOUR,
  base: 0.9, perLevel: 0.01, perUgnayan: 0.001, specialty: 1.2, noSpecialty: 1.05, best: 1.1,
};
