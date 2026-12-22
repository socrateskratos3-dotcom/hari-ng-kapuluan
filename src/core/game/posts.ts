import type { HeroId, HeroRules } from '../../content/heroes/roster';
import type { GameBuildingId, GameRules } from '../../content/game/types';
import { NO_BONUSES, type ProductionBonuses } from '../economy/types';
import { trySpend } from '../economy/rates';
import { heroLevel } from './hero-level';
import { buildingLevel, kingdomLevel, shortfall, type GameState, type Outcome } from './state';

export const heroJoined = (r: HeroRules, s: GameState, id: HeroId): boolean => {
  const { joinsAfterStage: n } = r.roster[id];
  if (n === null) return s.summon.called.includes(id) || Object.values(s.ties).some((t) => t.guest === id);
  return n === 0 || (s.stageStars[n - 1] ?? 0) > 0;
};
export const seatCount = (r: HeroRules, s: GameState): number => r.seatsKL.filter((kl) => kingdomLevel(s) >= kl).length;
export const postOf = (s: GameState, id: HeroId): GameBuildingId | null =>
  (Object.keys(s.posts.seats) as GameBuildingId[]).find((b) => s.posts.seats[b] === id) ?? null;

/** Index of the heir this hero is teaching. */
export const tutorOf = (s: GameState, id: HeroId): number | null => {
  const i = s.heirs.findIndex((h) => h.tutor?.hero === id);
  return i < 0 ? null : i;
};

/** The captain of a ship at sea or an envoy on a journey, until they are welcomed home. */
export const isAway = (s: GameState, id: HeroId): boolean =>
  s.sea.ships.some((x) => x.voyage?.captain === id) || Object.values(s.ties).some((t) => t.envoy?.hero === id);

/** SYS §13: A = min(0.30, (RarityBase + 0.0005 × HeroLevel) × AffinityMult). */
export function advisorBonus(r: HeroRules, id: HeroId, building: GameBuildingId, level: number): number {
  const post = r.posts[building];
  if (!post) return 0;
  const h = r.roster[id];
  const mult = h.heroClass === post.affinity ? r.affinityMult : r.otherMult;
  return Math.min(r.maxBonus, (r.rarityBase[h.rarity] + r.perLevel * level) * mult);
}

export function postBonuses(rules: GameRules, s: GameState): { production: ProductionBonuses; trainingTime: number; craftCost: number } {
  const r = rules.heroes;
  const all = { ...NO_BONUSES, trainingTime: 0, craftCost: 0 };
  for (const [b, id] of Object.entries(s.posts.seats) as [GameBuildingId, HeroId][]) {
    const post = r.posts[b];
    if (post) all[post.bonus] += advisorBonus(r, id, b, heroLevel(rules, s, id));
  }
  const { trainingTime, craftCost, ...production } = all;
  return { production, trainingTime, craftCost };
}

/** Milliseconds until the next free appointment; 0 = free now. */
export const freeMoveIn = (r: HeroRules, s: GameState, now: number): number =>
  s.posts.lastFreeUtcMs === null ? 0 : Math.max(0, s.posts.lastFreeUtcMs + r.freeMoveEveryMs - now);

/** Puts a hero in charge of a building, moving them from any other post and replacing whoever held this one. */
export function appoint<S extends GameState>(rules: GameRules, s: S, building: GameBuildingId, id: HeroId, now: number): Outcome<S> {
  const r = rules.heroes;
  if (!Object.hasOwn(r.posts, building) || !Object.hasOwn(r.roster, id) || !heroJoined(r, s, id)) return { ok: false, code: 'HERO_ABSENT' };
  const seats = seatCount(r, s);
  if (seats === 0) return { ok: false, code: 'NEEDS_KINGDOM_LEVEL', amount: r.seatsKL[0] ?? 0 };
  if (buildingLevel(s, building) < 1) return { ok: false, code: 'NEEDS_BUILDING', building, amount: 1 };
  if (s.posts.seats[building] === id) return { ok: false, code: 'ALREADY_POSTED' };
  if (tutorOf(s, id) !== null || isAway(s, id)) return { ok: false, code: 'HERO_BUSY' };
  const kept = Object.fromEntries(Object.entries(s.posts.seats).filter(([b, h]) => b !== building && h !== id));
  if (Object.keys(kept).length >= seats) return { ok: false, code: 'SEATS_FULL' };
  const free = freeMoveIn(r, s, now) === 0;
  const cost = { dangal: r.moveDangal };
  const economy = free ? s.economy : trySpend(s.economy, cost);
  if (!economy) return { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, cost) ?? {} };
  return { ok: true, state: { ...s, economy, posts: { seats: { ...kept, [building]: id }, lastFreeUtcMs: free ? now : s.posts.lastFreeUtcMs } } };
}

/** Calling a hero back is always free, so a posted commander can never block the campaign. PROVISIONAL - NOT CANON. */
export function recall<S extends GameState>(s: S, building: GameBuildingId): Outcome<S> {
  if (!Object.hasOwn(s.posts.seats, building)) return { ok: false, code: 'HERO_ABSENT' };
  const { [building]: _gone, ...seats } = s.posts.seats;
  return { ok: true, state: { ...s, posts: { ...s.posts, seats } } };
}
