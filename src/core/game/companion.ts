import type { Attributes } from '../../content/battle/types';
import type { CompanionId } from '../../content/game/companions';
import type { Cost, GameRules } from '../../content/game/types';
import type { HeroId } from '../../content/heroes/roster';
import { trySpend } from '../economy/rates';
import { heroJoined } from './posts';
import { kingdomLevel, shortfall, type GameState, type Outcome, type Refusal } from './state';

/** `fed` and `played` = the last day of each. */
export interface Companion { readonly growth: number; readonly fed: number | null; readonly played: number | null; readonly hero: HeroId | null }
/** Only those that have come to live with the king. */
export type Companions = Readonly<Partial<Record<CompanionId, Companion>>>;
export const companionIds = (rules: GameRules): readonly CompanionId[] => Object.keys(rules.companions.all) as CompanionId[];

/** All growth needed to reach a level. */
export const growthAt = (rules: GameRules, level: number): number => (rules.companions.step * level * (level - 1)) / 2;
const mostGrowth = (rules: GameRules): number => growthAt(rules, rules.companions.max);
export function companionLevel(rules: GameRules, growth: number): number {
  let level = 1;
  while (level < rules.companions.max && growth >= growthAt(rules, level + 1)) level += 1;
  return level;
}
export const companionOf = (s: GameState, hero: HeroId): CompanionId | null =>
  ((Object.entries(s.companions ?? {}) as [CompanionId, Companion][]).find(([, c]) => c.hero === hero)?.[0]) ?? null;
/** What the animal at the hero's side adds to one attribute. */
export function companionAttribute(rules: GameRules, s: GameState, hero: HeroId, k: keyof Attributes): number {
  const id = companionOf(s, hero);
  return id && rules.companions.all[id].attribute === k ? companionLevel(rules, s.companions![id]!.growth) * rules.companions.bonus : 0;
}

const put = <S extends GameState>(s: S, id: CompanionId, c: Companion): S => ({ ...s, companions: { ...s.companions, [id]: c } });
/** The animal comes to live with the king. */
export function welcomeCompanion<S extends GameState>(rules: GameRules, s: S, id: CompanionId): Outcome<S> {
  if (!Object.hasOwn(rules.companions.all, id) || s.companions?.[id]) return { ok: false, code: 'NOT_READY' };
  const { joinsKL } = rules.companions.all[id];
  if (kingdomLevel(s) < joinsKL) return { ok: false, code: 'NEEDS_KINGDOM_LEVEL', amount: joinsKL };
  return { ok: true, state: put(s, id, { growth: 0, fed: null, played: null, hero: null }) };
}
export const mealCost = (rules: GameRules, level: number): Cost => Object.fromEntries(Object.entries(rules.companions.meal).map(([k, v]) => [k, v * level]));
/** Why the animal cannot eat or play now. A grown friend that has learned everything still likes both, but gains nothing. */
export function checkCare(rules: GameRules, s: GameState, id: CompanionId, what: 'fed' | 'played'): Refusal | undefined {
  const c = s.companions?.[id];
  if (!c) return { ok: false, code: 'NOT_READY' };
  const last = c[what];
  if (last !== null && last >= s.sweep.dayIndex) return { ok: false, code: 'CARED_TODAY' };
  if (c.growth >= mostGrowth(rules)) return { ok: false, code: 'MAX_LEVEL' };
  const missing = what === 'fed' ? shortfall(s.economy, mealCost(rules, companionLevel(rules, c.growth))) : null;
  return missing ? { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing } : undefined;
}
/** One meal or one game. */
export function careFor<S extends GameState>(rules: GameRules, s: S, id: CompanionId, what: 'fed' | 'played'): Outcome<S, { readonly level: number; readonly rose: boolean }> {
  const no = checkCare(rules, s, id, what);
  if (no) return no;
  const c = s.companions![id]!;
  const before = companionLevel(rules, c.growth);
  const { meal, play } = rules.companions.growth;
  const growth = Math.min(mostGrowth(rules), c.growth + (what === 'fed' ? meal : play));
  const level = companionLevel(rules, growth);
  const economy = what === 'fed' ? trySpend(s.economy, mealCost(rules, before))! : s.economy;
  return { ok: true, level, rose: level > before, state: put({ ...s, economy }, id, { ...c, growth, [what]: s.sweep.dayIndex }) };
}
/** Chooses the hero the animal walks beside; null = it stays home. Whoever walked beside that hero before goes home. */
export function walkBeside<S extends GameState>(rules: GameRules, s: S, id: CompanionId, hero: HeroId | null): Outcome<S> {
  const c = s.companions?.[id];
  if (!c) return { ok: false, code: 'NOT_READY' };
  if (hero !== null && (!Object.hasOwn(rules.heroes.roster, hero) || !heroJoined(rules.heroes, s, hero))) return { ok: false, code: 'HERO_ABSENT' };
  const other = hero === null ? null : companionOf(s, hero);
  const freed = other && other !== id ? put(s, other, { ...s.companions![other]!, hero: null }) : s;
  return { ok: true, state: put(freed, id, { ...c, hero }) };
}

const day = (x: unknown): boolean => x === null || Number.isSafeInteger(x);
export function isCompanions(rules: GameRules, s: GameState, x: unknown): x is Companions {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return false;
  const heroes = Object.values(x).map((c: Partial<Companion> | null) => c?.hero).filter((h) => h != null);
  return new Set(heroes).size === heroes.length && Object.entries(x).every(([id, c]: [string, Partial<Companion> | null]) =>
    Object.hasOwn(rules.companions.all, id) && kingdomLevel(s) >= rules.companions.all[id as CompanionId].joinsKL && typeof c === 'object' && c !== null &&
    Number.isSafeInteger(c.growth) && c.growth! >= 0 && c.growth! <= mostGrowth(rules) && day(c.fed) && day(c.played) &&
    (c.hero === null || (typeof c.hero === 'string' && Object.hasOwn(rules.heroes.roster, c.hero) && heroJoined(rules.heroes, s, c.hero))));
}
