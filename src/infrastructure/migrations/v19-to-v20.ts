import type { GameRules } from '../../content/game/types';
import { FIRST_SKILLS, STRANGER_TIE } from '../../core/index';
import type { Migration } from './migrate';

/** v20 adds requests, pacts and guest heroes to each tie, and two heroes nobody has met yet. */
export const migrateV19ToV20 = (rules: GameRules): Migration => (raw) => {
  const d = raw as { ties: Record<string, object>; heroXp?: object; heroStars?: object; heroSkills?: object };
  const all = (v: unknown): object => Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, v]));
  return {
    ...d, schemaVersion: 20, ties: Object.fromEntries(Object.entries(d.ties).map(([f, t]) => [f, { ...STRANGER_TIE, ...t }])),
    heroXp: { ...all(0), ...d.heroXp }, heroStars: { ...all(1), ...d.heroStars }, heroSkills: { ...all(FIRST_SKILLS), ...d.heroSkills },
  };
};
