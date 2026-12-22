import type { HeroId } from '../../content/heroes/roster';
import type { GameRules } from '../../content/game/types';
import { heroJoined } from './posts';
import type { GameState, Outcome } from './state';

/** Fragments from `star` to the next one; null at the highest. */
export const starCost = (rules: GameRules, star: number): number | null => rules.heroStars.cost[star - 1] ?? null;
/** Fragments spent on a hero with this many stars. */
export const starSpent = (rules: GameRules, star: number): number => rules.heroStars.cost.slice(0, star - 1).reduce((a, b) => a + b, 0);

/** SYS §10. PROVISIONAL - NOT CANON: any hero can use any Fragments, so heroes who join for free can gain stars too. */
export function promoteHero<S extends GameState>(rules: GameRules, s: S, id: HeroId): Outcome<S, { readonly star: number }> {
  if (!Object.hasOwn(rules.heroes.roster, id) || !heroJoined(rules.heroes, s, id)) return { ok: false, code: 'HERO_ABSENT' };
  const cost = starCost(rules, s.heroStars[id]);
  if (cost === null) return { ok: false, code: 'MAX_STAR' };
  if (s.summon.fragments < cost) return { ok: false, code: 'NOT_ENOUGH_FRAGMENTS' };
  const star = s.heroStars[id] + 1;
  return { ok: true, star, state: { ...s, summon: { ...s.summon, fragments: s.summon.fragments - cost }, heroStars: { ...s.heroStars, [id]: star } } };
}
