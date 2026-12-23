import type { Migration } from './migrate';

/** v33: heroes can earn a second outfit. Nobody wears one yet. */
export const migrateV32ToV33: Migration = (raw) => ({ ...(raw as object), schemaVersion: 33, outfits: {} });
