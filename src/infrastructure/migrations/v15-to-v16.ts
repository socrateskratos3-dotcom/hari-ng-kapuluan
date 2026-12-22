import type { GameRules } from '../../content/game/types';
import { FIRST_SKILLS } from '../../core/index';
import type { Migration } from './migrate';

/** v16 adds skill levels; every skill begins at level 1. */
export const migrateV15ToV16 = (rules: GameRules): Migration => (raw) => ({
  ...(raw as object), schemaVersion: 16,
  heroSkills: { ...Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, FIRST_SKILLS])), ...(raw as { heroSkills?: object }).heroSkills },
});
