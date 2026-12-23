import type { HeroId } from '../../content/heroes/roster';
import type { GameRules } from '../../content/game/types';
import { countContest } from './contest';
import { countMission } from './missions';
import { heroJoined } from './posts';
import { kingdomLevel, type GameState, type Outcome } from './state';

/** SYS §10: XP to go from `level` to the next one. */
export const xpToNext = (rules: GameRules, level: number): number => Math.round(rules.heroXp.curve[0] * level ** rules.heroXp.curve[1]);
/** Total XP at which `level` begins. */
export function xpAt(rules: GameRules, level: number): number {
  let sum = 0;
  for (let l = 1; l < level; l++) sum += xpToNext(rules, l);
  return sum;
}
/** SYS §10: min(50, 5 × KL). */
export const heroLevelCap = (rules: GameRules, s: GameState): number => Math.min(rules.heroXp.maxLevel, rules.heroXp.levelsPerKL * kingdomLevel(s));
/** XP above the cap is kept and counts once the kingdom grows. PROVISIONAL - NOT CANON. */
export function heroLevel(rules: GameRules, s: GameState, id: HeroId): number {
  const cap = heroLevelCap(rules, s);
  let level = 1;
  for (let left = s.heroXp[id]; level < cap && left >= xpToNext(rules, level); level++) left -= xpToNext(rules, level);
  return level;
}
export const addHeroXp = <S extends GameState>(s: S, id: HeroId, xp: number): S => ({ ...s, heroXp: { ...s.heroXp, [id]: s.heroXp[id] + xp } });

export type AralSize = 'small' | 'medium' | 'large';
const ARAL = { small: 'aralSmall', medium: 'aralMedium', large: 'aralLarge' } as const;
/** How many Aral of this size the hero needs to reach `level`. */
export const aralFor = (rules: GameRules, s: GameState, id: HeroId, level: number, size: AralSize = 'small'): number =>
  Math.max(0, Math.ceil((xpAt(rules, level) - s.heroXp[id]) / rules.heroXp[ARAL[size]]));

/** Spends Aral on a hero. None can be used beyond what reaches the level cap. */
export function useAral<S extends GameState>(rules: GameRules, s: S, id: HeroId, count: number, size: AralSize = 'small'): Outcome<S, { readonly level: number }> {
  if (!Object.hasOwn(rules.heroes.roster, id) || !heroJoined(rules.heroes, s, id)) return { ok: false, code: 'HERO_ABSENT' };
  if (!Number.isSafeInteger(count) || count < 1) return { ok: false, code: 'INVALID_AMOUNT' };
  if (!Object.hasOwn(ARAL, size)) return { ok: false, code: 'INVALID_AMOUNT' };
  const item = ARAL[size];
  const cap = heroLevelCap(rules, s);
  if (count > aralFor(rules, s, id, cap, size)) return { ok: false, code: 'HERO_AT_CAP', amount: cap };
  if (count > s.inventory[item]) return { ok: false, code: 'NOT_ENOUGH_ARAL' };
  const xp = count * rules.heroXp[item];
  const state = addHeroXp(countContest(rules, countMission(rules, { ...s, inventory: { ...s.inventory, [item]: s.inventory[item] - count } }, 'aral', 1), 'xp', xp), id, xp);
  return { ok: true, state, level: heroLevel(rules, state, id) };
}
