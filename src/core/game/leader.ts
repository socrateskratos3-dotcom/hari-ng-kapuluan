import type { Attributes } from '../../content/battle/types';
import type { HeroId } from '../../content/heroes/roster';
import type { GameRules } from '../../content/game/types';
import type { ActiveSetup, CommandSetup, PassiveSetup } from '../battle/types';
import { skillEffect } from '../battle/skills';
import { gearBonus } from './gear';
import { heroLevel } from './hero-level';
import { isAway, heroJoined, postOf, tutorOf } from './posts';
import type { GameState, Outcome } from './state';

export interface Commander { readonly attributes: Attributes; readonly active?: ActiveSetup; readonly command?: CommandSetup; readonly passives: readonly PassiveSetup[] }

/** SYS §9 attributes at the hero's level and stars plus equipment (SYS §12), which Armas strengthens for the leader; and the SYS §11 skills: active from the start, passive from level 10, command from level 20. */
export function commanderFor(rules: GameRules, s: GameState, id: HeroId): Commander {
  const r = rules.heroes;
  const { heroClass, rarity } = r.roster[id];
  const level = heroLevel(rules, s, id);
  const { primary, secondary, skillScale } = r.attributes[rarity];
  const command = level >= r.commandLevel ? r.command[heroClass] : undefined;
  const skills = s.heroSkills[id];
  const c = command && s.leader === id ? rules.battle.commandSkills[command] : undefined;
  const armas = 1 + (c?.kind === 'gear' ? skillEffect(c.base, skillScale, skills.command, rules.battle.skillLevelGrowth) : 0);
  const worn = gearBonus(rules, s, id);
  const at = (k: keyof Attributes): number => {
    const [base, growth] = r.primary[heroClass].includes(k) ? primary : secondary;
    return (base + growth * (level - 1)) * (1 + rules.heroStars.bonus * (s.heroStars[id] - 1)) + worn[k] * armas;
  };
  const skill = r.active[heroClass];
  return {
    attributes: { lakas: at('lakas'), tatag: at('tatag'), liksi: at('liksi'), talino: at('talino'), pamumuno: at('pamumuno') },
    ...(skill ? { active: { id: skill, level: skills.active, rarityScale: skillScale } } : {}),
    ...(command ? { command: { id: command, level: skills.command, rarityScale: skillScale } } : {}),
    passives: level >= r.passiveLevel ? [{ id: r.passive[heroClass], level: skills.passive, rarityScale: skillScale, holder: 'commander' }] : [],
  };
}

/** SYS §13: a hero with a court post, or teaching an heir, cannot go to battle; nor can a captain or an envoy on a journey. */
export const heroBusy = (s: GameState, id: HeroId): boolean => postOf(s, id) !== null || tutorOf(s, id) !== null || isAway(s, id);

export function setLeader<S extends GameState>(rules: GameRules, s: S, id: HeroId): Outcome<S> {
  if (!Object.hasOwn(rules.heroes.roster, id) || !heroJoined(rules.heroes, s, id)) return { ok: false, code: 'HERO_ABSENT' };
  if (heroBusy(s, id)) return { ok: false, code: 'HERO_BUSY' };
  // A lieutenant who takes command changes places with the leader.
  return { ok: true, state: { ...s, leader: id, lieutenants: s.lieutenants.map((l) => (l === id ? s.leader : l)) } };
}

/** The lieutenants who fight now: SYS §13 keeps those with a court duty away. */
export const lieutenantsReady = (s: GameState): readonly HeroId[] => s.lieutenants.filter((id) => !heroBusy(s, id));

/** Adds a lieutenant, or takes one out of the army again. */
export function toggleLieutenant<S extends GameState>(rules: GameRules, s: S, id: HeroId): Outcome<S> {
  if (s.lieutenants.includes(id)) return { ok: true, state: { ...s, lieutenants: s.lieutenants.filter((l) => l !== id) } };
  if (!Object.hasOwn(rules.heroes.roster, id) || !heroJoined(rules.heroes, s, id)) return { ok: false, code: 'HERO_ABSENT' };
  if (id === s.leader || heroBusy(s, id)) return { ok: false, code: 'HERO_BUSY' };
  if (s.lieutenants.length >= rules.battle.maxLieutenants) return { ok: false, code: 'LIEUTENANTS_FULL', amount: rules.battle.maxLieutenants };
  return { ok: true, state: { ...s, lieutenants: [...s.lieutenants, id] } };
}
