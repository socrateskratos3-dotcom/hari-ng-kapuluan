import type { ChallengeMode, Condition } from '../../content/game/challenges';
import type { GameRules } from '../../content/game/types';
import type { ChestReward } from '../../content/game/missions';
import type { TroopCounts } from '../../content/battle/types';
import { skirmish } from '../battle/api';
import { allocateByMix } from '../battle/casualties';
import { buildStageEnemy } from '../battle/enemy';
import type { SideSetup } from '../battle/types';
import { aidTroops, armyCap, checkArmy, playerSide, settleBattle, type BattleOrder, type BattleReport } from './army';
import { bossStages } from './challenge-state';
import { addHeroXp, heroLevel } from './hero-level';
import { squadHeroes, squadsReady } from './leader';
import { checkIsleBattle, eatBaon, isleBattle, isleBattleWon } from './isles';
import { countMission } from './missions';
import { grant, type Granted } from './reward';
import { NO_SQUADS, addTroops, troopTotal, type GameState, type Outcome, type Refusal } from './state';
import { countWin } from './week';

/** `stage` is the campaign stage in hard mode, the floor in the watchtower, the boss's stage in a rematch, and the number of the battle on the islands. */
export interface ChallengeOrder extends BattleOrder { readonly mode: ChallengeMode }
export interface Prize { readonly reward: ChestReward; readonly heroXp: number }
export interface ChallengeResult {
  readonly mode: ChallengeMode; readonly n: number; readonly stars: number;
  /** The enemy lost, but not in time. */
  readonly slow: boolean;
  /** The campaign stage of the boss who led the enemy. */
  readonly boss: number | null;
  readonly prize: { readonly granted: Granted; readonly heroXp: number } | null;
  /** The reward for an island that is now wholly explored. */
  readonly whole?: Granted;
}
const LOCKED: Refusal = { ok: false, code: 'STAGE_LOCKED' };

/** Hard mode opens a chapter once its boss has been beaten, one stage after the other. */
export const hardOpen = (rules: GameRules, s: GameState, stage: number): boolean => {
  const def = rules.battle.stages.find((d) => d.stage === stage);
  return def !== undefined && rules.battle.stages.every((d) => d.chapter !== def.chapter || (s.stageStars[d.stage - 1] ?? 0) > 0) &&
    (stage === 1 || (s.challenge.hard[stage - 2] ?? 0) > 0);
};
export const towerOpen = (rules: GameRules, s: GameState): boolean => (s.stageStars[rules.challenges.tower.afterStage - 1] ?? 0) > 0;
export const conditionOf = (rules: GameRules, mode: ChallengeMode, n: number): Condition | null => (mode === 'hard' ? rules.challenges.hard.conditions[n - 1] ?? null : null);
export const isBossFloor = (rules: GameRules, floor: number): boolean => floor % rules.challenges.tower.bossEvery === 0;
/** Bosses take turns on the floors they hold. */
export const floorBoss = (rules: GameRules, floor: number): number | null => {
  const all = bossStages(rules);
  return isBossFloor(rules, floor) ? all[(floor / rules.challenges.tower.bossEvery - 1) % all.length] ?? null : null;
};
/** How many troops may march. */
export const challengeCap = (rules: GameRules, s: GameState, mode: ChallengeMode, n: number): number =>
  Math.floor(armyCap(rules, s) * (conditionOf(rules, mode, n) === 'few' ? rules.challenges.fewShare : 1) + 1e-9);

export function challengeEnemy(rules: GameRules, s: GameState, mode: ChallengeMode, n: number): SideSetup {
  const r = rules.challenges;
  if (mode === 'isle') return buildStageEnemy(rules.battle, isleBattle(rules, n)?.battle.stage ?? 1);
  if (mode === 'tower') {
    const e = rules.battle.enemy;
    // The campaign's own growth (SYS §18), carried on without an end.
    const rise = r.tower.firstStage - 1 + r.tower.step * (n - 1);
    const boss = rules.battle.stages.find((d) => d.stage === floorBoss(rules, n))?.boss;
    const a = (e.attributeBase + e.attributeStep * rise) * (boss ? e.bossAttributes : 1);
    const chapters = [...new Map(rules.battle.stages.map((d) => [d.chapter, d.mix])).values()];
    const shapes = Object.keys(rules.battle.formations) as SideSetup['formation'][];
    return {
      troops: allocateByMix(Math.round(e.baseTroops * Math.pow(e.troopGrowth, rise)), chapters[(n - 1) % chapters.length]!),
      commander: { lakas: a, tatag: a, liksi: a, talino: a, pamumuno: a }, lieutenants: [], formation: shapes[(n - 1) % shapes.length]!, strength: 1 + e.strengthStep * rise, starving: false, passives: [],
      ...(boss ? { hpBonus: e.bossHpBonus, active: { id: boss.skill, level: Math.min(rules.battle.maxSkillLevel, 1 + Math.floor(n / 20)), rarityScale: boss.rarityScale } } : {}),
    };
  }
  const condition = conditionOf(rules, mode, n);
  const base = buildStageEnemy(rules.battle, n, condition === 'guard' ? 'pader' : condition === 'rage' ? 'sibat' : 'hanay');
  if (mode === 'hard') {
    const troops = Object.fromEntries(Object.entries(base.troops).map(([t, v]) => [t, Math.round(v * r.hard.troops)])) as unknown as TroopCounts;
    return { ...base, troops, strength: base.strength * r.hard.strength };
  }
  const power = s.challenge.power[bossStages(rules).indexOf(n)] ?? 0;
  return { ...base, strength: base.strength * (r.rematch.strength + r.rematch.perWin * power), ...(base.active ? { active: { ...base.active, level: Math.min(rules.battle.maxSkillLevel, 1 + power) } } : {}) };
}
/** The player's side: some conditions send the other heroes home. */
export const challengeSide = (rules: GameRules, s: GameState, o: ChallengeOrder, now: number): SideSetup =>
  playerSide(rules, conditionOf(rules, o.mode, o.stage) === 'alone' ? { ...s, squads: NO_SQUADS } : s, o, now);

export function checkChallenge(rules: GameRules, s: GameState, o: ChallengeOrder, now: number): Refusal | undefined {
  const n = o.stage;
  const c = s.challenge;
  const tries = (): Refusal | null => (c.tries < 1 ? { ok: false, code: 'NO_TRIES' } : null);
  if (o.mode === 'hard') { if (!hardOpen(rules, s, n)) return LOCKED; }
  else if (o.mode === 'isle') { const no = checkIsleBattle(rules, s, n, now); if (no) return no; }
  else if (o.mode === 'tower') {
    if (!towerOpen(rules, s) || n !== c.floor + 1 || n > rules.challenges.tower.top) return LOCKED;
    const none = tries();
    if (none) return none;
  } else {
    const i = bossStages(rules).indexOf(n);
    if (i < 0 || (s.stageStars[n - 1] ?? 0) === 0) return LOCKED;
    if (c.beaten[i]) return { ok: false, code: 'BEATEN_THIS_WEEK' };
    const none = tries();
    if (none) return none;
  }
  if (conditionOf(rules, o.mode, n) === 'alone' && o.ally) return { ok: false, code: 'NO_ALLIES_HERE' };
  const army = checkArmy(rules, s, o);
  if (army) return army;
  const cap = challengeCap(rules, s, o.mode, n);
  return troopTotal(o.troops) > cap ? { ok: false, code: 'OVER_ARMY_CAP', amount: cap } : undefined;
}

const times = (resources: ChestReward['resources'], by: number): ChestReward['resources'] => Object.fromEntries(Object.entries(resources).map(([k, v]) => [k, Math.round(v * by)]));
/** What a win now would give; null = nothing. */
export function challengePrize(rules: GameRules, s: GameState, mode: ChallengeMode, n: number): Prize | null {
  const r = rules.challenges;
  if (mode === 'isle') { const b = isleBattle(rules, n)?.battle; return b ? { reward: b.reward, heroXp: b.heroXp } : null; }
  if (mode === 'tower') {
    const items = n % 10 === 0 ? r.tower.tenthItems : isBossFloor(rules, n) ? r.tower.bossItems : {};
    return { reward: { resources: Object.fromEntries(Object.entries(r.tower.resources).map(([k, [base, per]]) => [k, base + per * n])), items }, heroXp: r.tower.heroXp[0] + r.tower.heroXp[1] * n };
  }
  const i = bossStages(rules).indexOf(n);
  if (mode === 'rematch') {
    return { reward: { resources: times(r.rematch.resources, (i + 1) * (1 + r.rematch.rewardPerWin * (s.challenge.power[i] ?? 0))), items: r.rematch.items }, heroXp: r.rematch.heroXp * (i + 1) };
  }
  const first = rules.rewards;
  const pk = first.palayKahoy[0] + first.palayKahoy[1] * n;
  const resources = times({ palay: pk, kahoy: pk, ginto: first.ginto[0] + first.ginto[1] * n }, r.hard.resources);
  const heroXp = (rules.heroXp.firstClear[0] + rules.heroXp.firstClear[1] * n) * r.hard.heroXp;
  if ((s.challenge.hard[n - 1] ?? 0) === 0) return { reward: { resources, items: i >= 0 ? r.hard.bossItems : r.hard.items }, heroXp };
  return s.sweep.bank > 0 ? { reward: { resources: times(resources, rules.repeat.resources), items: {} }, heroXp: heroXp * rules.repeat.heroXp } : null;
}

/** One transaction: battle, losses, progress and prize. Only hard mode is war: elsewhere nobody is hurt, and a defeat uses one of the day's tries, or one baon on the islands. */
export function fightChallenge<G extends GameState>(rules: GameRules, s: G, o: ChallengeOrder, now: number): Outcome<G, { readonly report: BattleReport }> {
  const refused = checkChallenge(rules, s, o, now);
  if (refused) return refused;
  const { mode, stage: n } = o;
  const condition = conditionOf(rules, mode, n);
  const result = skirmish(rules.battle, challengeSide(rules, s, o, now), challengeEnemy(rules, s, mode, n), mode === 'tower' || mode === 'isle' ? 0 : n, s.battleSeed);
  const after = settleBattle(rules, s, o, result, now, mode !== 'hard');
  const slow = condition === 'swift' && result.winner === 'player' && result.rounds > rules.challenges.swiftRounds;
  const won = result.winner === 'player' && !slow;
  const squads = condition === 'alone' ? NO_SQUADS : squadsReady(s, addTroops(o.troops, aidTroops(rules, o.ally)));
  const party = [s.leader, ...squadHeroes(squads)];
  const prize = won ? challengePrize(rules, s, mode, n) : null;
  const paid = prize ? grant(rules, after.state, prize.reward) : null;
  let state: G = paid ? party.reduce((g, id) => addHeroXp(g, id, prize!.heroXp), paid.state) : after.state;
  if (won) state = countWin(countMission(rules, state, 'win', 1));
  const c = s.challenge;
  const i = mode === 'isle' ? -1 : bossStages(rules).indexOf(n);
  const lost = { ...c, tries: c.tries - 1 };
  const isle = mode === 'isle' && won ? isleBattleWon(rules, state, n) : null;
  if (mode === 'isle') state = isle?.state ?? eatBaon(rules, state, now);
  const challenge = mode === 'isle' ? c : mode === 'hard' ? { ...c, hard: c.hard.map((v, k) => (k === n - 1 && won ? Math.max(v, result.stars) : v)) }
    : mode === 'tower' ? (won ? { ...c, floor: n } : lost)
      : won ? { ...c, power: c.power.map((v, k) => (k === i ? Math.min(rules.challenges.rematch.maxPower, v + 1) : v)), beaten: c.beaten.map((v, k) => v || k === i) } : lost;
  const again = mode === 'hard' && (c.hard[n - 1] ?? 0) > 0;
  state = { ...state, challenge, sweep: { ...s.sweep, bank: s.sweep.bank - (again && prize ? 1 : 0) }, battleSeed: (s.battleSeed + 0x9e3779b9) >>> 0 };
  return {
    ok: true, state, report: {
      result, own: after.own, aid: after.aid, leader: s.leader, squads, reward: null, found: null, repeat: again,
      party: party.map((id) => ({ id, before: heroLevel(rules, s, id), after: heroLevel(rules, state, id) })),
      challenge: { mode, n, stars: won ? result.stars : 0, slow, boss: mode === 'tower' ? floorBoss(rules, n) : i >= 0 ? n : null, prize: paid ? { granted: paid.granted, heroXp: prize!.heroXp } : null, ...(isle?.whole ? { whole: isle.whole } : {}) },
    },
  };
}
