import type { Migration } from './migrate';

/** v6 adds heirs. Any the Kingdom Level already allows arrive at the next settlement. */
export const migrateV5ToV6: Migration = (raw) => ({ ...(raw as object), schemaVersion: 6, heirs: [] });
