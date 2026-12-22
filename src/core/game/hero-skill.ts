import type { HeroId, SkillSlot } from '../../content/heroes/roster';
import type { GameRules } from '../../content/game/types';
import { heroLevel } from './hero-level';
import { heroJoined } from './posts';
import type { GameState, Outcome } from './state';

export const SKILL_SLOTS: readonly SkillSlot[] = ['active', 'passive', 'command'];
export const FIRST_SKILLS: Readonly<Record<SkillSlot, number>> = { active: 1, passive: 1, command: 1 };

/** Husay Tokens from `level` to the next one; null at the highest. */
export const skillCost = (rules: GameRules, level: number): number | null => rules.heroes.skillCost[level - 1] ?? null;
/** SYS §11: hero level that opens each skill. */
export const skillUnlockLevel = (rules: GameRules, slot: SkillSlot): number =>
  (slot === 'active' ? 1 : slot === 'passive' ? rules.heroes.passiveLevel : rules.heroes.commandLevel);

/** SYS §11. PROVISIONAL - NOT CANON: a skill must be open before Husay Tokens can raise it. */
export function upgradeSkill<S extends GameState>(rules: GameRules, s: S, id: HeroId, slot: SkillSlot): Outcome<S, { readonly level: number }> {
  if (!Object.hasOwn(rules.heroes.roster, id) || !heroJoined(rules.heroes, s, id)) return { ok: false, code: 'HERO_ABSENT' };
  if (!SKILL_SLOTS.includes(slot) || !rules.heroes[slot][rules.heroes.roster[id].heroClass] || heroLevel(rules, s, id) < skillUnlockLevel(rules, slot)) return { ok: false, code: 'SKILL_LOCKED' };
  const cost = skillCost(rules, s.heroSkills[id][slot]);
  if (cost === null) return { ok: false, code: 'MAX_SKILL' };
  if (s.inventory.husay < cost) return { ok: false, code: 'NOT_ENOUGH_HUSAY' };
  const level = s.heroSkills[id][slot] + 1;
  return {
    ok: true, level,
    state: { ...s, inventory: { ...s.inventory, husay: s.inventory.husay - cost }, heroSkills: { ...s.heroSkills, [id]: { ...s.heroSkills[id], [slot]: level } } },
  };
}
