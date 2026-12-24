import type { GameRules } from '../../content/game/types';
import type { Migration } from './migrate';
import { addHeroes } from './more-heroes';

/** v36 adds six more heroes nobody has met yet. */
export const migrateV35ToV36 = (rules: GameRules): Migration => addHeroes(rules, 36);
