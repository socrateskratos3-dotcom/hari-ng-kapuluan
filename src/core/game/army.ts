import type { GiantId } from '../../content/game/samahan';
import type { FactionId } from '../../content/game/diplomacy';
import type { Attributes, FormationId, TroopCounts, TroopType } from '../../content/battle/types';
import type { ResourceId } from '../../content/economy/types';
import { addRanks, allOfRank, quality, rankCount, rankShare, strongest } from './ranks';
import type { Cost, GameRules, TroopRank } from '../../content/game/types';
import { trySpend } from '../economy/rates';
import { simulate } from '../battle/api';
import { splitCasualties } from '../battle/casualties';
import { TROOP_TYPES } from '../battle/troops';
import { isAllied } from './diplomacy';
import type { HeroId } from '../../content/heroes/roster';
import type { BattleResult, SideSetup } from '../battle/types';
import { dropGear, type GearItem } from './gear';
import { roleBonus } from './heirs';
import { signature } from './signature';
import type { BorderResult } from './heir-deeds';
import { addHeroXp, heroLevel } from './hero-level';
import { commanderFor, heroBusy, squadFor, squadHeroes, squadsReady } from './leader';
import { countMission } from './missions';
import { countWin } from './week';
import type { ChallengeResult } from './challenge';
import { postBonuses } from './posts';
import { addRulerXp, firstWinXp } from './ruler';
import {
  NO_TROOPS, addTroops, buildingLevel, earn, kingdomLevel, shortfall, troopTotal,
  type GameState, type Outcome, type Refusal, type Squads,
} from './state';

const validCounts = (c: TroopCounts): boolean => TROOP_TYPES.every((t) => Number.isSafeInteger(c[t]) && c[t] >= 0);

/** Training a rank 1 troop into rank 2 pays only the difference, in resources and time. PROVISIONAL - NOT CANON: SYS §14 has no such path. */
const step = (rules: GameRules, of: 'cost' | 'time', rank: TroopRank, from: 0 | TroopRank): number => rules.ranks[rank][of] - (from === 0 ? 0 : rules.ranks[from][of]);

/** Whole resources, rounded up. */
export function trainingCost(rules: GameRules, troops: TroopCounts, rank: TroopRank = 1, from: 0 | TroopRank = 0): Cost {
  const out: Partial<Record<ResourceId, number>> = {};
  for (const t of TROOP_TYPES) {
    for (const [k, v] of Object.entries(rules.troops[t].cost) as [ResourceId, number][]) {
      if (troops[t] > 0) out[k] = (out[k] ?? 0) + v * troops[t] * step(rules, 'cost', rank, from);
    }
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, Math.ceil(v)]));
}
/** SYS §14: n × t × rank × (1 − 0.04 × (SanayanL − 1)) × (1 − AdvisorTime). */
export function trainingTimeMs(rules: GameRules, troops: TroopCounts, sanayanLevel: number, advisorTime = 0, rank: TroopRank = 1, from: 0 | TroopRank = 0): number {
  const seconds = TROOP_TYPES.reduce((n, t) => n + troops[t] * rules.troops[t].secondsPerUnit, 0);
  return Math.round(seconds * step(rules, 'time', rank, from) * (1 - rules.trainingSpeedPerLevel * (sanayanLevel - 1)) * (1 - advisorTime) * 1000);
}

/** `firstMuster` is the one-time instant tutorial batch (SYS §5); its composition is fixed by the rules. */
export function startTraining<G extends GameState>(
  rules: GameRules, s: G, order: TroopCounts | 'firstMuster', nowUtcMs: number, rank: TroopRank = 1, from: 0 | TroopRank = 0,
): Outcome<G> {
  const muster = order === 'firstMuster';
  if (muster && s.flags.firstMusterUsed) return { ok: false, code: 'ALREADY_USED' };
  const troops = muster ? { ...NO_TROOPS, ...rules.firstMuster } : order;
  if (!validCounts(troops) || troopTotal(troops) === 0) return { ok: false, code: 'INVALID_AMOUNT' };
  if (buildingLevel(s, 'sanayan') < 1) return { ok: false, code: 'NEEDS_BUILDING', building: 'sanayan', amount: 1 };
  if (!Object.hasOwn(rules.ranks, rank) || (muster && rank !== 1) || ![0, 1, 2].includes(from) || from >= rank) return { ok: false, code: 'INVALID_AMOUNT' };
  if (buildingLevel(s, 'sanayan') < rules.ranks[rank].sanayan) return { ok: false, code: 'NEEDS_BUILDING', building: 'sanayan', amount: rules.ranks[rank].sanayan };
  if (s.training) return { ok: false, code: 'TRAINING_BUSY' };
  if (from > 0 && TROOP_TYPES.some((t) => troops[t] > rankCount(s.army.available, s.army.ranks, t)[from - 1]!)) return { ok: false, code: 'NOT_ENOUGH_TROOPS' };
  for (const t of TROOP_TYPES) {
    const { building, level } = rules.troops[t].requires;
    if (troops[t] > 0 && buildingLevel(s, building) < level) return { ok: false, code: 'NEEDS_BUILDING', building, amount: level };
  }
  const cost = trainingCost(rules, troops, rank, from);
  const economy = trySpend(s.economy, cost);
  if (!economy) return { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, cost) ?? {} };
  const endUtcMs = nowUtcMs + (muster ? 0 : trainingTimeMs(rules, troops, buildingLevel(s, 'sanayan'), postBonuses(rules, s).trainingTime, rank, from));
  // Troops who train again leave the army until they are done.
  const left = from === 0 ? { ...s, economy } : withArmy({ ...s, economy }, { ...s.army, available: addTroops(s.army.available, troops, -1), ranks: addRanks(s.army.ranks, allOfRank(troops, from), -1) });
  const next = { ...countMission(rules, left, 'train', troopTotal(troops)), training: { troops, rank, from, startUtcMs: nowUtcMs, endUtcMs } };
  return { ok: true, state: muster ? completeTraining({ ...next, flags: { ...s.flags, firstMusterUsed: true } }) : next };
}

export function completeTraining<G extends GameState>(s: G): G {
  if (!s.training) return s;
  const { troops, rank } = s.training;
  return withArmy({ ...s, training: null }, { ...s.army, available: addTroops(s.army.available, troops), ranks: addRanks(s.army.ranks, allOfRank(troops, rank)) });
}

/** Returns every wounded batch whose 20-minute recovery is over (Decision 23.4). */
export function recoverWounded<G extends GameState>(s: G, nowUtcMs: number): { state: G; healed: TroopCounts } {
  const ready = s.army.wounded.filter((w) => w.readyUtcMs <= nowUtcMs);
  if (ready.length === 0) return { state: s, healed: NO_TROOPS };
  const healed = ready.reduce((a, w) => addTroops(a, w.troops), NO_TROOPS);
  return {
    healed,
    state: withArmy(s, { available: addTroops(s.army.available, healed), ranks: ready.reduce((a, w) => addRanks(a, w.ranks), s.army.ranks), wounded: s.army.wounded.filter((w) => w.readyUtcMs > nowUtcMs) }),
  };
}

export const woundedTotal = (s: GameState): TroopCounts => s.army.wounded.reduce((a, w) => addTroops(a, w.troops), NO_TROOPS);

function withArmy<G extends GameState>(s: G, army: GameState['army']): G {
  const next = { ...s, army };
  return { ...next, economy: { ...s.economy, troops: troopTotal(army.available) + troopTotal(woundedTotal(next)) } };
}

/** SYS §15. Applied to the deployed army only; whether wounded count toward it is still open and is not needed here. */
export function armyCap(rules: GameRules, s: GameState): number {
  const c = rules.armyCap;
  // Whole troops only: rounded down (PROVISIONAL - NOT CANON); the small addend absorbs floating-point error.
  return Math.floor((c.base + c.perPamumuno * commanderFor(rules, s, s.leader).attributes.pamumuno + c.perSanayanLevel * buildingLevel(s, 'sanayan')) * (1 + signature(rules, s.leader, 'army')) + 1e-9);
}
/** SYS §17: Kingdom Level a stage's chapter needs. */
export const stageKL = (rules: GameRules, stage: number): number => rules.battle.stages.find((d) => d.stage === stage)?.kingdomLevel ?? Infinity;
export const stageUnlocked = (rules: GameRules, s: GameState, stage: number): boolean =>
  kingdomLevel(s) >= stageKL(rules, stage) && stage >= 1 && stage <= s.stageStars.length && (stage === 1 || (s.stageStars[stage - 2] ?? 0) > 0);

export interface StageReward { readonly resources: Cost; readonly aralSmall: number; readonly panawagan: number; readonly heroXp: number }
/** SYS §17 first-clear reward and SYS §10 hero XP. */
export function firstClearReward(rules: GameRules, stage: number): StageReward {
  const r = rules.rewards;
  const pk = r.palayKahoy[0] + r.palayKahoy[1] * stage;
  return {
    resources: { palay: pk, kahoy: pk, ginto: r.ginto[0] + r.ginto[1] * stage },
    aralSmall: r.aralBase + Math.floor(stage / r.aralStageDivisor), panawagan: rules.battle.stages.find((d) => d.stage === stage)?.boss ? r.bossPanawagan : r.panawagan,
    heroXp: rules.heroXp.firstClear[0] + rules.heroXp.firstClear[1] * stage,
  };
}

/** SYS §17 reward of a repeat win while the allowance lasts. Its hero XP can end in a half. */
export function repeatReward(rules: GameRules, stage: number): StageReward {
  const first = firstClearReward(rules, stage);
  const resources = Object.fromEntries(Object.entries(first.resources).map(([k, v]) => [k, Math.round(v * rules.repeat.resources)]));
  return { resources, aralSmall: 0, panawagan: 0, heroXp: first.heroXp * rules.repeat.heroXp };
}
/** What winning this stage now would give; null = nothing. */
export const nextReward = (rules: GameRules, s: GameState, stage: number): StageReward | null =>
  (s.stageStars[stage - 1] ?? 0) === 0 ? firstClearReward(rules, stage) : s.sweep.bank > 0 ? repeatReward(rules, stage) : null;

export interface BattleOrder { readonly stage: number; readonly troops: TroopCounts; readonly formation: FormationId;
  /** The ally who sends troops. PROVISIONAL - NOT CANON: one ally a battle, on top of the army limit. */
  readonly ally?: FactionId | null }
/** The player's own part of the battle; an ally's troops go home by themselves. */
export interface OwnTroops { readonly sent: TroopCounts; readonly standing: TroopCounts; readonly wounded: TroopCounts; readonly dead: TroopCounts }
/** One battle against the giant of a samahan. `before`: the damage all members had done until then. */
export interface GiantReport { readonly id: GiantId; readonly level: number; readonly hp: number; readonly before: number; readonly damage: number }
export interface BattleReport { readonly result: BattleResult; readonly own: OwnTroops;
  readonly aid: { readonly from: FactionId; readonly sent: number; readonly lost: number } | null; readonly leader: HeroId;
  /** The hero in front of each kind of troops. */
  readonly squads: Squads; readonly reward: StageReward | null;
  /** An item found on the first win. */
  readonly found: GearItem | null;
  /** The stage had been won before. */
  readonly repeat: boolean;
  /** Every hero who fought, the leader first, with the level before and after. Each gains the reward's hero XP. */
  /** Hard mode, the watchtower or a rematch. */
  readonly challenge?: ChallengeResult;
  /** Led by an heir against raiders at the border. */
  readonly border?: BorderResult;
  readonly giant?: GiantReport;
  /** An attack in a war between samahan. */
  readonly war?: { readonly stars: number };
  /** The other player, in the Arena or in a war. */
  readonly rival?: { readonly name: string; readonly leader: HeroId; readonly squads?: Squads };
  readonly party: readonly { readonly id: HeroId; readonly before: number; readonly after: number }[] }

/** Whether these troops can march now, whoever they fight. */
export function checkArmy(rules: GameRules, s: GameState, o: BattleOrder): Refusal | undefined {
  if (heroBusy(s, s.leader)) return { ok: false, code: 'COMMANDER_AWAY' }; // SYS §13: stationed heroes cannot join
  return checkTroops(rules, s, o, armyCap(rules, s));
}
/** The troops themselves, whoever leads them. */
export function checkTroops(rules: GameRules, s: GameState, o: BattleOrder, cap: number): Refusal | undefined {
  const kl = Object.hasOwn(rules.formationUnlockKL, o.formation) ? rules.formationUnlockKL[o.formation] : Infinity;
  if (kingdomLevel(s) < kl) return { ok: false, code: 'FORMATION_LOCKED', amount: kl };
  if (!validCounts(o.troops)) return { ok: false, code: 'INVALID_AMOUNT' };
  if (TROOP_TYPES.some((t) => o.troops[t] > s.army.available[t])) return { ok: false, code: 'NOT_ENOUGH_TROOPS' };
  if (troopTotal(o.troops) === 0) return { ok: false, code: 'EMPTY_ARMY' };
  if (o.ally && !isAllied(rules, s, o.ally)) return { ok: false, code: 'NOT_ALLIED' };
  return troopTotal(o.troops) > cap ? { ok: false, code: 'OVER_ARMY_CAP', amount: cap } : undefined;
}

export function checkBattle(rules: GameRules, s: GameState, o: BattleOrder): Refusal | undefined {
  if (kingdomLevel(s) < stageKL(rules, o.stage) && stageKL(rules, o.stage) < Infinity) return { ok: false, code: 'NEEDS_KINGDOM_LEVEL', amount: stageKL(rules, o.stage) };
  if (!Number.isInteger(o.stage) || !stageUnlocked(rules, s, o.stage)) return { ok: false, code: 'STAGE_LOCKED' };
  return checkArmy(rules, s, o);
}

/** SYS §19: 100 troops of the ally's own kind. */
export const aidTroops = (rules: GameRules, ally: FactionId | null | undefined): TroopCounts =>
  (ally ? { ...NO_TROOPS, [rules.diplomacy.aid.troops[ally]]: rules.diplomacy.aid.count } : NO_TROOPS);

/** Shares each type's losses between the player and the ally by numbers. Nobody pays for the ally's losses. */
function ownPart(rules: GameRules, leader: HeroId | null, sent: TroopCounts, aid: TroopCounts, result: BattleResult): { own: OwnTroops; lost: TroopCounts } {
  const all = result.player.lost;
  const lost = { ...NO_TROOPS } as Record<TroopType, number>;
  for (const t of TROOP_TYPES) lost[t] = aid[t] === 0 ? all[t] : all[t] - Math.round((all[t] * aid[t]) / (sent[t] + aid[t]));
  return { lost, own: { sent, standing: addTroops(sent, lost, -1), ...splitCasualties(lost, Math.min(100, rules.battle.woundedSharePercent + 100 * (leader ? signature(rules, leader, 'saved') : 0))) } };
}

/** The player's army for a battle: leader, a hero for each kind of troops, troops and marshal. */
export function playerSide(rules: GameRules, s: GameState, o: BattleOrder, nowUtcMs: number): SideSetup {
  const { attributes, active, command, passives } = commanderFor(rules, s, s.leader);
  const troops = addTroops(o.troops, aidTroops(rules, o.ally)); // an ally's troops are rank 1
  const ready = squadsReady(s, troops);
  const squads = Object.fromEntries(TROOP_TYPES.flatMap((t) => (ready[t] ? [[t, squadFor(rules, s, ready[t])]] : [])));
  const ranked = quality(rules, troops, strongest(s.army.ranks, o.troops));
  const might = 1 + signature(rules, s.leader, 'might');
  return {
    troops, quality: { bantay: ranked.bantay * might, talim: ranked.talim * might, mamamana: ranked.mamamana * might, sagwan: ranked.sagwan * might }, commander: attributes, lieutenants: [], squads, formation: o.formation,
    strength: 1, starving: s.economy.starving, attackBonus: roleBonus(rules, s, 'marshal', nowUtcMs), ...(active ? { active } : {}), ...(command ? { command } : {}),
    passives,
  };
}

/** Troops led by someone who is not a hero: no skills, no other heroes, no ally. */
export const troopSide = (rules: GameRules, s: GameState, o: BattleOrder, commander: Attributes): SideSetup => ({
  troops: o.troops, quality: quality(rules, o.troops, strongest(s.army.ranks, o.troops)), commander, lieutenants: [], formation: o.formation, strength: 1, starving: s.economy.starving, passives: [],
});

/** Takes the losses of a finished battle from the army; the wounded come back later. `unhurt` = everyone goes home. */
export function settleBattle<G extends GameState>(rules: GameRules, s: G, o: BattleOrder, result: BattleResult, nowUtcMs: number, unhurt = false, leader: HeroId | null = s.leader): { readonly state: G; readonly own: OwnTroops; readonly aid: BattleReport['aid'] } {
  const { own, lost } = ownPart(rules, leader, o.troops, aidTroops(rules, o.ally), result);
  const aid = o.ally ? { from: o.ally, sent: troopTotal(aidTroops(rules, o.ally)), lost: troopTotal(result.player.lost) - troopTotal(lost) } : null;
  if (unhurt) return { state: s, own, aid };
  const { wounded } = own;
  const sent = strongest(s.army.ranks, o.troops);
  const fallen = rankShare(lost, o.troops, sent);
  return { own, aid, state: withArmy(s, {
    available: addTroops(s.army.available, lost, -1), ranks: addRanks(s.army.ranks, fallen, -1),
    wounded: troopTotal(wounded) > 0
      ? [...s.army.wounded, { troops: wounded, ranks: rankShare(wounded, lost, fallen), readyUtcMs: nowUtcMs + rules.woundedRecoveryMs }] : s.army.wounded,
  }) };
}

/** One transaction: battle, casualties, best stars and the reward. A rewarded repeat win uses one of the allowance; a defeat uses none. */
export function fightStage<G extends GameState>(
  rules: GameRules, s: G, o: BattleOrder, nowUtcMs: number,
): Outcome<G, { readonly report: BattleReport }> {
  const refused = checkBattle(rules, s, o);
  if (refused) return refused;
  const result = simulate(rules.battle, { stage: o.stage, player: playerSide(rules, s, o, nowUtcMs) }, s.battleSeed);
  const after = settleBattle(rules, s, o, result, nowUtcMs);
  const { own, aid } = after;
  let state = after.state;
  const best = s.stageStars[o.stage - 1] ?? 0;
  const squads = squadsReady(s, addTroops(o.troops, aidTroops(rules, o.ally)));
  const party = [s.leader, ...squadHeroes(squads)];
  let reward: StageReward | null = null;
  const r = result.stars > 0 ? nextReward(rules, s, o.stage) : null;
  if (r) {
    const { economy, credited } = earn(rules, state.economy, r.resources);
    const panawagan = Math.min(r.panawagan, rules.rewards.panawaganCap - s.inventory.panawagan);
    reward = { resources: credited, aralSmall: r.aralSmall, panawagan, heroXp: r.heroXp };
    state = {
      ...party.reduce((g, id) => addHeroXp(g, id, r.heroXp), state), economy, sweep: { ...s.sweep, bank: s.sweep.bank - (best > 0 ? 1 : 0) },
      inventory: { ...s.inventory, panawagan: s.inventory.panawagan + panawagan, aralSmall: s.inventory.aralSmall + r.aralSmall },
    };
  }
  if (r) state = addRulerXp(state, best > 0 ? rules.ruler.xp.repeatWin : firstWinXp(rules, o.stage));
  const drop = r && best === 0 ? dropGear(rules, state) : null;
  if (drop) state = drop.state;
  state = {
    ...(result.stars > 0 ? countWin(countMission(rules, state, 'win', 1)) : state),
    stageStars: s.stageStars.map((v, i) => (i === o.stage - 1 ? Math.max(v, result.stars) : v)),
    battleSeed: (s.battleSeed + 0x9e3779b9) >>> 0, // next battle differs; reloading cannot re-roll a fought one
  };
  return { ok: true, state, report: { result, own, aid, leader: s.leader, squads, reward, found: drop?.item ?? null, repeat: best > 0, party: party.map((id) => ({ id, before: heroLevel(rules, s, id), after: heroLevel(rules, state, id) })) } };
}

/** Why this stage cannot be swept now; undefined = it can. */
export const checkSweep = (s: GameState, stage: number): Refusal | undefined =>
  (s.stageStars[stage - 1] ?? 0) < 3 ? { ok: false, code: 'SWEEP_LOCKED' } : s.sweep.bank < 1 ? { ok: false, code: 'NO_ATTEMPTS' } : undefined;
/** SYS §17: the same battle with the same casualties, for stages won with three stars. */
export const sweepStage = <G extends GameState>(rules: GameRules, s: G, o: BattleOrder, nowUtcMs: number): Outcome<G, { readonly report: BattleReport }> =>
  checkSweep(s, o.stage) ?? fightStage(rules, s, o, nowUtcMs);
