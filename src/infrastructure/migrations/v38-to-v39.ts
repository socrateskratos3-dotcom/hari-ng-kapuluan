import type { GameRules } from '../../content/game/types';
import type { Migration } from './migrate';
import { addHeroes } from './more-heroes';

/** v39 adds Sikatuna, Kalangitan, Palaris, Tuwaang, Agyu and Kuyag, whom nobody has met yet. */
export const migrateV38ToV39 = (rules: GameRules): Migration => addHeroes(rules, 39);
