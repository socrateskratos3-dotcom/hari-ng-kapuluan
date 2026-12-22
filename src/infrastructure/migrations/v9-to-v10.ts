import type { Migration } from './migrate';

/** v10 adds lieutenants. None had been chosen before. */
export const migrateV9ToV10: Migration = (raw) => ({ ...(raw as object), schemaVersion: 10, lieutenants: [] });
