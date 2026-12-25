import type { DestinationId } from '../../content/game/sea';
import type { GameRules } from '../../content/game/types';
import { looksOf, showLook } from './looks';
import { addGranted, grant, type Granted } from './reward';
import type { GameState, Outcome } from './state';
import { daysToNewWeek, weekOf } from './week';

/** The Habagat Voyage (SYS §25). `opened` holds the places of the chests taken. */
export interface HabagatState { readonly week: number; readonly points: number; readonly opened: readonly number[] }
export interface HabagatGift { readonly granted: Granted; readonly fragments: number; readonly flag: boolean }

/** In its week ships can still come home after the five days, and chests can be opened. */
export const habagatWeek = (rules: GameRules, s: GameState): boolean => weekOf(s.sweep.dayIndex) % rules.habagat.everyWeeks === rules.habagat.offset;
/** Days left to set sail with the wind; 0 = not now. */
export const habagatDays = (rules: GameRules, s: GameState): number => (habagatWeek(rules, s) ? Math.max(0, daysToNewWeek(s.sweep.dayIndex) + 1 - (7 - rules.habagat.days)) : 0);
export const weeksToHabagat = (rules: GameRules, s: GameState): number =>
  (((rules.habagat.offset - weekOf(s.sweep.dayIndex)) % rules.habagat.everyWeeks) + rules.habagat.everyWeeks) % rules.habagat.everyWeeks;
export const habagatBonus = (rules: GameRules, s: GameState): number => (habagatDays(rules, s) > 0 ? rules.habagat.bonus : 0);
export const habagatNow = (s: GameState): HabagatState => (s.habagat?.week === weekOf(s.sweep.dayIndex) ? s.habagat : { week: weekOf(s.sweep.dayIndex), points: 0, opened: [] });

export const habagatPoints = (rules: GameRules, to: DestinationId, success: boolean): number => Math.floor(rules.habagat.points[to] * (success ? 1 : rules.habagat.failed));
/** A ship that left with the wind is home. */
export function countHabagat<S extends GameState>(rules: GameRules, s: S, points: number): S {
  if (!habagatWeek(rules, s) || points === 0) return s;
  const h = habagatNow(s);
  return { ...s, habagat: { ...h, points: h.points + points } };
}
export const habagatReady = (rules: GameRules, h: HabagatState, i: number): boolean => !h.opened.includes(i) && h.points >= (rules.habagat.chests[i]?.at ?? Infinity);

function open<S extends GameState>(rules: GameRules, s: S, h: HabagatState, i: number): { readonly state: S; readonly gift: HabagatGift } {
  const { reward, fragments, flag, again } = rules.habagat.chests[i]!;
  const l = looksOf(s);
  const isNew = flag !== undefined && !l.owned.includes(flag);
  const { state, granted } = grant(rules, s, flag && !isNew ? again ?? reward : reward);
  // Fragments from the sea are counted in one place, whatever brought them.
  let next: S = { ...state, habagat: { ...h, opened: [...h.opened, i] }, sea: { ...state.sea, fragments: state.sea.fragments + fragments }, summon: { ...state.summon, fragments: state.summon.fragments + fragments } };
  if (flag && isNew) {
    const shown = showLook(rules, { ...next, looks: { ...l, owned: [...l.owned, flag] } }, flag, true);
    if (shown.ok) next = shown.state;
  }
  return { state: next, gift: { granted, fragments, flag: isNew } };
}
export function openHabagat<S extends GameState>(rules: GameRules, s: S, i: number): Outcome<S, { readonly gift: HabagatGift }> {
  const h = habagatNow(s);
  return habagatWeek(rules, s) && habagatReady(rules, h, i) ? { ok: true, ...open(rules, s, h, i) } : { ok: false, code: 'NOT_READY' };
}
/** After the week, chests that were earned open by themselves. */
export function closeHabagat<S extends GameState>(rules: GameRules, s: S): { readonly state: S; readonly owed: Granted | null } {
  if (!s.habagat || s.habagat.week === weekOf(s.sweep.dayIndex)) return { state: s, owed: null };
  let state = s;
  let owed: Granted | null = null;
  rules.habagat.chests.forEach((_, i) => {
    if (!habagatReady(rules, state.habagat!, i)) return;
    const r = open(rules, state, state.habagat!, i);
    state = r.state;
    owed = addGranted(owed, r.gift.granted);
  });
  const { habagat: _gone, ...rest } = state;
  return { state: rest as unknown as S, owed };
}
export function isHabagat(rules: GameRules, x: unknown): x is HabagatState {
  const h = x as HabagatState | null;
  const count = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;
  return typeof h === 'object' && h !== null && Number.isSafeInteger(h.week) && h.week % rules.habagat.everyWeeks === rules.habagat.offset && count(h.points) &&
    Array.isArray(h.opened) && new Set(h.opened).size === h.opened.length && h.opened.every((i) => count(i) && i < rules.habagat.chests.length && h.points >= rules.habagat.chests[i]!.at);
}
