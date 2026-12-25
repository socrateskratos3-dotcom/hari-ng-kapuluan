import type { AniGoodId } from '../../content/game/festival';
import type { GameRules } from '../../content/game/types';
import { countContest } from './contest';
import { withoutBanner } from './looks';
import { grant, type Granted } from './reward';
import type { GameState, Outcome, Refusal } from './state';
import { weekOf } from './week';

/** Pista ng Ani (SYS §25). `week` is the week these marks belong to; null = none yet. */
export interface FestivalState {
  readonly week: number | null;
  readonly marks: number;
  readonly earned: number;
  /** Palay harvested on `day`. */
  readonly day: number;
  readonly grain: number;
  readonly decree: boolean;
  readonly bought: Readonly<Partial<Record<AniGoodId, number>>>;
}
export interface BannerState { readonly owned: boolean; readonly hung: boolean }
export const NEW_FESTIVAL: FestivalState = { week: null, marks: 0, earned: 0, day: 0, grain: 0, decree: false, bought: {} };
export const NO_BANNER: BannerState = { owned: false, hung: false };
const CLOSED: Refusal = { ok: false, code: 'FESTIVAL_CLOSED' };

const isFestival = (rules: GameRules, week: number): boolean => week % rules.festival.everyWeeks === rules.festival.offset;
export const festivalOpen = (rules: GameRules, s: GameState): boolean => isFestival(rules, weekOf(s.sweep.dayIndex));
/** Weeks until it begins; 0 = now. */
export const weeksToFestival = (rules: GameRules, s: GameState): number =>
  (((rules.festival.offset - weekOf(s.sweep.dayIndex)) % rules.festival.everyWeeks) + rules.festival.everyWeeks) % rules.festival.everyWeeks;
/** This festival's marks: a new one starts from nothing. */
export const festivalNow = (s: GameState): FestivalState => (s.festival.week === weekOf(s.sweep.dayIndex) ? s.festival : { ...NEW_FESTIVAL, week: weekOf(s.sweep.dayIndex) });
export const decreeOn = (rules: GameRules, s: GameState): boolean => festivalOpen(rules, s) && festivalNow(s).decree;

const add = <S extends GameState>(s: S, f: FestivalState, n: number): S => ({ ...s, festival: { ...f, marks: f.marks + n, earned: f.earned + n } });
export const countHatol = <S extends GameState>(rules: GameRules, s: S): S => (festivalOpen(rules, s) ? add(s, festivalNow(s), rules.festival.marks.hatol) : s);
/** A gift to family or to a people: for the festival, and for the weekly contest. */
export function countGift<S extends GameState>(rules: GameRules, before: S): S {
  const s = countContest(rules, before, 'bond', 1);
  return festivalOpen(rules, s) ? add(s, festivalNow(s), rules.festival.marks.gift) : s;
}
export const grainMarks = (rules: GameRules, grain: number): number => Math.min(rules.festival.marks.palayPerDay, Math.floor(grain / rules.festival.marks.palayEach));
export function countGrain<S extends GameState>(rules: GameRules, s: S, palay: number): S {
  if (!festivalOpen(rules, s) || palay <= 0) return s;
  const f = festivalNow(s);
  const was = f.day === s.sweep.dayIndex ? f.grain : 0;
  return add(s, { ...f, day: s.sweep.dayIndex, grain: was + palay }, grainMarks(rules, was + palay) - grainMarks(rules, was));
}

export function proclaim<S extends GameState>(rules: GameRules, s: S): Outcome<S> {
  if (!festivalOpen(rules, s)) return CLOSED;
  const f = festivalNow(s);
  return f.decree || f.earned < rules.festival.decreeAt ? { ok: false, code: 'NOT_READY' } : { ok: true, state: { ...s, festival: { ...f, decree: true } } };
}
export function buyWithMarks<S extends GameState>(rules: GameRules, s: S, id: AniGoodId): Outcome<S, { readonly granted: Granted }> {
  if (!festivalOpen(rules, s) || !Object.hasOwn(rules.festival.shop, id)) return CLOSED;
  const { price, limit, reward } = rules.festival.shop[id];
  const f = festivalNow(s);
  if ((f.bought[id] ?? 0) >= limit || (reward === null && s.banner.owned)) return { ok: false, code: 'SOLD_OUT' };
  if (f.marks < price) return { ok: false, code: 'NOT_ENOUGH_MARKS' };
  const paid: S = { ...s, festival: { ...f, marks: f.marks - price, bought: { ...f.bought, [id]: (f.bought[id] ?? 0) + 1 } } };
  if (!reward) return { ok: true, state: { ...withoutBanner(rules, paid), banner: { owned: true, hung: true } }, granted: { resources: {}, items: {} } };
  const { state, granted } = grant(rules, paid, reward);
  return { ok: true, state, granted };
}
export const hangBanner = <S extends GameState>(rules: GameRules, s: S, hung: boolean): Outcome<S> => (s.banner.owned ? { ok: true, state: { ...(hung ? withoutBanner(rules, s) : s), banner: { owned: true, hung } } } : { ok: false, code: 'NOT_READY' });

/** After the festival, the marks left become Ginto. */
export function closeFestival<S extends GameState>(rules: GameRules, s: S): { readonly state: S; readonly owed: Granted | null } {
  if (s.festival.week === null || s.festival.week === weekOf(s.sweep.dayIndex)) return { state: s, owed: null };
  const cleared: S = { ...s, festival: NEW_FESTIVAL };
  if (s.festival.marks === 0) return { state: cleared, owed: null };
  const { state, granted } = grant(rules, cleared, { resources: { ginto: s.festival.marks * rules.festival.gintoEach }, items: {} });
  return { state, owed: granted };
}
