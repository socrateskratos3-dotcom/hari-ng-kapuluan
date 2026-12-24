import type { GameRules } from '../../content/game/types';
import { FIRST_SKILLS } from '../../core/index';
import type { Migration } from './migrate';

/** New heroes whom nobody has met yet. */
export const addHeroes = (rules: GameRules, schemaVersion: number): Migration => (raw) => {
  const d = raw as { heroXp?: object; heroStars?: object; heroSkills?: object; weapons?: object };
  const all = (v: unknown): object => Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, v]));
  return { ...d, schemaVersion, heroXp: { ...all(0), ...d.heroXp }, heroStars: { ...all(1), ...d.heroStars }, heroSkills: { ...all(FIRST_SKILLS), ...d.heroSkills }, weapons: { ...all(0), ...d.weapons } };
};
