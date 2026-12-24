import type { ResourceId } from '../../content/economy/types';
import type { Cost, GameBuildingId, GameRules } from '../../content/game/types';
import { trySpend } from '../economy/rates';
import { countMission } from './missions';
import { addRulerXp, buildXp, builderCount } from './ruler';
import { courtSignature } from './signature';
import { buildingLevel, earn, kingdomLevel, shortfall, type BuildOrder, type GameState, type Outcome, type Refusal } from './state';

const MINUTE_MS = 60_000;

/** SYS §2/§5: Base_L2 × g^(L−2); level 1 costs 0.6 × Base_L2. Rounded to the nearest whole unit. */
export function upgradeCost(rules: GameRules, id: GameBuildingId, toLevel: number): Cost {
  const d = rules.buildings[id];
  const f = toLevel === 1 ? rules.buildCostFactorL1 : d.costGrowth ** (toLevel - 2);
  const out: Partial<Record<ResourceId, number>> = {};
  for (const [k, v] of Object.entries(d.baseCostL2) as [ResourceId, number][]) if (v > 0) out[k] = Math.round(v * f);
  return out;
}
/** SYS §5: T0 × 1.9^(L−2) minutes; level 1 takes 0.5 × T0. */
export function upgradeTimeMs(rules: GameRules, id: GameBuildingId, toLevel: number): number {
  const f = toLevel === 1 ? rules.buildTimeFactorL1 : rules.timeGrowth ** (toLevel - 2);
  return Math.round(rules.buildings[id].t0Minutes * f * MINUTE_MS);
}
/** The same with the builders in this court. */
export const buildMs = (rules: GameRules, s: GameState, id: GameBuildingId, toLevel: number): number => Math.round(upgradeTimeMs(rules, id, toLevel) * (1 - courtSignature(rules, s, 'build')));

/** Requirement check only (level, Kingdom Level, other buildings); resources and the queue are separate. */
export function upgradeRequirement(rules: GameRules, s: GameState, id: GameBuildingId): Refusal | undefined {
  const to = buildingLevel(s, id) + 1;
  if (to > rules.maxBuildingLevel) return { ok: false, code: 'MAX_LEVEL' };
  if (id === 'bahayHari') {
    const ids = (Object.keys(rules.buildings) as GameBuildingId[]).filter((b) => b !== 'bahayHari');
    const ready = ids.filter((b) => buildingLevel(s, b) >= to - 1).length;
    return ready >= rules.hariUpgradeOtherBuildings ? undefined : { ok: false, code: 'NEEDS_OTHER_BUILDINGS', amount: to - 1 };
  }
  const need = Math.max(rules.buildings[id].unlockKL, to);
  return kingdomLevel(s) >= need ? undefined : { ok: false, code: 'NEEDS_KINGDOM_LEVEL', amount: need };
}

/** What is being built now, oldest first. */
export const buildOrders = (s: GameState): readonly BuildOrder[] => [s.builder, s.builder2].filter((o) => o !== null);
export const buildersFree = (rules: GameRules, s: GameState): number => builderCount(rules, s) - buildOrders(s).length;
const withOrders = <G extends GameState>(s: G, [first, second]: readonly BuildOrder[]): G => ({ ...s, builder: first ?? null, builder2: second ?? null });

export function startUpgrade<G extends GameState>(rules: GameRules, s: G, id: GameBuildingId, nowUtcMs: number): Outcome<G> {
  if (buildersFree(rules, s) < 1 || buildOrders(s).some((o) => o.building === id)) return { ok: false, code: 'BUILDER_BUSY' };
  const blocked = upgradeRequirement(rules, s, id);
  if (blocked) return blocked;
  const toLevel = buildingLevel(s, id) + 1;
  const paid = upgradeCost(rules, id, toLevel);
  const economy = trySpend(s.economy, paid);
  if (!economy) return { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, paid) ?? {} };
  // SYS §5: the first Sanayan build is one of the two instant completions in the MVP.
  const instant = id === 'sanayan' && toLevel === 1 && !s.flags.founderSalvageGranted;
  const order: BuildOrder = {
    building: id, toLevel, paid, startUtcMs: nowUtcMs,
    endUtcMs: nowUtcMs + (instant ? 0 : buildMs(rules, s, id, toLevel)),
  };
  const next = { ...countMission(rules, s, 'upgrade', 1), economy };
  const state = withOrders(next, [...buildOrders(s), order]);
  return { ok: true, state: instant ? completeUpgrade(rules, state, order) : state };
}

/** Applies a finished build order, including the one-time Founders' Salvage (SYS §4). */
export function completeUpgrade<G extends GameState>(rules: GameRules, from: G, o: BuildOrder): G {
  const s = addRulerXp(withOrders(from, buildOrders(from).filter((x) => x !== o)), buildXp(rules, o.toLevel));
  let next: G = o.building === 'sanayan' || o.building === 'pandayan'
    ? { ...s, facilities: { ...s.facilities, [o.building]: o.toLevel } }
    : { ...s, economy: { ...s.economy, buildings: { ...s.economy.buildings, [o.building]: o.toLevel } } };
  if (o.building === 'sanayan' && !s.flags.founderSalvageGranted) {
    next = {
      ...next, economy: earn(rules, next.economy, { bakal: rules.founderSalvageBakal }).economy,
      flags: { ...next.flags, founderSalvageGranted: true },
    };
  }
  return next;
}

export function cancelRefund(rules: GameRules, paid: Cost): Cost {
  return Object.fromEntries(Object.entries(paid).map(([k, v]) => [k, Math.floor(v * rules.cancelRefund)]));
}
export function cancelUpgrade<G extends GameState>(rules: GameRules, s: G, id?: GameBuildingId): Outcome<G> {
  const o = id ? buildOrders(s).find((x) => x.building === id) : s.builder;
  if (!o) return { ok: false, code: 'NOTHING_TO_CANCEL' };
  return { ok: true, state: { ...withOrders(s, buildOrders(s).filter((x) => x !== o)), economy: earn(rules, s.economy, cancelRefund(rules, o.paid)).economy } };
}
