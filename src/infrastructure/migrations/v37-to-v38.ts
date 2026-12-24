import type { GameRules } from '../../content/game/types';
import type { Migration } from './migrate';
import { addStages } from './more-stages';

/** v38 adds Chapter 6 (Stages 26-30) with its boss and its two choices. */
export const migrateV37ToV38 = (rules: GameRules): Migration => addStages(rules, 38);
