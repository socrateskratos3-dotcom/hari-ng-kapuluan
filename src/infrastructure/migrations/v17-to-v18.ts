import { newSea } from '../../core/index';
import type { Migration } from './migrate';

/** v18 adds ships and voyages; the harbor begins empty. */
export const migrateV17ToV18: Migration = (raw) => {
  const d = raw as { sea?: unknown; battleSeed: number };
  return { ...d, schemaVersion: 18, sea: d.sea ?? newSea(d.battleSeed) };
};
