import type { GameRules } from '../../content/game/types';
import { newTies, newTrade } from '../../core/index';
import type { Migration } from './migrate';

/** v19 adds ties with the five neighbors, and trade. Everyone begins as strangers. */
export const migrateV18ToV19 = (rules: GameRules): Migration => (raw) => {
  const d = raw as { ties?: unknown; trade?: unknown };
  return { ...d, schemaVersion: 19, ties: d.ties ?? newTies(rules), trade: d.trade ?? newTrade(rules) };
};
