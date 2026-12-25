import type { BattleRules, CommandSkillDef, StageDef, TroopCounts, TroopType } from '../../content/battle/types';
import { TROOP_TYPES } from './troops';
import { BATTLE_SCHEMA_VERSION } from './types';
import type { BattleEvent, ResolverInput, BattleResult, EndReason, Side, SideResult, SideSetup, SideSnapshot } from './types';
import { createPrng } from './prng';
import { skillEffect } from './skills';
import { splitCasualties } from './casualties';

/**
 * PROVISIONAL — NOT CANON (18C placeholder #2). Per round, in order, exactly two PRNG draws:
 * 1) player damage roll, 2) enemy damage roll. Drawn even when a side deals zero damage.
 */
export const PROVISIONAL_DRAW_ORDER = ['player-roll', 'enemy-roll'] as const;

type Counts = Record<TroopType, number>;
const zero = (): Counts => ({ bantay: 0, talim: 0, mamamana: 0, sagwan: 0 });
const copy = (c: TroopCounts): Counts => ({ ...c });

export function commanderAttack(rules: BattleRules, s: SideSetup, t?: TroopType): number {
  let sum = s.commander.lakas + s.commander.liksi;
  const own = t && s.squads?.[t]?.attributes;
  if (own) sum += rules.squads.weight * (own.lakas + own.liksi);
  for (const l of s.lieutenants) sum += rules.lieutenantWeight * (l.lakas + l.liksi);
  return 1 + rules.commanderCoefficient * sum;
}
export function commanderDefense(rules: BattleRules, s: SideSetup, t?: TroopType): number {
  let sum = s.commander.tatag + s.commander.talino;
  const own = t && s.squads?.[t]?.attributes;
  if (own) sum += rules.squads.weight * (own.tatag + own.talino);
  for (const l of s.lieutenants) sum += rules.lieutenantWeight * (l.tatag + l.talino);
  return 1 + rules.commanderCoefficient * sum;
}
/** Matchup multiplier M(g,h): attacker group g against target group h (SYS §15). */
export function matchup(rules: BattleRules, g: TroopType, h: TroopType): number {
  if (rules.counters[g] === h) return rules.counterAdvantage;
  if (rules.counters[h] === g) return rules.counterDisadvantage;
  return 1;
}
export function morale(rules: BattleRules, s: SideSetup): number {
  return s.starving ? rules.starvationMorale : 1;
}

function passiveSum(rules: BattleRules, s: SideSetup, t: TroopType, stat: 'atk' | 'def' | 'hp'): number {
  let sum = 0;
  for (const p of s.passives) {
    const d = rules.passiveSkills[p.id];
    if (d.stat !== stat || (d.troop !== 'all' && d.troop !== t)) continue;
    const w = p.holder === 'lieutenant' ? rules.lieutenantPassiveWeight : 1;
    sum += w * skillEffect(d.base, p.rarityScale, p.level, rules.skillLevelGrowth);
  }
  for (const g of TROOP_TYPES) {
    const p = s.squads?.[g]?.passive;
    const d = p && rules.passiveSkills[p.id];
    if (!p || !d || s.troops[g] === 0 || d.stat !== stat || (d.troop !== 'all' && d.troop !== t)) continue;
    sum += (d.troop === g ? rules.squads.passiveOwn : rules.squads.passive) * skillEffect(d.base, p.rarityScale, p.level, rules.skillLevelGrowth);
  }
  return sum;
}

/** SYS §11: strength of the leader's Command skill of this kind; 0 without one. */
function commandEffect(rules: BattleRules, s: SideSetup, kind: CommandSkillDef['kind']): number {
  const c = s.command;
  const d = c && rules.commandSkills[c.id];
  return c && d && d.kind === kind ? skillEffect(d.base, c.rarityScale, c.level, rules.skillLevelGrowth) : 0;
}
/** A formation's effect; Estratehiya raises its bonuses and leaves its penalties. */
function formation(rules: BattleRules, s: SideSetup, stat: 'atk' | 'def'): number {
  const d = rules.formations[s.formation][stat];
  return 1 + (d > 0 ? d * (1 + commandEffect(rules, s, 'formation')) : d);
}

interface Active { atkBuff: number; defBuff: number; atkDebuff: number; defDebuff: number; /** Special skills that help one kind of troops. */ charge: Counts; guard: Counts }
const calm = (): Active => ({ atkBuff: 0, defBuff: 0, atkDebuff: 0, defDebuff: 0, charge: zero(), guard: zero() });
function hpUnit(rules: BattleRules, s: SideSetup, t: TroopType): number {
  return rules.troopStats[t].hp * (s.quality?.[t] ?? 1) * s.strength * (1 + (s.hpBonus ?? 0)) * (1 + passiveSum(rules, s, t, 'hp'));
}
function poolOf(rules: BattleRules, s: SideSetup, n: Counts): number {
  let p = 0;
  for (const t of TROOP_TYPES) p += n[t] * hpUnit(rules, s, t);
  return p;
}
/**
 * HP pool without the side's uniform `strength` and `hpBonus` factors, used only for HP%. They cancel out of the ratio;
 * leaving them out keeps both terms whole numbers, so equal percentages compare as exactly equal (Decision 23.2).
 */
function pctPool(rules: BattleRules, s: SideSetup, n: Counts): number {
  return poolOf(rules, { ...s, strength: 1, hpBonus: 0 }, n);
}
const total = (n: Counts): number => n.bantay + n.talim + n.mamamana + n.sagwan;

/** One side's damage against the other for the current round (before the roll). Returns raw pre-roll damage. */
function baseDamage(
  rules: BattleRules, atk: SideSetup, atkN: Counts, atkFx: Active, def: SideSetup, defN: Counts, defFx: Active, weather: StageDef['weather'],
): number {
  const defTotal = total(defN);
  if (defTotal === 0) return 0;
  const form = formation(rules, atk, 'atk');
  const lead = 1 + commandEffect(rules, atk, 'atk');
  const mor = morale(rules, atk);
  let sum = 0;
  for (const g of TROOP_TYPES) {
    if (atkN[g] === 0) continue;
    const st = rules.troopStats[g];
    const mod = commanderAttack(rules, atk, g) * form * lead * (1 + passiveSum(rules, atk, g, 'atk')) * (1 + atkFx.atkBuff) * (1 + atkFx.charge[g]) * (1 + (atk.attackBonus ?? 0)) * (1 - defFx.atkDebuff) * mor;
    const raw = atkN[g] * st.atk * (atk.quality?.[g] ?? 1) * atk.strength * (weather?.[g] ?? 1) * mod;
    let adv = 0;
    for (const h of TROOP_TYPES) adv += (defN[h] / defTotal) * matchup(rules, g, h);
    sum += raw * adv;
  }
  // Defender average DEF
  const dform = formation(rules, def, 'def');
  const dmor = morale(rules, def);
  let dsum = 0;
  for (const h of TROOP_TYPES) {
    if (defN[h] === 0) continue;
    const dmod = commanderDefense(rules, def, h) * dform * (1 + passiveSum(rules, def, h, 'def')) * (1 + defFx.defBuff) * (1 - atkFx.defDebuff) * dmor;
    dsum += defN[h] * rules.troopStats[h].def * (def.quality?.[h] ?? 1) * def.strength * dmod;
  }
  const defAvg = dsum / defTotal;
  return sum * (100 / (100 + defAvg));
}

/** Applies damage across target groups by HP-pool share; fractional damage is carried per group (SYS §16 step 5). */
function applyDamage(
  rules: BattleRules, target: SideSetup, n: Counts, carry: Counts, damage: number, guard: Counts,
): Counts {
  const pool = poolOf(rules, target, n);
  const losses = zero();
  if (pool <= 0) return losses;
  for (const t of TROOP_TYPES) {
    if (n[t] === 0) continue;
    const unit = hpUnit(rules, target, t);
    carry[t] += (damage * (n[t] * unit) * (1 - guard[t])) / pool;
    const l = Math.min(n[t], Math.floor(carry[t] / unit + 1e-9));
    losses[t] = l;
    carry[t] -= l * unit;
    if (l === n[t]) carry[t] = 0;
  }
  for (const t of TROOP_TYPES) n[t] -= losses[t];
  return losses;
}

function snap(rules: BattleRules, s: SideSetup, n: Counts, start: number): SideSnapshot {
  return { troops: copy(n), hpPct: start > 0 ? pctPool(rules, s, n) / start : 0 };
}

export function starsFor(rules: BattleRules, won: boolean, hpPct: number, rounds: number): 0 | 1 | 2 | 3 {
  if (!won) return 0;
  const r = rules.stars;
  if (hpPct >= r.threeStarMinHp && rounds <= r.threeStarMaxRounds) return 3;
  if (hpPct >= r.twoStarMinHp) return 2;
  return 1;
}

/**
 * Internal generic resolver: two independently configured sides, no input validation (used by the public `simulate`
 * and by specialized/symmetric tests). Pure and deterministic: same (rules, input, seed) → identical result and event log.
 */
export function resolveBattle(rules: BattleRules, input: ResolverInput, seed: number): BattleResult {
  const { weather, fire, fog } = rules.stages.find((d) => d.stage === input.stage) ?? {};
  const prng = createPrng(seed);
  const sides: Record<Side, SideSetup> = { player: input.player, enemy: input.enemy };
  const n: Record<Side, Counts> = { player: copy(input.player.troops), enemy: copy(input.enemy.troops) };
  const carry: Record<Side, Counts> = { player: zero(), enemy: zero() };
  const startPool = { player: pctPool(rules, sides.player, n.player), enemy: pctPool(rules, sides.enemy, n.enemy) };
  const opening = (s: Side, round: number): number => (round === 1 ? 1 + commandEffect(rules, sides[s], 'firstRound') : 1); // Hangin
  const events: BattleEvent[] = [];
  const hp = (s: Side): number => (startPool[s] > 0 ? pctPool(rules, sides[s], n[s]) / startPool[s] : 0);
  events.push({ type: 'battle_start', player: snap(rules, sides.player, n.player, startPool.player), enemy: snap(rules, sides.enemy, n.enemy, startPool.enemy) });

  let rounds = 0;
  let reason: EndReason = 'round_limit';
  const fx: Record<Side, Active> = {
    player: calm(), enemy: calm(),
  };
  const lasting: Record<Side, { round: number; atk: number; def: number; datk: number; ddef: number }[]> = { player: [], enemy: [] };

  for (let round = 1; round <= rules.maxRounds; round++) {
    rounds = round;
    const pRoll = rules.damageRollMin + (rules.damageRollMax - rules.damageRollMin) * prng.next();
    const eRoll = rules.damageRollMin + (rules.damageRollMax - rules.damageRollMin) * prng.next();
    events.push({ type: 'round_start', round, playerRoll: pRoll, enemyRoll: eRoll });

    const sight = fog?.rounds.includes(round) ? 1 - (1 - fog.hit) * (rules.fogSight[sides.player.formation] ?? 1) : 1;
    if (sight < 1) events.push({ type: 'fog', round, hit: sight });

    for (const side of ['player', 'enemy'] as const) {
      const a = sides[side].active;
      if (a && rules.activeRounds.includes(round)) {
        const d = rules.activeSkills[a.id];
        const eff = skillEffect(d.base, a.rarityScale, a.level, rules.skillLevelGrowth);
        for (let k = 0; k < d.durationRounds; k++) {
          lasting[side].push({ round: round + k, atk: d.target === 'self' && d.stat === 'atk' ? eff : 0, def: d.target === 'self' && d.stat === 'def' ? eff : 0, datk: d.target === 'enemy' && d.stat === 'atk' ? eff : 0, ddef: d.target === 'enemy' && d.stat === 'def' ? eff : 0 });
        }
        events.push({ type: 'skill', round, side, skill: a.id, effect: eff });
      }
    }
    // Effects on `side` this round: own buffs from lasting[side]; debuffs it inflicts on the other side.
    for (const side of ['player', 'enemy'] as const) {
      const f = (fx[side] = calm());
      for (const e of lasting[side]) if (e.round === round) { f.atkBuff += e.atk; f.defBuff += e.def; f.atkDebuff += e.datk; f.defDebuff += e.ddef; }
      for (const t of TROOP_TYPES) {
        const k = sides[side].squads?.[t]?.strike;
        const first = rules.squads.rounds[t];
        if (!k || n[side][t] === 0 || round < first || (round - first) % rules.squads.every !== 0) continue;
        const eff = Math.min(rules.squads.strikeMax, skillEffect(rules.squads.strikes[k.kind], k.rarityScale, k.level, rules.skillLevelGrowth));
        if (k.kind === 'charge') f.charge[t] = eff;
        else if (k.kind === 'guard') f.guard[t] = eff;
        else if (k.kind === 'break') f.defDebuff += eff;
        else f.atkDebuff += eff;
        events.push({ type: 'strike', round, side, troop: t, kind: k.kind, effect: eff });
      }
      f.atkDebuff = Math.min(rules.squads.strikeMax, f.atkDebuff);
      f.defDebuff = Math.min(rules.squads.strikeMax, f.defDebuff);
    }
    // atkDebuff/defDebuff stored on the inflicting side; baseDamage reads them from the defender's perspective.
    const dmgP = baseDamage(rules, sides.player, n.player, fx.player, sides.enemy, n.enemy, fx.enemy, weather) * pRoll * opening('player', round) * sight;
    const dmgE = baseDamage(rules, sides.enemy, n.enemy, fx.enemy, sides.player, n.player, fx.player, weather) * eRoll * opening('enemy', round);
    // simultaneous: both computed from start-of-round state
    const lossE = applyDamage(rules, sides.enemy, n.enemy, carry.enemy, dmgP, fx.enemy.guard);
    const lossP = applyDamage(rules, sides.player, n.player, carry.player, dmgE, fx.player.guard);
    events.push({ type: 'attack', round, side: 'player', damage: dmgP, losses: lossE, targetRemaining: copy(n.enemy), targetHpPct: hp('enemy') });
    events.push({ type: 'attack', round, side: 'enemy', damage: dmgE, losses: lossP, targetRemaining: copy(n.player), targetHpPct: hp('player') });
    if (fire?.rounds.includes(round)) {
      const burn = (s: Side): Counts => {
        const lost = zero();
        for (const t of TROOP_TYPES) { lost[t] = Math.floor(n[s][t] * fire.loss * (rules.fireShelter[sides[s].formation] ?? 1)); n[s][t] -= lost[t]; }
        return lost;
      };
      events.push({ type: 'fire', round, losses: { player: burn('player'), enemy: burn('enemy') }, player: snap(rules, sides.player, n.player, startPool.player), enemy: snap(rules, sides.enemy, n.enemy, startPool.enemy) });
    }
    events.push({ type: 'round_end', round, player: snap(rules, sides.player, n.player, startPool.player), enemy: snap(rules, sides.enemy, n.enemy, startPool.enemy) });
    if (total(n.player) === 0 || total(n.enemy) === 0) { reason = 'elimination'; break; }
  }

  const pHp = hp('player');
  const eHp = hp('enemy');
  // Decision 23.2: strictly higher remaining HP% wins (eliminated side = 0%); an exact tie, including mutual elimination, goes to the enemy defender.
  const winner: Side = pHp > eHp ? 'player' : 'enemy';
  const stars = starsFor(rules, winner === 'player', pHp, rounds);
  events.push({ type: 'battle_end', winner, reason, rounds, stars });

  const sideResult = (s: Side): SideResult => {
    const start = sides[s].troops;
    const lost = zero();
    for (const t of TROOP_TYPES) lost[t] = start[t] - n[s][t];
    const { wounded, dead } = splitCasualties(lost, rules.woundedSharePercent);
    return { startTroops: copy(start), remainingTroops: copy(n[s]), lost, wounded, dead, hpPct: hp(s) };
  };
  return { schemaVersion: BATTLE_SCHEMA_VERSION, stage: input.stage, winner, reason, rounds, stars, player: sideResult('player'), enemy: sideResult('enemy'), events };
}
