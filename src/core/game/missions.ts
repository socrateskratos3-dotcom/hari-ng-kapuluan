import type { MissionId } from '../../content/game/missions';
import type { GameRules } from '../../content/game/types';
import { createPrng } from '../battle/prng';
import { buildingLevel, kingdomLevel, type GameState, type Outcome } from './state';
import { refreshTies } from './diplomacy';
import { addGranted, grant, type Granted } from './reward';
import { refreshSweep } from './sweep';
import { refreshWeek, weekOf } from './week';
import { refreshChallenge } from './challenge-state';
import { closeFestival } from './festival';
import { closeHabagat } from './habagat';
import { closeContest, countContest } from './contest';
import { addRulerXp } from './ruler';

export type { Granted } from './reward';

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

/** Counts something the player did, up to the target, and for the weekly contest. */
export function countMission<S extends GameState>(rules: GameRules, before: S, id: MissionId, amount: number): S {
  const s = countContest(rules, before, id, amount);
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

export function claimMission<S extends GameState>(rules: GameRules, s: S, id: MissionId): Outcome<S> {
  const m = s.missions.list.find((x) => x.id === id);
  if (!m || m.claimed || !done(rules, m)) return { ok: false, code: 'NOT_READY' };
  return { ok: true, state: addRulerXp({ ...s, missions: { ...s.missions, list: s.missions.list.map((x) => (x === m ? { ...x, claimed: true } : x)) } }, rules.ruler.xp.mission) };
}

export function claimChest<S extends GameState>(rules: GameRules, s: S, at: number): Outcome<S, { readonly granted: Granted }> {
  const chest = rules.missions.chests.find((c) => c.at === at);
  if (!chest || s.missions.chests.includes(at) || missionPoints(rules, s) < at) return { ok: false, code: 'NOT_READY' };
  const { state, granted } = grant(rules, s, chest.reward);
  return { ok: true, state: { ...state, missions: { ...s.missions, chests: [...s.missions.chests, at] } }, granted };
}

/** SYS §24: finished missions first, then the chests they open, lowest first. */
export function claimAll<S extends GameState>(rules: GameRules, s: S): Outcome<S, { readonly granted: Granted; readonly chests: number }> {
  let state = s;
  let granted: Granted = { resources: {}, items: {} };
  let chests = 0;
  for (const m of s.missions.list) { const r = claimMission(rules, state, m.id); if (r.ok) state = r.state; }
  for (const c of rules.missions.chests) {
    const r = claimChest(rules, state, c.at);
    if (!r.ok) continue;
    state = r.state;
    chests++;
    granted = addGranted(granted, r.granted);
  }
  return state === s ? { ok: false, code: 'NOT_READY' } : { ok: true, state, granted, chests };
}

/** The daily reset in one step: repeat wins, what finished missions still owed, and the new missions. */
export function refreshDay<S extends GameState>(rules: GameRules, s: S, nowUtcMs: number, maxResets: number): { state: S; owed: Granted | null } {
  const next = refreshSweep(rules, s, nowUtcMs, maxResets);
  if (next === s) return { state: s.missions.list.length === 0 ? draw(rules, s) : s, owed: null };
  const r = claimAll(rules, next);
  const daily = r.ok && r.chests > 0 ? r.granted : null;
  const w = refreshWeek(rules, r.ok ? r.state : next, s.sweep.dayIndex);
  const f = closeFestival(rules, w.state);
  const k = closeContest(rules, f.state);
  const h = closeHabagat(rules, k.state);
  const state = { ...h.state, challenge: refreshChallenge(rules, f.state.challenge, weekOf(f.state.sweep.dayIndex) !== weekOf(s.sweep.dayIndex)) };
  const owed = [w.owed, f.owed, k.owed, h.owed].reduce<Granted | null>((a, b) => (b ? addGranted(a, b) : a), daily);
  return { state: refreshTies(rules, draw(rules, state), s.sweep.dayIndex), owed };
}
