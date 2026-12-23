import type { Attributes } from '../../content/battle/types';
import type { ConsortId } from '../../content/court/consorts';
import type { HeroId } from '../../content/heroes/roster';
import type { GameRules } from '../../content/game/types';
import { trySpend } from '../economy/rates';
import { arrived, bondLevel } from './consorts';
import { heroJoined } from './posts';
import { shortfall, type Bond, type GameState, type Outcome, type Refusal } from './state';

/** A room, a title and a hero to stand behind are for a consort, or for a friend who decided to stay. */
export const atCourt = (rules: GameRules, s: GameState, id: ConsortId): boolean => Object.hasOwn(rules.consorts.people, id) && arrived(rules, s, id) && s.consorts[id].status !== 'guest';
const LOCKED: Refusal = { ok: false, code: 'STORY_LOCKED' };
const change = <S extends GameState>(s: S, id: ConsortId, to: Partial<Bond>): S => ({ ...s, consorts: { ...s.consorts, [id]: { ...s.consorts[id], ...to } } });

function give<S extends GameState>(rules: GameRules, s: S, id: ConsortId, what: 'room' | 'title'): Outcome<S> {
  const { level, cost } = rules.family[what];
  if (!atCourt(rules, s, id) || s.consorts[id][what] || bondLevel(rules, s.consorts[id].bond) < level) return LOCKED;
  const economy = trySpend(s.economy, cost);
  if (!economy) return { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, cost) ?? {} };
  return { ok: true, state: change({ ...s, economy }, id, { [what]: true }) };
}
export const makeRoom = <S extends GameState>(rules: GameRules, s: S, id: ConsortId): Outcome<S> => give(rules, s, id, 'room');
export const giveTitle = <S extends GameState>(rules: GameRules, s: S, id: ConsortId): Outcome<S> => give(rules, s, id, 'title');

/** She chooses one hero, and each hero has at most one woman of the court behind them. She may choose again at any time. */
export function standBehind<S extends GameState>(rules: GameRules, s: S, id: ConsortId, hero: HeroId | null): Outcome<S> {
  if (!atCourt(rules, s, id)) return LOCKED;
  if (hero !== null && (!Object.hasOwn(rules.heroes.roster, hero) || !heroJoined(rules.heroes, s, hero))) return { ok: false, code: 'HERO_ABSENT' };
  const before = hero === null ? null : supporterOf(s, hero);
  return { ok: true, state: change(before && before !== id ? change(s, before, { hero: null }) : s, id, { hero }) };
}
export const supporterOf = (s: GameState, hero: HeroId): ConsortId | null => (Object.keys(s.consorts) as ConsortId[]).find((id) => s.consorts[id].hero === hero) ?? null;
/** How much her first attribute grows, as a fraction. */
export const supportOf = (rules: GameRules, s: GameState, id: ConsortId): number => {
  const { support: u, title } = rules.family;
  return u.base + (bondLevel(rules, s.consorts[id].bond) - 1) * u.perLevel + (s.consorts[id].title ? title.support : 0);
};
/** What the woman behind this hero adds to one attribute, as a fraction. */
export function supportFor(rules: GameRules, s: GameState, hero: HeroId, k: keyof Attributes): number {
  const her = supporterOf(s, hero);
  if (!her) return 0;
  const [first, second] = rules.family.support.skills[her];
  return k === first ? supportOf(rules, s, her) : k === second ? supportOf(rules, s, her) / 2 : 0;
}
