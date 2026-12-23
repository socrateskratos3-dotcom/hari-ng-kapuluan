import type { GameRules } from '../../content/game/types';
import { newVisits } from '../../core/game/visits';
import type { Migration } from './migrate';

/** v30: the king can walk through his capital and meet its people. */
export const migrateV29ToV30 = (rules: GameRules): Migration => (raw) => ({ ...(raw as object), schemaVersion: 30, visits: newVisits(rules) });
