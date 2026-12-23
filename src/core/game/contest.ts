import type { ContestId, ContestSource } from '../../content/game/contest';
import type { ChestReward } from '../../content/game/missions';
import type { GameRules } from '../../content/game/types';
import { addGranted, grant, type Granted } from './reward';
import { kingdomLevel, type GameState, type Outcome } from './state';
import { weekOf } from './week';

/** The weekly contest. Points count for the week of `sweep.dayIndex` only. */
export interface ContestState {
  readonly week: number;
  readonly points: number;
  /** The lasting power when it was last measured this week; null before the first time. */
  readonly base: number | null;
  /** Chests opened this week, by their place in the list. */
  readonly opened: readonly number[];
  /** The latest week whose ranking prize was taken; 0 = none yet. */
  readonly prized: number;
}
export const contestIn = (rules: GameRules, week: number): ContestId => rules.contest.order[week % rules.contest.order.length]!;
const fresh = (s: GameState): ContestState => ({ week: weekOf(s.sweep.dayIndex), points: 0, base: null, opened: [], prized: s.contest?.prized ?? 0 });
/** This week's points: a new week starts from nothing. */
export const contestNow = (s: GameState): ContestState => (s.contest?.week === weekOf(s.sweep.dayIndex) ? s.contest : fresh(s));
export const contestOpen = (rules: GameRules, s: GameState): boolean => kingdomLevel(s) >= rules.contest.unlockKL;

/** Counts something the player did, if this week's contest is about it. */
export function countContest<S extends GameState>(rules: GameRules, s: S, what: ContestSource, amount: number): S {
  const c = contestNow(s);
  const n = Math.floor((rules.contest.all[contestIn(rules, c.week)].points[what] ?? 0) * amount);
  return n > 0 && contestOpen(rules, s) ? { ...s, contest: { ...c, points: c.points + n } } : s;
}
/** In the week of power, every rise of the lasting power brings points, and a loss takes none away. `power` is what it is now. */
export function countPower<S extends GameState>(rules: GameRules, s: S, power: () => number): S {
  const c = contestNow(s);
  if (!contestOpen(rules, s) || contestIn(rules, c.week) !== 'lakas') return s;
  const now = power();
  return now === c.base ? s : { ...s, contest: { ...c, base: now, points: c.points + (c.base === null ? 0 : Math.max(0, now - c.base)) } };
}

export const contestChestReady = (rules: GameRules, c: ContestState, i: number): boolean =>
  c.points >= (rules.contest.all[contestIn(rules, c.week)].goals[i] ?? Infinity) && !c.opened.includes(i);
export function openContestChest<S extends GameState>(rules: GameRules, s: S, i: number): Outcome<S, { readonly granted: Granted }> {
  const c = contestNow(s);
  if (!contestChestReady(rules, c, i)) return { ok: false, code: 'NOT_READY' };
  const { state, granted } = grant(rules, s, rules.contest.chests[i]!);
  return { ok: true, state: { ...state, contest: { ...c, opened: [...c.opened, i] } }, granted };
}
/** When a week is over, chests that were earned but not opened are given. */
export function closeContest<S extends GameState>(rules: GameRules, s: S): { readonly state: S; readonly owed: Granted | null } {
  const c = s.contest;
  if (!c || c.week === weekOf(s.sweep.dayIndex)) return { state: s, owed: null };
  let state: S = s;
  let owed: Granted | null = null;
  rules.contest.chests.forEach((chest, i) => {
    if (!contestChestReady(rules, c, i)) return;
    const r = grant(rules, state, chest);
    state = r.state;
    owed = addGranted(owed, r.granted);
  });
  return { state: { ...state, contest: fresh(s) }, owed };
}

/** The prize for a place in the ranking of a finished week. */
export const placePrize = (rules: GameRules, place: number): ChestReward => rules.contest.prizes.find((p) => p.to === null || place <= p.to)!.reward;
/** Takes it once. Weeks only grow, so an older one can never be taken again. */
export function takeContestPrize<S extends GameState>(rules: GameRules, s: S, week: number, place: number): Outcome<S, { readonly granted: Granted }> {
  const c = contestNow(s);
  if (!Number.isSafeInteger(week) || !Number.isSafeInteger(place) || place < 1 || week <= c.prized || week >= c.week) return { ok: false, code: 'NOT_READY' };
  const { state, granted } = grant(rules, s, placePrize(rules, place));
  return { ok: true, state: { ...state, contest: { ...c, prized: week } }, granted };
}

const isCount = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
export function isContest(rules: GameRules, x: unknown): x is ContestState {
  if (typeof x !== 'object' || x === null) return false;
  const c = x as Partial<Record<keyof ContestState, unknown>>;
  if (!isCount(c.week) || !isCount(c.points) || (c.base !== null && !isCount(c.base)) || !isCount(c.prized) || (c.prized > 0 && c.prized >= c.week) || !Array.isArray(c.opened)) return false;
  const { goals } = rules.contest.all[contestIn(rules, c.week)];
  return new Set(c.opened).size === c.opened.length && c.opened.every((i) => isCount(i) && i < goals.length && (c.points as number) >= goals[i]!);
}
