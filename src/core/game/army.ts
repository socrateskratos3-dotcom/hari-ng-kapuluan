import type { Attributes, FormationId, TroopCounts } from '../../content/battle/types';
import type { ResourceId } from '../../content/economy/types';
import type { Cost, GameRules } from '../../content/game/types';
import { trySpend } from '../economy/rates';
import { simulate } from '../battle/api';
import { TROOP_TYPES } from '../battle/troops';
import type { ActiveSetup, BattleResult } from '../battle/types';
import { roleBonus } from './heirs';
import { postBonuses, postOf, tutorOf } from './posts';
import {
  NO_TROOPS, addTroops, buildingLevel, earn, kingdomLevel, shortfall, troopTotal,
  type GameState, type Outcome, type Refusal,
} from './state';

export interface Commander { readonly attributes: Attributes; readonly active: ActiveSetup }

const validCounts = (c: TroopCounts): boolean => TROOP_TYPES.every((t) => Number.isSafeInteger(c[t]) && c[t] >= 0);

export function trainingCost(rules: GameRules, troops: TroopCounts): Cost {
  const out: Partial<Record<ResourceId, number>> = {};
  for (const t of TROOP_TYPES) {
    for (const [k, v] of Object.entries(rules.troops[t].cost) as [ResourceId, number][]) {
      if (troops[t] > 0) out[k] = (out[k] ?? 0) + v * troops[t];
    }
  }
  return out;
}
/** SYS §14: n × t × (1 − 0.04 × (SanayanL − 1)) × (1 − AdvisorTime). */
export function trainingTimeMs(rules: GameRules, troops: TroopCounts, sanayanLevel: number, advisorTime = 0): number {
  const seconds = TROOP_TYPES.reduce((n, t) => n + troops[t] * rules.troops[t].secondsPerUnit, 0);
  return Math.round(seconds * (1 - rules.trainingSpeedPerLevel * (sanayanLevel - 1)) * (1 - advisorTime) * 1000);
}

/** `firstMuster` is the one-time instant tutorial batch (SYS §5); its composition is fixed by the rules. */
export function startTraining<G extends GameState>(
  rules: GameRules, s: G, order: TroopCounts | 'firstMuster', nowUtcMs: number,
): Outcome<G> {
  const muster = order === 'firstMuster';
  if (muster && s.flags.firstMusterUsed) return { ok: false, code: 'ALREADY_USED' };
  const troops = muster ? { ...NO_TROOPS, ...rules.firstMuster } : order;
  if (!validCounts(troops) || troopTotal(troops) === 0) return { ok: false, code: 'INVALID_AMOUNT' };
  if (buildingLevel(s, 'sanayan') < 1) return { ok: false, code: 'NEEDS_BUILDING', building: 'sanayan', amount: 1 };
  if (s.training) return { ok: false, code: 'TRAINING_BUSY' };
  for (const t of TROOP_TYPES) {
    const { building, level } = rules.troops[t].requires;
    if (troops[t] > 0 && buildingLevel(s, building) < level) return { ok: false, code: 'NEEDS_BUILDING', building, amount: level };
  }
  const cost = trainingCost(rules, troops);
  const economy = trySpend(s.economy, cost);
  if (!economy) return { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, cost) ?? {} };
  const endUtcMs = nowUtcMs + (muster ? 0 : trainingTimeMs(rules, troops, buildingLevel(s, 'sanayan'), postBonuses(rules.heroes, s).trainingTime));
  const next = { ...s, economy, training: { troops, startUtcMs: nowUtcMs, endUtcMs } };
  return { ok: true, state: muster ? completeTraining({ ...next, flags: { ...s.flags, firstMusterUsed: true } }) : next };
}

export function completeTraining<G extends GameState>(s: G): G {
  if (!s.training) return s;
  return withArmy({ ...s, training: null }, { ...s.army, available: addTroops(s.army.available, s.training.troops) });
}

/** Returns every wounded batch whose 20-minute recovery is over (Decision 23.4). */
export function recoverWounded<G extends GameState>(s: G, nowUtcMs: number): { state: G; healed: TroopCounts } {
  const ready = s.army.wounded.filter((w) => w.readyUtcMs <= nowUtcMs);
  if (ready.length === 0) return { state: s, healed: NO_TROOPS };
  const healed = ready.reduce((a, w) => addTroops(a, w.troops), NO_TROOPS);
  return {
    healed,
    state: withArmy(s, { available: addTroops(s.army.available, healed), wounded: s.army.wounded.filter((w) => w.readyUtcMs > nowUtcMs) }),
  };
}

export const woundedTotal = (s: GameState): TroopCounts => s.army.wounded.reduce((a, w) => addTroops(a, w.troops), NO_TROOPS);

function withArmy<G extends GameState>(s: G, army: GameState['army']): G {
  const next = { ...s, army };
  return { ...next, economy: { ...s.economy, troops: troopTotal(army.available) + troopTotal(woundedTotal(next)) } };
}

/** SYS §15. Applied to the deployed army only; whether wounded count toward it is still open and is not needed here. */
export function armyCap(rules: GameRules, s: GameState, commander: Commander): number {
  const c = rules.armyCap;
  return c.base + c.perPamumuno * commander.attributes.pamumuno + c.perSanayanLevel * buildingLevel(s, 'sanayan');
}
export const stageUnlocked = (s: GameState, stage: number): boolean =>
  stage >= 1 && stage <= s.stageStars.length && (stage === 1 || (s.stageStars[stage - 2] ?? 0) > 0);

export interface StageReward { readonly resources: Cost; readonly aralSmall: number; readonly panawagan: number }
/** SYS §17 first-clear reward (hero, equipment and XP parts are not in Release 1). */
export function firstClearReward(rules: GameRules, stage: number): StageReward {
  const r = rules.rewards;
  const pk = r.palayKahoy[0] + r.palayKahoy[1] * stage;
  return {
    resources: { palay: pk, kahoy: pk, ginto: r.ginto[0] + r.ginto[1] * stage },
    aralSmall: r.aralBase + Math.floor(stage / r.aralStageDivisor), panawagan: r.panawagan,
  };
}

export interface BattleOrder { readonly stage: number; readonly troops: TroopCounts; readonly formation: FormationId }
export interface BattleReport { readonly result: BattleResult; readonly reward: StageReward | null }

export function checkBattle(rules: GameRules, s: GameState, o: BattleOrder, commander: Commander): Refusal | undefined {
  if (!Number.isInteger(o.stage) || !stageUnlocked(s, o.stage)) return { ok: false, code: 'STAGE_LOCKED' };
  if (postOf(s, rules.heroes.commander) || tutorOf(s, rules.heroes.commander) !== null) return { ok: false, code: 'COMMANDER_AWAY' }; // SYS §13: stationed heroes cannot join
  const kl = Object.hasOwn(rules.formationUnlockKL, o.formation) ? rules.formationUnlockKL[o.formation] : Infinity;
  if (kingdomLevel(s) < kl) return { ok: false, code: 'FORMATION_LOCKED', amount: kl };
  if (!validCounts(o.troops)) return { ok: false, code: 'INVALID_AMOUNT' };
  if (TROOP_TYPES.some((t) => o.troops[t] > s.army.available[t])) return { ok: false, code: 'NOT_ENOUGH_TROOPS' };
  if (troopTotal(o.troops) === 0) return { ok: false, code: 'EMPTY_ARMY' };
  const cap = armyCap(rules, s, commander);
  return troopTotal(o.troops) > cap ? { ok: false, code: 'OVER_ARMY_CAP', amount: cap } : undefined;
}

/** One transaction: battle, casualties, best stars and the first-clear reward. Repeat clears grant nothing in Release 1. */
export function fightStage<G extends GameState>(
  rules: GameRules, s: G, o: BattleOrder, commander: Commander, nowUtcMs: number,
): Outcome<G, { readonly report: BattleReport }> {
  const refused = checkBattle(rules, s, o, commander);
  if (refused) return refused;
  const result = simulate(rules.battle, {
    stage: o.stage,
    player: {
      troops: o.troops, commander: commander.attributes, lieutenants: [], formation: o.formation,
      strength: 1, starving: s.economy.starving, attackBonus: roleBonus(rules, s, 'marshal', nowUtcMs), active: commander.active, passives: [],
    },
  }, s.battleSeed);
  const { lost, wounded } = result.player;
  let state = withArmy(s, {
    available: addTroops(s.army.available, lost, -1),
    wounded: troopTotal(wounded) > 0
      ? [...s.army.wounded, { troops: wounded, readyUtcMs: nowUtcMs + rules.woundedRecoveryMs }] : s.army.wounded,
  });
  const best = s.stageStars[o.stage - 1] ?? 0;
  let reward: StageReward | null = null;
  if (result.stars > 0 && best === 0) {
    const r = firstClearReward(rules, o.stage);
    const { economy, credited } = earn(rules, state.economy, r.resources);
    const panawagan = Math.min(r.panawagan, rules.rewards.panawaganCap - s.inventory.panawagan);
    reward = { resources: credited, aralSmall: r.aralSmall, panawagan };
    state = {
      ...state, economy,
      inventory: { panawagan: s.inventory.panawagan + panawagan, aralSmall: s.inventory.aralSmall + r.aralSmall },
    };
  }
  state = {
    ...state,
    stageStars: s.stageStars.map((v, i) => (i === o.stage - 1 ? Math.max(v, result.stars) : v)),
    battleSeed: (s.battleSeed + 0x9e3779b9) >>> 0, // next battle differs; reloading cannot re-roll a fought one
  };
  return { ok: true, state, report: { result, reward } };
}
