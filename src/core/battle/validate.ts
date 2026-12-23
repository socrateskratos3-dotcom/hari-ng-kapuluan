import type { BattleRules } from '../../content/battle/types';
import { TROOP_TYPES } from './troops';
import type { BattleInput, SideSetup } from './types';

export type BattleInputErrorCode =
  | 'INVALID_STAGE' | 'INVALID_TROOP_COUNT' | 'EMPTY_ARMY' | 'NON_FINITE_VALUE'
  | 'INVALID_SKILL' | 'INVALID_CONFIGURATION';

/** Typed error thrown by the public `simulate` for invalid input. The internal resolver does not validate. */
export class BattleInputError extends Error {
  readonly code: BattleInputErrorCode;
  readonly field: string;
  constructor(code: BattleInputErrorCode, field: string, message: string) {
    super(`${code} at ${field}: ${message}`);
    this.name = 'BattleInputError';
    this.code = code;
    this.field = field;
  }
}

const ATTRS = ['lakas', 'tatag', 'liksi', 'talino', 'pamumuno'] as const;

function checkAttributes(a: Record<string, number>, field: string): void {
  for (const k of ATTRS) {
    if (typeof a[k] !== 'number' || !Number.isFinite(a[k])) throw new BattleInputError('NON_FINITE_VALUE', `${field}.${k}`, 'must be a finite number');
  }
}

/** Validates the public input against documented ranges only (SYS §11 skill levels 1–5, §15 ≤ 2 lieutenants, §18 Release 1 stages). */
export function validateBattleInput(rules: BattleRules, input: BattleInput): void {
  const isObj = (v: unknown): boolean => typeof v === 'object' && v !== null;
  const shape = (ok: boolean, field: string): void => {
    if (!ok) throw new BattleInputError('INVALID_CONFIGURATION', field, 'missing or malformed');
  };
  shape(isObj(input), 'input');
  if (!Number.isInteger(input.stage) || !rules.stages.some((s) => s.stage === input.stage)) {
    throw new BattleInputError('INVALID_STAGE', 'stage', `must be one of ${rules.stages.map((s) => s.stage).join(', ')}`);
  }
  const p: SideSetup = input.player;
  shape(isObj(p), 'player');
  shape(isObj(p.troops), 'player.troops');
  shape(isObj(p.commander), 'player.commander');
  shape(Array.isArray(p.lieutenants) && p.lieutenants.every(isObj), 'player.lieutenants');
  shape(Array.isArray(p.passives) && p.passives.every(isObj), 'player.passives');
  shape(p.active === undefined || isObj(p.active), 'player.active');
  shape(p.command === undefined || isObj(p.command), 'player.command');
  let total = 0;
  for (const t of TROOP_TYPES) {
    const n = p.troops[t];
    if (typeof n !== 'number' || !Number.isFinite(n)) throw new BattleInputError('NON_FINITE_VALUE', `player.troops.${t}`, 'must be a finite number');
    if (!Number.isSafeInteger(n)) throw new BattleInputError('INVALID_TROOP_COUNT', `player.troops.${t}`, 'must be a whole number');
    if (n < 0) throw new BattleInputError('INVALID_TROOP_COUNT', `player.troops.${t}`, 'must not be negative');
    total += n;
  }
  if (total === 0) throw new BattleInputError('EMPTY_ARMY', 'player.troops', 'a deployed army needs at least one troop');
  checkAttributes(p.commander as unknown as Record<string, number>, 'player.commander');
  if (p.lieutenants.length > rules.maxLieutenants) throw new BattleInputError('INVALID_CONFIGURATION', 'player.lieutenants', `at most ${rules.maxLieutenants}`);
  p.lieutenants.forEach((l, i) => checkAttributes(l as unknown as Record<string, number>, `player.lieutenants[${i}]`));
  if (p.squads !== undefined) {
    shape(isObj(p.squads) && Object.keys(p.squads).every((t) => (TROOP_TYPES as readonly string[]).includes(t)), 'player.squads');
    for (const [t, q] of Object.entries(p.squads)) {
      const f = `player.squads.${t}`;
      shape(isObj(q) && isObj(q.attributes) && (q.strike === undefined || isObj(q.strike)) && (q.passive === undefined || isObj(q.passive)), f);
      checkAttributes(q.attributes as unknown as Record<string, number>, `${f}.attributes`);
    }
  }
  if (p.strength !== 1) throw new BattleInputError('INVALID_CONFIGURATION', 'player.strength', 'must be 1 (stage strength applies to the enemy only)');
  if (p.quality !== undefined && !(isObj(p.quality) && TROOP_TYPES.every((t) => Number.isFinite(p.quality![t]) && p.quality![t] >= 1))) throw new BattleInputError('INVALID_CONFIGURATION', 'player.quality', 'must be 1 or more for every troop type');
  if (p.hpBonus !== undefined) throw new BattleInputError('INVALID_CONFIGURATION', 'player.hpBonus', 'applies to the enemy only');
  if (!Object.hasOwn(rules.formations, p.formation)) throw new BattleInputError('INVALID_CONFIGURATION', 'player.formation', 'unknown formation');
  if (typeof p.starving !== 'boolean') throw new BattleInputError('INVALID_CONFIGURATION', 'player.starving', 'must be a boolean');
  if (p.attackBonus !== undefined && (typeof p.attackBonus !== 'number' || !Number.isFinite(p.attackBonus) || p.attackBonus < 0)) {
    throw new BattleInputError('INVALID_CONFIGURATION', 'player.attackBonus', 'must be zero or more');
  }
  const skill = (s: { level: number; rarityScale: number }, field: string): void => {
    if (!Number.isFinite(s.level) || !Number.isFinite(s.rarityScale)) throw new BattleInputError('NON_FINITE_VALUE', field, 'must be finite');
    if (!Number.isInteger(s.level) || s.level < rules.minSkillLevel || s.level > rules.maxSkillLevel) {
      throw new BattleInputError('INVALID_SKILL', `${field}.level`, `must be an integer ${rules.minSkillLevel}–${rules.maxSkillLevel}`);
    }
    if (s.rarityScale <= 0) throw new BattleInputError('INVALID_SKILL', `${field}.rarityScale`, 'must be positive');
  };
  if (p.active) {
    if (!Object.hasOwn(rules.activeSkills, p.active.id)) throw new BattleInputError('INVALID_SKILL', 'player.active.id', 'unknown active skill');
    skill(p.active, 'player.active');
  }
  if (p.command) {
    if (!Object.hasOwn(rules.commandSkills, p.command.id)) throw new BattleInputError('INVALID_SKILL', 'player.command.id', 'unknown command skill');
    skill(p.command, 'player.command');
  }
  for (const [t, q] of Object.entries(p.squads ?? {})) {
    const f = `player.squads.${t}`;
    if (q.strike && !Object.hasOwn(rules.squads.strikes, q.strike.kind)) throw new BattleInputError('INVALID_SKILL', `${f}.strike.kind`, 'unknown special skill');
    if (q.passive && !Object.hasOwn(rules.passiveSkills, q.passive.id)) throw new BattleInputError('INVALID_SKILL', `${f}.passive.id`, 'unknown passive skill');
    if (q.strike) skill(q.strike, `${f}.strike`);
    if (q.passive) skill(q.passive, `${f}.passive`);
  }
  p.passives.forEach((s, i) => {
    const f = `player.passives[${i}]`;
    if (!Object.hasOwn(rules.passiveSkills, s.id)) throw new BattleInputError('INVALID_SKILL', `${f}.id`, 'unknown passive skill');
    if (s.holder !== 'commander' && s.holder !== 'lieutenant') throw new BattleInputError('INVALID_CONFIGURATION', `${f}.holder`, 'must be commander or lieutenant');
    if (s.holder === 'lieutenant' && p.lieutenants.length === 0) throw new BattleInputError('INVALID_CONFIGURATION', `${f}.holder`, 'no lieutenant is configured');
    skill(s, f);
  });
}
