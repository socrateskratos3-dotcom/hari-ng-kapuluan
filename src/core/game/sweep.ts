import type { GameRules } from '../../content/game/types';
import type { GameState } from './state';

const DAY = 24 * 3_600_000;
export interface SweepState {
  /** Rewarded repeat wins left. */
  readonly bank: number;
  readonly dayIndex: number;
  /** Minutes from local time to UTC when the game began (UTC+8 = -480). Fixed, so travel grants no reset (SYS §27). */
  readonly anchorOffsetMin: number;
}
const shift = (rules: GameRules, anchorOffsetMin: number): number => anchorOffsetMin * 60_000 + rules.repeat.resetHour * 3_600_000;
/** SYS §27: floor((utc - anchorOffset - 04:00) / 24 h). */
export const dayIndexAt = (rules: GameRules, anchorOffsetMin: number, utcMs: number): number =>
  Math.floor((utcMs - shift(rules, anchorOffsetMin)) / DAY);
export const newSweep = (rules: GameRules, anchorOffsetMin: number, utcMs: number): SweepState =>
  ({ bank: rules.repeat.perDay, dayIndex: dayIndexAt(rules, anchorOffsetMin, utcMs), anchorOffsetMin });
export const nextResetUtcMs = (rules: GameRules, s: SweepState): number => (s.dayIndex + 1) * DAY + shift(rules, s.anchorOffsetMin);

/**
 * Adds a day's repeat wins for each reset passed, up to the bank limit. `maxResets` is 1 for time away, which only
 * the device clock vouches for (SYS §27 (3)); the other days are lost. A clock set back changes nothing.
 */
export function refreshSweep<S extends GameState>(rules: GameRules, s: S, nowUtcMs: number, maxResets: number): S {
  const dayIndex = dayIndexAt(rules, s.sweep.anchorOffsetMin, nowUtcMs);
  const passed = dayIndex - s.sweep.dayIndex;
  if (passed <= 0) return s;
  const bank = Math.min(rules.repeat.bankMax, s.sweep.bank + rules.repeat.perDay * Math.min(passed, maxResets));
  return { ...s, sweep: { ...s.sweep, bank, dayIndex } };
}
