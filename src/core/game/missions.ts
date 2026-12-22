import type { ItemId, MissionId } from '../../content/game/missions';
import type { Cost, GameRules } from '../../content/game/types';
import type { ResourceId } from '../../content/economy/types';
import { createPrng } from '../battle/prng';
import { buildingLevel, earn, kingdomLevel, type GameState, type Outcome } from './state';
import { refreshTies } from './diplomacy';
import { refreshSweep } from './sweep';

export interface MissionsState {
  /** Today's set; empty until missions unlock. The day itself is `sweep.dayIndex` (Decision 15). */
  readonly list: readonly { readonly id: MissionId; readonly progress: number; readonly claimed: boolean }[];
  /** Thresholds of the chests opened today. */
  readonly chests: readonly number[];
  readonly seed: number;
}
export const newMissions = (battleSeed: number): MissionsState => ({ list: [], chests: [], seed: (battleSeed ^ 0x1b873593) >>> 0 });

const done = (rules: GameRules, m: MissionsState['list'][number]): boolean => m.progress >= rules.missions.pool[m.id].target;
export const missionPoints = (rules: GameRules, s: GameState): number => s.missions.list.filter((m) => m.claimed).length * rules.missions.pointsEach;

/** Counts something the player did, up to the target. */
export function countMission<S extends GameState>(rules: GameRules, s: S, id: MissionId, amount: number): S {
  const m = s.missions.list.find((x) => x.id === id);
  if (!m || amount <= 0 || done(rules, m)) return s;
  const progress = Math.min(rules.missions.pool[id].target, m.progress + amount);
  return { ...s, missions: { ...s.missions, list: s.missions.list.map((x) => (x === m ? { ...x, progress } : x)) } };
}

function draw<S extends GameState>(rules: GameRules, s: S): S {
  const { pool, perDay, unlockKL } = rules.missions;
  if (kingdomLevel(s) < unlockKL) return s;
  const prng = createPrng(s.missions.seed);
  const left = (Object.keys(pool) as MissionId[]).filter((id) => { const { needs, needsKL = 0 } = pool[id]; return kingdomLevel(s) >= needsKL && (!needs || buildingLevel(s, needs) > 0); });
  const list = Array.from({ length: perDay }, () => ({ id: left.splice(Math.floor(prng.next() * left.length), 1)[0]!, progress: 0, claimed: false }));
  return { ...s, missions: { list, chests: [], seed: (s.missions.seed + 0x9e3779b9) >>> 0 } };
}

export interface Granted { readonly resources: Cost; readonly items: Readonly<Partial<Record<ItemId, number>>> }
const NOTHING: Granted = { resources: {}, items: {} };
const plus = <K extends string>(a: Partial<Record<K, number>>, b: Partial<Record<K, number>>): Partial<Record<K, number>> => {
  const out = { ...a };
  for (const k of Object.keys(b) as K[]) out[k] = (out[k] ?? 0) + (b[k] ?? 0);
  return out;
};

export function claimMission<S extends GameState>(rules: GameRules, s: S, id: MissionId): Outcome<S> {
  const m = s.missions.list.find((x) => x.id === id);
  if (!m || m.claimed || !done(rules, m)) return { ok: false, code: 'NOT_READY' };
  return { ok: true, state: { ...s, missions: { ...s.missions, list: s.missions.list.map((x) => (x === m ? { ...x, claimed: true } : x)) } } };
}

export function claimChest<S extends GameState>(rules: GameRules, s: S, at: number): Outcome<S, { readonly granted: Granted }> {
  const chest = rules.missions.chests.find((c) => c.at === at);
  if (!chest || s.missions.chests.includes(at) || missionPoints(rules, s) < at) return { ok: false, code: 'NOT_READY' };
  const { economy, credited } = earn(rules, s.economy, chest.reward.resources);
  const items = { ...chest.reward.items };
  if (items.panawagan) items.panawagan = Math.min(items.panawagan, rules.rewards.panawaganCap - s.inventory.panawagan);
  const inventory = { ...s.inventory, ...Object.fromEntries((Object.keys(items) as ItemId[]).map((k) => [k, s.inventory[k] + (items[k] ?? 0)])) };
  return { ok: true, state: { ...s, economy, inventory, missions: { ...s.missions, chests: [...s.missions.chests, at] } }, granted: { resources: credited, items } };
}

/** SYS §24: finished missions first, then the chests they open, lowest first. */
export function claimAll<S extends GameState>(rules: GameRules, s: S): Outcome<S, { readonly granted: Granted; readonly chests: number }> {
  let state = s;
  let granted = NOTHING;
  let chests = 0;
  for (const m of s.missions.list) { const r = claimMission(rules, state, m.id); if (r.ok) state = r.state; }
  for (const c of rules.missions.chests) {
    const r = claimChest(rules, state, c.at);
    if (!r.ok) continue;
    state = r.state;
    chests++;
    granted = { resources: plus<ResourceId>(granted.resources, r.granted.resources), items: plus<ItemId>(granted.items, r.granted.items) };
  }
  return state === s ? { ok: false, code: 'NOT_READY' } : { ok: true, state, granted, chests };
}

/** The daily reset in one step: repeat wins, what yesterday's missions still owed, and today's missions. */
export function refreshDay<S extends GameState>(rules: GameRules, s: S, nowUtcMs: number, maxResets: number): { state: S; owed: Granted | null } {
  const next = refreshSweep(rules, s, nowUtcMs, maxResets);
  if (next === s) return { state: s.missions.list.length === 0 ? draw(rules, s) : s, owed: null };
  const r = claimAll(rules, next);
  return { state: refreshTies(rules, draw(rules, r.ok ? r.state : next), s.sweep.dayIndex), owed: r.ok && r.chests > 0 ? r.granted : null };
}
