import type { FactionId } from '../../content/game/diplomacy';
import type { WeeklyId } from '../../content/game/missions';
import type { GameRules } from '../../content/game/types';
import { addGranted, grant, type Granted } from './reward';
import { buildingLevel, kingdomLevel, type GameState, type Outcome } from './state';

/** SYS §24: the weekly missions. The week follows from `sweep.dayIndex`, so there is no second clock. */
export interface WeekState {
  readonly wins: number;
  readonly voyages: number;
  /** Ugnayan gained this week with each people. */
  readonly bonds: Readonly<Partial<Record<FactionId, number>>>;
  readonly claimed: readonly WeeklyId[];
}
/** SYS §24: the login calendar. `day` = gifts taken in this round, `last` = the day of the latest one. */
export interface LoginState { readonly day: number; readonly last: number | null }
export const NEW_WEEK: WeekState = { wins: 0, voyages: 0, bonds: {}, claimed: [] };
export const NEW_LOGIN: LoginState = { day: 0, last: null };

/** PROVISIONAL - NOT CANON: weeks begin on Monday. Day 0 of the day index is a Thursday. */
export const weekOf = (dayIndex: number): number => Math.floor((dayIndex + 3) / 7);
/** Whole days after today before the new week. */
export const daysToNewWeek = (dayIndex: number): number => (weekOf(dayIndex) + 1) * 7 - 3 - dayIndex - 1;

export const weeklyProgress = (w: WeekState, id: WeeklyId): number =>
  (id === 'win' ? w.wins : id === 'expedition' ? w.voyages : Math.max(0, ...Object.values(w.bonds)));
export const countWin = <S extends GameState>(s: S): S => ({ ...s, week: { ...s.week, wins: s.week.wins + 1 }, feats: { ...s.feats, wins: s.feats.wins + 1 } });
export const countVoyage = <S extends GameState>(s: S): S => ({ ...s, week: { ...s.week, voyages: s.week.voyages + 1 }, feats: { ...s.feats, voyages: s.feats.voyages + 1 } });
export const countBond = <S extends GameState>(s: S, f: FactionId, gain: number): S =>
  (gain > 0 ? { ...s, week: { ...s.week, bonds: { ...s.week.bonds, [f]: (s.week.bonds[f] ?? 0) + gain } } } : s);

export const weeklyOpen = (rules: GameRules, s: GameState, id: WeeklyId): boolean => {
  const { needs, needsKL } = rules.missions.weekly.pool[id];
  return kingdomLevel(s) >= needsKL && (!needs || buildingLevel(s, needs) > 0);
};
export function claimWeekly<S extends GameState>(rules: GameRules, s: S, id: WeeklyId): Outcome<S, { readonly granted: Granted }> {
  const { pool, reward } = rules.missions.weekly;
  if (!Object.hasOwn(pool, id) || s.week.claimed.includes(id) || !weeklyOpen(rules, s, id) || weeklyProgress(s.week, id) < pool[id].target) return { ok: false, code: 'NOT_READY' };
  const { state, granted } = grant(rules, s, reward);
  return { ok: true, state: { ...state, week: { ...s.week, claimed: [...s.week.claimed, id] } }, granted };
}
/** Gives what the old week still owed, and starts a new one when a Monday has come. */
export function refreshWeek<S extends GameState>(rules: GameRules, s: S, lastDay: number): { readonly state: S; readonly owed: Granted | null } {
  if (weekOf(s.sweep.dayIndex) === weekOf(lastDay)) return { state: s, owed: null };
  let state = s;
  let owed: Granted | null = null;
  for (const id of Object.keys(rules.missions.weekly.pool) as WeeklyId[]) {
    const r = claimWeekly(rules, state, id);
    if (r.ok) { state = r.state; owed = addGranted(owed, r.granted); }
  }
  return { state: { ...state, week: NEW_WEEK }, owed };
}

export const loginReady = (s: GameState): boolean => s.login.last === null || s.login.last < s.sweep.dayIndex;
/** One gift a day. A missed day only pauses the calendar. */
export function claimLogin<S extends GameState>(rules: GameRules, s: S): Outcome<S, { readonly granted: Granted }> {
  const gift = rules.missions.login[s.login.day];
  if (!gift || !loginReady(s)) return { ok: false, code: 'NOT_READY' };
  const { state, granted } = grant(rules, s, gift);
  return { ok: true, state: { ...state, login: { day: (s.login.day + 1) % rules.missions.login.length, last: s.sweep.dayIndex } }, granted };
}
