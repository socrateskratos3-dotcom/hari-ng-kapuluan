import type { HeroId } from '../../content/heroes/roster';
import type { Isle, IsleId, IsleOption, IsleTaleId } from '../../content/game/isles';
import type { GameRules } from '../../content/game/types';
import { commanderFor } from './leader';
import { heroJoined } from './posts';
import { grant, type Granted } from './reward';
import { kingdomLevel, type GameState, type Outcome, type Refusal } from './state';

/** `tiles`: one sign for each place, 0 = in the mist, 1 = found, but something waits there, 2 = done. `at` = where the guide stands. */
export interface IsleState { readonly tiles: string; readonly at: number }
/** `fullAtUtcMs` = when all baon is back; `guide` = the hero who goes ahead, or null for the leader. */
export interface IslesState { readonly fullAtUtcMs: number | null; readonly guide: HeroId | null; readonly seen: Readonly<Partial<Record<IsleId, IsleState>>> }
const NONE: IslesState = { fullAtUtcMs: null, guide: null, seen: {} };
export const islesOf = (s: GameState): IslesState => s.isles ?? NONE;
export const isleIds = (rules: GameRules): readonly IsleId[] => Object.keys(rules.isles.all) as IsleId[];

const toFull = (s: GameState, now: number): number => Math.max(0, (islesOf(s).fullAtUtcMs ?? now) - now);
export const baonLeft = (rules: GameRules, s: GameState, now: number): number => Math.max(0, rules.isles.baon.max - Math.ceil(toFull(s, now) / rules.isles.baon.everyMs));
/** Time until one more baon; 0 = the bag is full. */
export const nextBaonIn = (rules: GameRules, s: GameState, now: number): number => { const ms = toFull(s, now); return ms === 0 ? 0 : ms % rules.isles.baon.everyMs || rules.isles.baon.everyMs; };
/** Eats one baon. */
export const eatBaon = <S extends GameState>(rules: GameRules, s: S, now: number): S => ({ ...s, isles: { ...islesOf(s), fullAtUtcMs: now + toFull(s, now) + rules.isles.baon.everyMs } });

export type Place = 'sea' | 'landing' | 'path' | 'find' | 'tale' | 'battle' | 'chief';
const SIGN: Readonly<Record<string, Place>> = { '~': 'sea', S: 'landing', '.': 'path', f: 'find', t: 'tale', x: 'battle', b: 'chief' };
export const placesOf = (isle: Isle): readonly Place[] => [...isle.rows.join('')].map((c) => SIGN[c] ?? 'sea');
/** Which find, tale or battle of the island is at this place. */
export function nthAt(isle: Isle, tile: number): number {
  const all = placesOf(isle);
  return all[tile] === 'chief' ? isle.battles.length - 1 : all.slice(0, tile).filter((p) => p === all[tile]).length;
}
export function neighborsOf(rules: GameRules, isle: Isle, tile: number): readonly number[] {
  const w = rules.isles.columns;
  const x = tile % w;
  return [x > 0 ? tile - 1 : -1, x < w - 1 ? tile + 1 : -1, tile - w, tile + w].filter((t) => t >= 0 && t < w * isle.rows.length);
}
export function isleNow(rules: GameRules, s: GameState, id: IsleId): IsleState {
  const seen = islesOf(s).seen[id];
  if (seen) return seen;
  const places = placesOf(rules.isles.all[id]);
  return { tiles: places.map((p) => (p === 'landing' ? '2' : '0')).join(''), at: places.indexOf('landing') };
}
export const isleOpen = (rules: GameRules, s: GameState, id: IsleId): boolean => kingdomLevel(s) >= rules.isles.all[id].unlockKL;
/** Whether the guide can go there next: beside a place that is done. */
export const canReach = (rules: GameRules, s: GameState, id: IsleId, tile: number): boolean => {
  const isle = rules.isles.all[id];
  const { tiles } = isleNow(rules, s, id);
  return placesOf(isle)[tile] !== 'sea' && tiles[tile] === '0' && neighborsOf(rules, isle, tile).some((t) => tiles[t] === '2');
};
export const isleWhole = (rules: GameRules, s: GameState, id: IsleId): boolean => {
  const { tiles } = isleNow(rules, s, id);
  return placesOf(rules.isles.all[id]).every((p, i) => p === 'sea' || tiles[i] === '2');
};
export const isleGuide = (rules: GameRules, s: GameState): HeroId => { const { guide } = islesOf(s); return guide && heroJoined(rules.heroes, s, guide) ? guide : s.leader; };

/** Writes one place down, and gives the island's reward when it was the last one. */
function mark<S extends GameState>(rules: GameRules, s: S, id: IsleId, tile: number, sign: '1' | '2'): { readonly state: S; readonly whole: Granted | null } {
  const now = isleNow(rules, s, id);
  const next: IsleState = { tiles: now.tiles.slice(0, tile) + sign + now.tiles.slice(tile + 1), at: tile };
  const state: S = { ...s, isles: { ...islesOf(s), seen: { ...islesOf(s).seen, [id]: next } } };
  if (sign !== '2' || !isleWhole(rules, state, id)) return { state, whole: null };
  const g = grant(rules, state, rules.isles.all[id].whole);
  return { state: g.state, whole: g.granted };
}
export interface Explored { readonly place: Place; readonly granted: Granted | null; readonly whole: Granted | null }
/** One step into the mist. */
export function explore<S extends GameState>(rules: GameRules, s: S, id: IsleId, tile: number, now: number): Outcome<S, Explored> {
  if (!Object.hasOwn(rules.isles.all, id)) return { ok: false, code: 'NOT_READY' };
  if (!isleOpen(rules, s, id)) return { ok: false, code: 'NEEDS_KINGDOM_LEVEL', amount: rules.isles.all[id].unlockKL };
  if (!canReach(rules, s, id, tile)) return { ok: false, code: 'TOO_FAR' };
  if (baonLeft(rules, s, now) < 1) return { ok: false, code: 'NO_BAON' };
  const isle = rules.isles.all[id];
  const place = placesOf(isle)[tile]!;
  const eaten = eatBaon(rules, s, now);
  const found = place === 'find' ? grant(rules, eaten, isle.finds[nthAt(isle, tile)]!) : null;
  const { state, whole } = mark(rules, found?.state ?? eaten, id, tile, place === 'path' || place === 'find' ? '2' : '1');
  return { ok: true, state, place, granted: found?.granted ?? null, whole };
}

/** The tale that waits at this place; null = none. */
export function taleAt(rules: GameRules, s: GameState, id: IsleId, tile: number): { readonly tale: IsleTaleId; readonly options: readonly (IsleOption & { readonly able: boolean })[] } | null {
  const isle = rules.isles.all[id];
  if (placesOf(isle)[tile] !== 'tale' || isleNow(rules, s, id).tiles[tile] !== '1') return null;
  const tale = isle.tales[nthAt(isle, tile)]!;
  const { attributes } = commanderFor(rules, s, isleGuide(rules, s));
  return { tale, options: rules.isles.tales[tale].map((o) => ({ ...o, able: !o.need || Math.round(attributes[o.need.attribute]) >= o.need.value })) };
}
export function answerTale<S extends GameState>(rules: GameRules, s: S, id: IsleId, tile: number, option: number): Outcome<S, { readonly granted: Granted; readonly whole: Granted | null }> {
  const o = Object.hasOwn(rules.isles.all, id) ? taleAt(rules, s, id, tile)?.options[option] : undefined;
  if (!o) return { ok: false, code: 'STORY_LOCKED' };
  if (!o.able) return { ok: false, code: 'GUIDE_CANNOT' };
  const g = grant(rules, s, o.reward);
  return { ok: true, ...mark(rules, g.state, id, tile, '2'), granted: g.granted };
}
export function setGuide<S extends GameState>(rules: GameRules, s: S, hero: HeroId): Outcome<S> {
  if (!Object.hasOwn(rules.heroes.roster, hero) || !heroJoined(rules.heroes, s, hero)) return { ok: false, code: 'HERO_ABSENT' };
  return { ok: true, state: { ...s, isles: { ...islesOf(s), guide: hero } } };
}

export interface IsleBattle { readonly id: IsleId; readonly tile: number; readonly chief: boolean; readonly battle: Isle['battles'][number] }
/** Battles are numbered through all islands, from 1. */
export function isleBattle(rules: GameRules, n: number): IsleBattle | null {
  let first = 1;
  for (const id of isleIds(rules)) {
    const isle = rules.isles.all[id];
    const k = n - first;
    if (k >= 0 && k < isle.battles.length) return { id, tile: placesOf(isle).findIndex((p, i) => (p === 'battle' || p === 'chief') && nthAt(isle, i) === k), chief: k === isle.battles.length - 1, battle: isle.battles[k]! };
    first += isle.battles.length;
  }
  return null;
}
export function battleNumber(rules: GameRules, id: IsleId, tile: number): number {
  const ids = isleIds(rules);
  return ids.slice(0, ids.indexOf(id)).reduce((sum, i) => sum + rules.isles.all[i].battles.length, 0) + nthAt(rules.isles.all[id], tile) + 1;
}
export function checkIsleBattle(rules: GameRules, s: GameState, n: number, now: number): Refusal | undefined {
  const b = isleBattle(rules, n);
  if (!b || isleNow(rules, s, b.id).tiles[b.tile] !== '1') return { ok: false, code: 'STAGE_LOCKED' };
  return baonLeft(rules, s, now) < 1 ? { ok: false, code: 'NO_BAON' } : undefined;
}
export const isleBattleWon = <S extends GameState>(rules: GameRules, s: S, n: number): { readonly state: S; readonly whole: Granted | null } => { const b = isleBattle(rules, n)!; return mark(rules, s, b.id, b.tile, '2'); };

export function isIsles(rules: GameRules, s: GameState, x: unknown): x is IslesState {
  const o = x as Partial<IslesState> | null;
  if (typeof o !== 'object' || o === null || (o.fullAtUtcMs !== null && !Number.isSafeInteger(o.fullAtUtcMs)) || typeof o.seen !== 'object' || o.seen === null || Array.isArray(o.seen) ||
    (o.guide !== null && !(typeof o.guide === 'string' && Object.hasOwn(rules.heroes.roster, o.guide) && heroJoined(rules.heroes, s, o.guide)))) return false;
  return Object.entries(o.seen).every(([id, v]: [string, Partial<IsleState> | undefined]) => {
    if (!Object.hasOwn(rules.isles.all, id) || !isleOpen(rules, s, id as IsleId) || typeof v?.tiles !== 'string' || !/^[012]+$/.test(v.tiles)) return false;
    const isle = rules.isles.all[id as IsleId];
    const places = placesOf(isle);
    const { tiles } = v;
    // Everyone starts at the landing place, and goes on only from places that are done.
    const reached = new Set([places.indexOf('landing')]);
    for (const t of reached) if (tiles[t] === '2') for (const k of neighborsOf(rules, isle, t)) if (tiles[k] !== '0') reached.add(k);
    return tiles.length === places.length && tiles[places.indexOf('landing')] === '2' && Number.isInteger(v.at) && tiles[v.at!] !== undefined && tiles[v.at!] !== '0' &&
      [...tiles].every((c, i) => c === '0' || (reached.has(i) && places[i] !== 'sea' && (c === '2' || !['landing', 'path', 'find'].includes(places[i]!))));
  });
}
