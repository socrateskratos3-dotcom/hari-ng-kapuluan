import type { Attributes } from '../../content/battle/types';
import type { HeroId } from '../../content/heroes/roster';
import type { GearRarity, GearSlot } from '../../content/game/gear';
import type { Cost, GameRules } from '../../content/game/types';
import { createPrng } from '../battle/prng';
import { trySpend } from '../economy/rates';
import { countMission } from './missions';
import { heroJoined, postBonuses } from './posts';
import { buildingLevel, shortfall, type GameState, type Outcome } from './state';

export interface GearItem {
  readonly id: number; readonly slot: GearSlot; readonly rarity: GearRarity;
  readonly minor: keyof Attributes;
  readonly level: number;
  /** Who wears it. */
  readonly hero: HeroId | null;
}
export interface GearState { readonly items: readonly GearItem[]; readonly nextId: number; readonly seed: number }
export const newGear = (battleSeed: number): GearState => ({ items: [], nextId: 1, seed: (battleSeed ^ 0x2545f491) >>> 0 });

const ATTRIBUTES: readonly (keyof Attributes)[] = ['lakas', 'tatag', 'liksi', 'talino', 'pamumuno'];

/** SYS §12: ItemStat = Base x (1 + 0.12 x level), for the main and the minor attribute. */
export function gearStats(rules: GameRules, i: Pick<GearItem, 'rarity' | 'level'>): { readonly main: number; readonly minor: number } {
  const { main, minor } = rules.gear.rarity[i.rarity];
  const grow = 1 + rules.gear.growth * i.level;
  return { main: main * grow, minor: minor * grow };
}
export function gearBonus(rules: GameRules, s: GameState, id: HeroId): Attributes {
  const sum = { lakas: 0, tatag: 0, liksi: 0, talino: 0, pamumuno: 0 };
  for (const i of s.gear.items) {
    if (i.hero !== id) continue;
    const { main, minor } = gearStats(rules, i);
    sum[rules.gear.slots[i.slot]] += main;
    sum[i.minor] += minor;
  }
  return sum;
}

/** Adds a new item. PROVISIONAL - NOT CANON: its minor attribute is drawn from the four that are not its main one. */
function add<S extends GameState>(rules: GameRules, s: S, slot: GearSlot, rarity: GearRarity, roll: number): { state: S; item: GearItem } {
  const others = ATTRIBUTES.filter((a) => a !== rules.gear.slots[slot]);
  const item: GearItem = { id: s.gear.nextId, slot, rarity, minor: others[Math.floor(roll * others.length)]!, level: 0, hero: null };
  return { item, state: { ...s, gear: { items: [...s.gear.items, item], nextId: item.id + 1, seed: (s.gear.seed + 0x9e3779b9) >>> 0 } } };
}

/** SYS §13: a hero at the Pandayan makes crafting cheaper. */
export function craftCost(rules: GameRules, s: GameState, rarity: GearRarity): Cost {
  const saved = postBonuses(rules, s).craftCost;
  return Object.fromEntries(Object.entries(rules.gear.rarity[rarity].cost).map(([k, v]) => [k, Math.ceil(v * (1 - saved) - 1e-9)]));
}
export function craftGear<S extends GameState>(rules: GameRules, s: S, slot: GearSlot, rarity: GearRarity): Outcome<S, { readonly item: GearItem }> {
  if (!Object.hasOwn(rules.gear.slots, slot) || !Object.hasOwn(rules.gear.rarity, rarity)) return { ok: false, code: 'NO_ITEM' };
  const need = rules.gear.rarity[rarity].craftLevel;
  if (buildingLevel(s, 'pandayan') < need) return { ok: false, code: 'NEEDS_BUILDING', building: 'pandayan', amount: need };
  if (s.gear.items.length >= rules.gear.limit) return { ok: false, code: 'GEAR_FULL', amount: rules.gear.limit };
  const cost = craftCost(rules, s, rarity);
  const economy = trySpend(s.economy, cost);
  if (!economy) return { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, cost) ?? {} };
  const { state, item } = add(rules, s, slot, rarity, createPrng(s.gear.seed).next());
  return { ok: true, state: countMission(rules, { ...state, economy }, 'gear', 1), item };
}

/** SYS §12: cost to the next level; null at the highest. */
export function improveCost(rules: GameRules, i: Pick<GearItem, 'rarity' | 'level'>): Cost | null {
  if (i.level >= rules.gear.maxLevel) return null;
  const by = (i.level + 1) * rules.gear.rarity[i.rarity].costFactor;
  return { bakal: rules.gear.improve.bakal * by, ginto: rules.gear.improve.ginto * by };
}
const change = <S extends GameState>(s: S, items: readonly GearItem[]): S => ({ ...s, gear: { ...s.gear, items } });

export function improveGear<S extends GameState>(rules: GameRules, s: S, id: number): Outcome<S, { readonly level: number }> {
  const item = s.gear.items.find((i) => i.id === id);
  if (!item) return { ok: false, code: 'NO_ITEM' };
  if (buildingLevel(s, 'pandayan') < 1) return { ok: false, code: 'NEEDS_BUILDING', building: 'pandayan', amount: 1 };
  const cost = improveCost(rules, item);
  if (!cost) return { ok: false, code: 'MAX_LEVEL' };
  const economy = trySpend(s.economy, cost);
  if (!economy) return { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, cost) ?? {} };
  const level = item.level + 1;
  return { ok: true, level, state: countMission(rules, change({ ...s, economy }, s.gear.items.map((i) => (i === item ? { ...i, level } : i))), 'gear', 1) };
}

/** Gives an item to a hero, taking it from whoever wears it; their old one goes back to the store. null = take it off. */
export function wearGear<S extends GameState>(rules: GameRules, s: S, id: number, hero: HeroId | null): Outcome<S> {
  const item = s.gear.items.find((i) => i.id === id);
  if (!item) return { ok: false, code: 'NO_ITEM' };
  if (hero !== null && (!Object.hasOwn(rules.heroes.roster, hero) || !heroJoined(rules.heroes, s, hero))) return { ok: false, code: 'HERO_ABSENT' };
  return { ok: true, state: change(s, s.gear.items.map((i) => (i === item ? { ...i, hero } : hero !== null && i.hero === hero && i.slot === item.slot ? { ...i, hero: null } : i))) };
}

/** PROVISIONAL - NOT CANON: throwing an item away gives nothing back. One that is worn must be taken off first. */
export function discardGear<S extends GameState>(s: S, id: number): Outcome<S> {
  const item = s.gear.items.find((i) => i.id === id);
  return !item || item.hero !== null ? { ok: false, code: 'NO_ITEM' } : { ok: true, state: change(s, s.gear.items.filter((i) => i !== item)) };
}

/** SYS §12: the first win of a stage can bring an item. PROVISIONAL - NOT CANON: one roll, the slot drawn evenly, nothing when the store is full. */
export function dropGear<S extends GameState>(rules: GameRules, s: S): { state: S; item: GearItem | null } {
  const prng = createPrng(s.gear.seed);
  const roll = prng.next();
  const { karaniwan, bihira } = rules.gear.rarity;
  const rarity = roll < bihira.drop ? 'bihira' : roll < bihira.drop + karaniwan.drop ? 'karaniwan' : null;
  if (!rarity || s.gear.items.length >= rules.gear.limit) return { state: { ...s, gear: { ...s.gear, seed: (s.gear.seed + 0x9e3779b9) >>> 0 } }, item: null };
  const slots = Object.keys(rules.gear.slots) as GearSlot[];
  return add(rules, s, slots[Math.floor(prng.next() * slots.length)]!, rarity, prng.next());
}
