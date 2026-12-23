import type { Attributes } from '../../content/battle/types';
import type { HeroId } from '../../content/heroes/roster';
import type { Cost, GameRules } from '../../content/game/types';
import { trySpend } from '../economy/rates';
import { countMission } from './missions';
import { heroJoined } from './posts';
import { buildingLevel, shortfall, type GameState, type Outcome, type Refusal } from './state';

/** Level of each hero's own weapon; 0 = not forged. */
export type Weapons = Readonly<Record<HeroId, number>>;
export const noWeapons = (rules: GameRules): Weapons => Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, 0])) as Record<HeroId, number>;

export const weaponAttribute = (rules: GameRules, s: GameState, id: HeroId, k: keyof Attributes): number =>
  (rules.heroes.primary[rules.heroes.roster[id].heroClass].includes(k) ? s.weapons[id] * rules.weapons.attribute : 0);
/** What the hero's special skill is multiplied by. */
export const weaponStrike = (rules: GameRules, level: number): number => 1 + rules.weapons.strike * level;

export interface WeaponCost { readonly metal: number; readonly resources: Cost }
/** Cost of the next level; null at the highest. */
export function weaponCost(rules: GameRules, s: GameState, id: HeroId): WeaponCost | null {
  const level = s.weapons[id];
  const metal = rules.weapons.metal[level];
  return metal === undefined ? null : { metal, resources: Object.fromEntries(Object.entries(rules.weapons.each).map(([k, v]) => [k, v * (level + 1)])) };
}
export function checkWeapon(rules: GameRules, s: GameState, id: HeroId): Refusal | undefined {
  if (!Object.hasOwn(rules.heroes.roster, id) || !heroJoined(rules.heroes, s, id)) return { ok: false, code: 'HERO_ABSENT' };
  const cost = weaponCost(rules, s, id);
  if (!cost) return { ok: false, code: 'MAX_LEVEL' };
  if (buildingLevel(s, 'pandayan') <= s.weapons[id]) return { ok: false, code: 'NEEDS_BUILDING', building: 'pandayan', amount: s.weapons[id] + 1 };
  if (s.inventory.bituin < cost.metal) return { ok: false, code: 'NOT_ENOUGH_METAL', amount: cost.metal - s.inventory.bituin };
  const missing = shortfall(s.economy, cost.resources);
  return missing ? { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing } : undefined;
}
/** Forges the weapon, or makes it one level stronger. */
export function forgeWeapon<S extends GameState>(rules: GameRules, s: S, id: HeroId): Outcome<S, { readonly level: number }> {
  const no = checkWeapon(rules, s, id);
  if (no) return no;
  const cost = weaponCost(rules, s, id)!;
  const level = s.weapons[id] + 1;
  return { ok: true, level, state: countMission(rules, { ...s, economy: trySpend(s.economy, cost.resources)!, inventory: { ...s.inventory, bituin: s.inventory.bituin - cost.metal }, weapons: { ...s.weapons, [id]: level } }, 'gear', 1) };
}
