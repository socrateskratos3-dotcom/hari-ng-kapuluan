import { newGear } from '../../core/index';
import type { Migration } from './migrate';

/** v17 adds equipment; the kingdom begins with none. */
export const migrateV16ToV17: Migration = (raw) => {
  const d = raw as { gear?: unknown; battleSeed: number };
  return { ...d, schemaVersion: 17, gear: d.gear ?? newGear(d.battleSeed) };
};
