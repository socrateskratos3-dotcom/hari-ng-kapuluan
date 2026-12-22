import type { Migration } from './migrate';

/** v7 lets the player choose who leads the army. Until then it was always Bagwis. */
export const migrateV6ToV7: Migration = (raw) => ({ ...(raw as object), schemaVersion: 7, leader: 'bagwis' });
