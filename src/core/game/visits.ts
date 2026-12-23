import type { ConsortId } from '../../content/court/consorts';
import type { TownId, VisitOption } from '../../content/court/visits';
import type { ResourceId } from '../../content/economy/types';
import type { ChestReward } from '../../content/game/missions';
import type { Cost, GameRules } from '../../content/game/types';
import { arrived } from './consorts';
import { grant, type Granted } from './reward';
import { kingdomLevel, shortfall, type GameState, type Outcome } from './state';

/** `fullAtUtcMs` = when every walk has come back; null = the king has never gone out. */
export interface VisitState { readonly fullAtUtcMs: number | null; readonly met: Readonly<Record<TownId, number>> }
export const newVisits = (rules: GameRules): VisitState => ({ fullAtUtcMs: null, met: Object.fromEntries(townIds(rules).map((id) => [id, 0])) as Record<TownId, number> });
export const townIds = (rules: GameRules): readonly TownId[] => Object.keys(rules.visits.people) as TownId[];

const toFull = (s: GameState, now: number): number => Math.max(0, (s.visits.fullAtUtcMs ?? now) - now);
export const walksLeft = (rules: GameRules, s: GameState, now: number): number => Math.max(0, rules.visits.max - Math.ceil(toFull(s, now) / rules.visits.everyMs));
/** Time until one more walk; 0 = all are here. */
export const nextWalkIn = (rules: GameRules, s: GameState, now: number): number => {
  const ms = toFull(s, now);
  return ms === 0 ? 0 : ms % rules.visits.everyMs || rules.visits.everyMs;
};

/** Who is out in the streets now: those the king knows least, in the order of the list. */
export const outside = (rules: GameRules, s: GameState): readonly TownId[] =>
  [...townIds(rules)].sort((a, b) => s.visits.met[a] - s.visits.met[b]).slice(0, rules.visits.atOnce);

const friends = (rules: GameRules, s: GameState): number => townIds(rules).filter((id) => isFriend(rules, s, id)).length;
/** A woman the king may meet in the streets now; one at a time. */
export const womanOut = (rules: GameRules, s: GameState): ConsortId | null =>
  (Object.keys(rules.consorts.people) as ConsortId[]).find((id) => {
    const { town } = rules.consorts.people[id];
    return town && !arrived(rules, s, id) && (s.consorts[id].street > 0 || friends(rules, s) >= town.friends);
  }) ?? null;
/** One walk spent talking with her. After the last talk she comes to court, because she wants to. */
export function meetInTown<S extends GameState>(rules: GameRules, s: S, id: ConsortId, talk: number, option: number, now: number): Outcome<S, { trust: number; comes: boolean }> {
  if (kingdomLevel(s) < rules.visits.unlockKL) return { ok: false, code: 'NEEDS_KINGDOM_LEVEL', amount: rules.visits.unlockKL };
  if (womanOut(rules, s) !== id || s.consorts[id].street !== talk) return { ok: false, code: 'STORY_LOCKED' };
  const trust = rules.consorts.people[id].town?.talks[talk]?.[option];
  if (trust === undefined) return { ok: false, code: 'STORY_LOCKED' };
  if (walksLeft(rules, s, now) < 1) return { ok: false, code: 'NO_WALKS' };
  const b = s.consorts[id];
  const state: S = { ...s, visits: { ...s.visits, fullAtUtcMs: now + toFull(s, now) + rules.visits.everyMs }, consorts: { ...s.consorts, [id]: { ...b, street: talk + 1, trust: b.trust + trust } } };
  return { ok: true, state, trust, comes: arrived(rules, state, id) };
}

/** The story this person tells next. When all are told, they begin again. */
export const storyOf = (rules: GameRules, s: GameState, id: TownId): number => s.visits.met[id] % rules.visits.people[id].stories.length;
export const isFriend = (rules: GameRules, s: GameState, id: TownId): boolean => s.visits.met[id] >= rules.visits.people[id].stories.length;

const grown = (rules: GameRules, s: GameState, a: VisitOption['gain']): Cost =>
  Object.fromEntries((Object.entries(a ?? {}) as [ResourceId, number][]).map(([k, v]) => [k, k === 'dangal' ? v : v * kingdomLevel(s)]));
export interface VisitOffer { readonly cost: Cost; readonly gain: ChestReward; readonly missing: Cost | null }
export const visitOffers = (rules: GameRules, s: GameState, id: TownId): readonly VisitOffer[] =>
  (rules.visits.people[id].stories[storyOf(rules, s, id)] ?? []).map((o) => {
    const cost = grown(rules, s, o.cost);
    return { cost, gain: { resources: grown(rules, s, o.gain), items: o.items ?? {} }, missing: shortfall(s.economy, cost) ?? null };
  });

/** One walk to one person. `story` guards against answering a story that has already moved on. */
export function visitPerson<S extends GameState>(rules: GameRules, s: S, id: TownId, story: number, option: number, now: number): Outcome<S, { granted: Granted; friend: Granted | null }> {
  if (kingdomLevel(s) < rules.visits.unlockKL) return { ok: false, code: 'NEEDS_KINGDOM_LEVEL', amount: rules.visits.unlockKL };
  if (!outside(rules, s).includes(id) || storyOf(rules, s, id) !== story) return { ok: false, code: 'STORY_LOCKED' };
  const o = visitOffers(rules, s, id)[option];
  if (!o) return { ok: false, code: 'STORY_LOCKED' };
  if (walksLeft(rules, s, now) < 1) return { ok: false, code: 'NO_WALKS' };
  if (o.missing) return { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: o.missing };
  const resources = { ...s.economy.resources };
  for (const [k, v] of Object.entries(o.cost) as [ResourceId, number][]) resources[k] -= v;
  const visits: VisitState = { fullAtUtcMs: now + toFull(s, now) + rules.visits.everyMs, met: { ...s.visits.met, [id]: s.visits.met[id] + 1 } };
  const first = grant(rules, { ...s, economy: { ...s.economy, resources }, visits }, o.gain);
  if (isFriend(rules, s, id) || !isFriend(rules, first.state, id)) return { ok: true, state: first.state, granted: first.granted, friend: null };
  const more = grant(rules, first.state, rules.visits.people[id].friend);
  return { ok: true, state: more.state, granted: first.granted, friend: more.granted };
}
