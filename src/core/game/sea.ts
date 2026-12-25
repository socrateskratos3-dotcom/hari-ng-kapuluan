import type { ResourceId } from '../../content/economy/types';
import type { HeroId } from '../../content/heroes/roster';
import type { ItemId } from '../../content/game/missions';
import type { DestinationId, Season, ShipKind } from '../../content/game/sea';
import type { Cost, GameRules } from '../../content/game/types';
import { createPrng } from '../battle/prng';
import { trySpend } from '../economy/rates';
import { commanderFor, heroBusy } from './leader';
import { countMission, type Granted } from './missions';
import { countVoyage } from './week';
import { countHabagat, habagatBonus, habagatDays, habagatPoints, habagatWeek } from './habagat';
import { heroJoined } from './posts';
import { signature } from './signature';
import { addRulerXp } from './ruler';
import { buildingLevel, earn, shortfall, type GameState, type Outcome } from './state';

export interface Voyage {
  readonly to: DestinationId; readonly captain: HeroId; readonly startUtcMs: number; readonly endUtcMs: number;
  /** Fixed when the ship leaves, so nothing done later (or reloading) changes the result. */
  readonly chance: number; readonly seed: number;
  /** It left with the wind of the Habagat Voyage. */
  readonly feast?: true;
}
export interface Ship { readonly id: number; readonly kind: ShipKind; readonly durability: number; /** When its builders finish. */ readonly readyUtcMs: number; readonly voyage: Voyage | null }
export interface SeaState { readonly ships: readonly Ship[]; readonly nextId: number; readonly seed: number; /** Fragments ever brought home. */ readonly fragments: number }
export const newSea = (battleSeed: number): SeaState => ({ ships: [], nextId: 1, seed: (battleSeed ^ 0x51ed270b) >>> 0, fragments: 0 });

/** SYS §22: the season changes every 84 hours. PROVISIONAL - NOT CANON: counted from 1970-01-01 UTC, beginning with Amihan. */
export const seasonAt = (rules: GameRules, now: number): Season => (Math.floor(now / rules.sea.seasonMs) % 2 === 0 ? 'amihan' : 'habagat');
export const seasonEndsAt = (rules: GameRules, now: number): number => (Math.floor(now / rules.sea.seasonMs) + 1) * rules.sea.seasonMs;
export const voyageSlots = (rules: GameRules, s: GameState): number => rules.sea.slotLevels.filter((l) => buildingLevel(s, 'pantalan') >= l).length;

/** SYS §22 success, with what each part adds. */
export function voyageChance(rules: GameRules, s: GameState, kind: ShipKind, to: DestinationId, captain: HeroId, now: number): { readonly chance: number; readonly captain: number; readonly ship: number; readonly risk: number; readonly wind: number } {
  const c = rules.sea.chance;
  const a = commanderFor(rules, s, captain).attributes;
  const nav = (a.liksi + a.pamumuno + a.talino) * (rules.heroes.roster[captain].heroClass === 'mandaragat' ? c.navigator : 1) * c.perNav;
  const ship = rules.sea.ships[kind].seaworthy * c.perSeaworthy;
  const risk = (rules.sea.places[to].risk + rules.sea.seasonRisk[seasonAt(rules, now)]) / 100;
  const wind = habagatBonus(rules, s);
  return { chance: Math.min(c.max, Math.max(c.min, c.base + nav + ship + wind - risk)), captain: nav, ship, risk, wind };
}
export const voyageMs = (rules: GameRules, to: DestinationId, captain: HeroId): number => Math.round(rules.sea.places[to].ms * (1 - signature(rules, captain, 'voyage')));
const withShip = <S extends GameState>(s: S, ship: Ship): S => ({ ...s, sea: { ...s.sea, ships: s.sea.ships.map((x) => (x.id === ship.id ? ship : x)) } });

/** PROVISIONAL - NOT CANON: the harbor builds one ship at a time, beside the kingdom's own builder. */
export function buildShip<S extends GameState>(rules: GameRules, s: S, kind: ShipKind, now: number): Outcome<S> {
  if (!Object.hasOwn(rules.sea.ships, kind)) return { ok: false, code: 'NO_SHIP' };
  const def = rules.sea.ships[kind];
  if (buildingLevel(s, 'pantalan') < def.level) return { ok: false, code: 'NEEDS_BUILDING', building: 'pantalan', amount: def.level };
  if (s.sea.ships.some((x) => x.readyUtcMs > now)) return { ok: false, code: 'SHIPYARD_BUSY' };
  if (s.sea.ships.length >= rules.sea.maxShips) return { ok: false, code: 'HARBOR_FULL', amount: rules.sea.maxShips };
  const economy = trySpend(s.economy, def.cost);
  if (!economy) return { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, def.cost) ?? {} };
  const ship: Ship = { id: s.sea.nextId, kind, durability: rules.sea.durability, readyUtcMs: now + def.buildMs, voyage: null };
  return { ok: true, state: { ...s, economy, sea: { ...s.sea, ships: [...s.sea.ships, ship], nextId: ship.id + 1 } } };
}

export const repairCost = (rules: GameRules, ship: Ship): Cost => ({ kahoy: (rules.sea.durability - ship.durability) * rules.sea.repairKahoy });
/** PROVISIONAL - NOT CANON: repairs are complete and take no time. */
export function repairShip<S extends GameState>(rules: GameRules, s: S, id: number): Outcome<S> {
  const ship = s.sea.ships.find((x) => x.id === id);
  if (!ship || ship.voyage || ship.durability >= rules.sea.durability) return { ok: false, code: 'NO_SHIP' };
  const cost = repairCost(rules, ship);
  const economy = trySpend(s.economy, cost);
  if (!economy) return { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, cost) ?? {} };
  return { ok: true, state: withShip({ ...s, economy }, { ...ship, durability: rules.sea.durability }) };
}

/** The captain has no other duty while away, and is free again once the ship is welcomed home. */
export function setSail<S extends GameState>(rules: GameRules, s: S, id: number, to: DestinationId, captain: HeroId, now: number): Outcome<S> {
  const ship = s.sea.ships.find((x) => x.id === id);
  if (!ship || ship.voyage || ship.readyUtcMs > now || !Object.hasOwn(rules.sea.places, to)) return { ok: false, code: 'NO_SHIP' };
  const place = rules.sea.places[to];
  if (buildingLevel(s, 'pantalan') < place.level) return { ok: false, code: 'NEEDS_BUILDING', building: 'pantalan', amount: place.level };
  if (!Object.hasOwn(rules.heroes.roster, captain) || !heroJoined(rules.heroes, s, captain)) return { ok: false, code: 'HERO_ABSENT' };
  if (heroBusy(s, captain)) return { ok: false, code: 'HERO_BUSY' };
  if (s.sea.ships.filter((x) => x.voyage).length >= voyageSlots(rules, s)) return { ok: false, code: 'VOYAGES_FULL' };
  if (ship.durability < rules.sea.minDurability) return { ok: false, code: 'NEEDS_REPAIR', amount: rules.sea.minDurability };
  const voyage: Voyage = { to, captain, startUtcMs: now, endUtcMs: now + voyageMs(rules, to, captain), chance: voyageChance(rules, s, ship.kind, to, captain, now).chance, seed: s.sea.seed, ...(habagatDays(rules, s) > 0 ? { feast: true as const } : {}) };
  return { ok: true, state: countMission(rules, withShip({ ...s, sea: { ...s.sea, seed: (s.sea.seed + 0x9e3779b9) >>> 0 } }, { ...ship, voyage }), 'expedition', 1) };
}

export interface Landing { readonly to: DestinationId; readonly captain: HeroId; readonly success: boolean; readonly granted: Granted; readonly fragments: number; readonly durability: number; /** For the Habagat Voyage. */ readonly points: number }
/** Brings a returned ship in. SYS §22: a failed voyage saves 30%; PROVISIONAL - NOT CANON: rounded down, so a single Aral is lost, and with no extra finds. */
export function welcomeShip<S extends GameState>(rules: GameRules, s: S, id: number, now: number): Outcome<S, { readonly landing: Landing }> {
  const ship = s.sea.ships.find((x) => x.id === id);
  if (!ship?.voyage || ship.voyage.endUtcMs > now) return { ok: false, code: 'NOT_READY' };
  const { to, captain, chance, seed } = ship.voyage;
  const { resources, items, bonus } = rules.sea.places[to];
  const prng = createPrng(seed);
  const success = prng.next() < chance;
  const extra = success && bonus && prng.next() < bonus.chance ? bonus : null;
  const keep = <K extends string>(r: Partial<Record<K, number>>): Partial<Record<K, number>> =>
    Object.fromEntries(Object.entries<number | undefined>(r).map(([k, v]) => [k, Math.floor((v ?? 0) * (success ? 1 : rules.sea.salvage) + 1e-9)]).filter(([, v]) => (v as number) > 0)) as Partial<Record<K, number>>;
  const { economy, credited } = earn(rules, s.economy, keep<ResourceId>(resources));
  const got: Partial<Record<ItemId, number>> = { ...keep<ItemId>(items), ...extra?.items };
  if (got.panawagan) got.panawagan = Math.min(got.panawagan, rules.rewards.panawaganCap - s.inventory.panawagan);
  const inventory = { ...s.inventory };
  for (const k of Object.keys(got) as ItemId[]) inventory[k] += got[k] ?? 0;
  const fragments = extra?.fragments ?? 0;
  const points = ship.voyage.feast && habagatWeek(rules, s) ? habagatPoints(rules, to, success) : 0;
  const durability = ship.durability - rules.sea.wear[success ? 'success' : 'failure'];
  const next = withShip({ ...s, economy, inventory, summon: { ...s.summon, fragments: s.summon.fragments + fragments } }, { ...ship, durability, voyage: null });
  return { ok: true, state: countHabagat(rules, addRulerXp(countVoyage({ ...next, sea: { ...next.sea, fragments: s.sea.fragments + fragments } }), success ? rules.ruler.xp.voyage[to] : 0), points), landing: { to, captain, success, granted: { resources: credited, items: got }, fragments, durability, points } };
}
