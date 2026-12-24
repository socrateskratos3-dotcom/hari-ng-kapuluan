import type { GameRules } from '../../content/game/types';
import type { Migration } from './migrate';
import { addStages } from './more-stages';

/** v37 adds Chapter 5 (Stages 21-25) with its boss and its two choices. */
export const migrateV36ToV37 = (rules: GameRules): Migration => addStages(rules, 37);
