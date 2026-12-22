import { NO_RANKS } from '../../core/index';
import type { Migration } from './migrate';

/** v22 adds troop ranks; every troop so far is of rank 1. */
export const migrateV21ToV22: Migration = (raw) => {
  const d = raw as { army?: { wounded?: unknown }; training?: object | null };
  const w = d.army?.wounded;
  return {
    ...d, schemaVersion: 22, training: d.training ? { rank: 1, from: 0, ...d.training } : d.training,
    army: { ranks: NO_RANKS, ...d.army, wounded: Array.isArray(w) ? w.map((x: object) => ({ ranks: NO_RANKS, ...x })) : w },
  };
};
