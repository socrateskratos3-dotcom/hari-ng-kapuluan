import type { ChestReward } from '../../content/game/missions';
import type { GameRules } from '../../content/game/types';
import { addGranted, grant, type Granted } from './reward';
import type { GameState, Outcome } from './state';

/** `gifts`: the last level whose gift was taken. Level 1 has none. */
export interface RulerState { readonly xp: number; readonly gifts: number }
export const NEW_RULER: RulerState = { xp: 0, gifts: 1 };

/** SYS §1: XP to go from `level` to the next one. */
export const rulerXpToNext = (rules: GameRules, level: number): number => Math.round(rules.ruler.curve[0] * level ** rules.ruler.curve[1]);
/** Total XP at which `level` begins. */
export function rulerXpAt(rules: GameRules, level: number): number {
  let sum = 0;
  for (let l = 1; l < level; l++) sum += rulerXpToNext(rules, l);
  return sum;
}
export function rulerLevelAt(rules: GameRules, xp: number): number {
  let level = 1;
  for (let left = xp; level < rules.ruler.maxLevel && left >= rulerXpToNext(rules, level); level++) left -= rulerXpToNext(rules, level);
  return level;
}
export const rulerLevel = (rules: GameRules, s: GameState): number => rulerLevelAt(rules, s.ruler.xp);
export const rulerBonus = (rules: GameRules, s: GameState): number => rulerLevel(rules, s) * rules.ruler.perLevel;
export const builderCount = (rules: GameRules, s: GameState): 1 | 2 => (rulerLevel(rules, s) >= rules.ruler.secondBuilder ? 2 : 1);

export const addRulerXp = <S extends GameState>(s: S, xp: number): S => (xp > 0 ? { ...s, ruler: { ...s.ruler, xp: s.ruler.xp + xp } } : s);
export const buildXp = (rules: GameRules, toLevel: number): number => rules.ruler.xp.build * toLevel;
export const firstWinXp = (rules: GameRules, stage: number): number => rules.ruler.xp.firstWin[0] + rules.ruler.xp.firstWin[1] * stage;

export const rulerGift = (rules: GameRules, level: number): ChestReward => (level % rules.ruler.greatEvery === 0 ? rules.ruler.greatGift : rules.ruler.gift);
/** Takes the gifts of every level reached since the last time. */
export function takeRulerGifts<S extends GameState>(rules: GameRules, s: S): Outcome<S, { readonly granted: Granted }> {
  const level = rulerLevel(rules, s);
  let state = s;
  let granted: Granted | null = null;
  for (let l = s.ruler.gifts + 1; l <= level; l++) {
    const r = grant(rules, state, rulerGift(rules, l));
    state = r.state;
    granted = addGranted(granted, r.granted);
  }
  return granted ? { ok: true, state: { ...state, ruler: { ...state.ruler, gifts: level } }, granted } : { ok: false, code: 'NOT_READY' };
}
