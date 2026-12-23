import type { HeroId } from '../../content/heroes/roster';
import type { GameRules } from '../../content/game/types';
import { heroLevel } from './hero-level';
import { heroJoined } from './posts';
import type { GameState, Outcome } from './state';
import { isFriend, townIds } from './visits';

/** true = wears the second outfit; false = has worn it; missing = never tried. */
export type Outfits = Readonly<Partial<Record<HeroId, boolean>>>;
export interface OutfitProgress { readonly have: number; readonly need: number; readonly earned: boolean }

/** How far the hero is from the second outfit; null = there is none yet. */
export function outfitProgress(rules: GameRules, s: GameState, id: HeroId): OutfitProgress | null {
  const n = rules.outfits[id];
  if (!n) return null;
  const have = {
    level: () => heroLevel(rules, s, id), weapon: () => s.weapons[id], friends: () => townIds(rules).filter((t) => isFriend(rules, s, t)).length,
    stage: () => ((s.stageStars[n.value - 1] ?? 0) > 0 ? n.value : Math.min(n.value - 1, s.stageStars.filter((x) => x > 0).length)),
    hard: () => s.challenge.hard.filter((x) => x > 0).length, floor: () => s.challenge.floor, stars: () => s.heroStars[id],
  }[n.kind]();
  return { have: Math.min(have, n.value), need: n.value, earned: heroJoined(rules.heroes, s, id) && have >= n.value };
}
/** Changes clothes. It never changes strength. */
export function wearOutfit<S extends GameState>(rules: GameRules, s: S, id: HeroId, second: boolean): Outcome<S> {
  if (!Object.hasOwn(rules.heroes.roster, id) || !outfitProgress(rules, s, id)?.earned) return { ok: false, code: 'NOT_READY' };
  return { ok: true, state: { ...s, outfits: { ...s.outfits, [id]: second } } };
}
